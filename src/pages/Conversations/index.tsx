import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";

import Chat from "./chat";
import Container from "../../components/containers/Container";
import ConversationOption from "./ConversationOption";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import MobileIndex from "./MobileIndex";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";

import { UserContext } from "../../context";
import type { Conversation, UserBasicInfo } from "../../types";

import {
  getIsMobileOrTablet,
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import {
  CONVERSATIONS_PAGE_SIZE,
  getConversations,
  mostRecentConversationListener,
  setInitialConversationsAndActiveConversation,
} from "./util";

function Conversations() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const [activeChatUserBasicInfos, setActiveChatUserBasicInfos] = useState<
    { displayName?: string; id?: string }[]
  >();
  const [activeConversation, setActiveConversation] = useState<{
    id?: string;
    memberInfos?: UserBasicInfo[];
    members?: string[];
  }>();
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>();
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [starterModal, setStarterModal] = useState(false);

  useEffect(() => {
    let newMessageListenerUnsubscribe: (() => void) | undefined;

    if (user) {
      setStarterModal(false);
      newMessageListenerUnsubscribe = mostRecentConversationListener(
        isMounted,
        setConversations,
        user.uid
      );

      getConversations(
        [],
        isMounted,
        (newConversations) =>
          setInitialConversationsAndActiveConversation(
            isMounted,
            newConversations,
            true,
            setActiveConversation,
            setCanLoadMore,
            setConversations
          ),
        user.uid
      );
    }

    return () => {
      if (newMessageListenerUnsubscribe) newMessageListenerUnsubscribe();
    };
  }, [isMounted, user]);

  return (
    <Page className="bg-page overflow-hidden">
      <Container className="flex-1 w-full gap-4 overflow-hidden p-4">
        <Container
          className="relative min-w-[320px] w-[320px] max-w-[500px] flex-col overflow-auto bg-surface rounded-lg p-4"
          id="conversations-scroll"
        >
          {!conversations && <LoadingHeart />}
          {conversations && conversations.length === 0 && (
            <EmptyState
              action={
                <Link to="/people-online">
                  <Button type="primary">See who is online</Button>
                </Link>
              }
            >
              Start a conversation with someone!
            </EmptyState>
          )}

          {user && conversations && conversations.length > 0 && (
            <InfiniteScroll
              dataLength={conversations.length}
              hasMore={!userSignUpProgress(user, true) && canLoadMore}
              loader={<LoadingHeart />}
              next={() => {
                if (!conversations.length || isLoadingMore) return;
                setIsLoadingMore(true);
                getConversations(
                  conversations,
                  isMounted,
                  (newConversations) => {
                    if (isMounted()) {
                      if (newConversations.length < CONVERSATIONS_PAGE_SIZE)
                        setCanLoadMore(false);
                      else setCanLoadMore(true);

                      setConversations((oldConversations) => [
                        ...(oldConversations || []),
                        ...newConversations,
                      ]);
                    }
                    setIsLoadingMore(false);
                  },
                  user.uid
                );
              }}
              scrollableTarget="conversations-scroll"
              style={{ overflow: "visible" }}
            >
              {conversations.map((conversation) => {
                return (
                  <ConversationOption
                    conversation={conversation}
                    isActive={
                      activeConversation
                        ? conversation.id === activeConversation.id
                        : false
                    }
                    key={conversation.id}
                    setActiveChatUserBasicInfos={setActiveChatUserBasicInfos}
                    setActiveConversation={setActiveConversation}
                    setConversations={setConversations}
                    userID={user.uid}
                  />
                );
              })}
            </InfiniteScroll>
          )}
        </Container>

        <Container className="flex-col flex-1 overflow-hidden bg-surface rounded-lg">
          {!activeConversation && user && user.emailVerified && (
            <EmptyState
              action={
                <Link to="/people-online">
                  <Button type="primary">See who is online</Button>
                </Link>
              }
            >
              Check your messages from friends on Vent With Strangers
            </EmptyState>
          )}
          {!user && (
            <EmptyState
              action={
                <Link to="/login">
                  <Button type="primary">Get started</Button>
                </Link>
              }
            >
              Check your messages from friends on Vent With Strangers
            </EmptyState>
          )}
          {user && !user.emailVerified && (
            <EmptyState
              action={
                <Button
                  type="primary"
                  onClick={() => {
                    userSignUpProgress(user);
                  }}
                >
                  Verify your email
                </Button>
              }
            >
              Check your messages from friends on Vent With Strangers
            </EmptyState>
          )}
          {user &&
            user.emailVerified &&
            activeConversation &&
            activeConversation.id && (
              <Chat
                activeConversation={activeConversation}
                activeChatUserBasicInfos={activeChatUserBasicInfos}
                isChatInConversationsArray={Boolean(
                  conversations?.find(
                    (conversation) => conversation.id === activeConversation.id
                  )
                )}
                setActiveConversation={setActiveConversation}
                setActiveChatUserBasicInfos={setActiveChatUserBasicInfos}
                userID={user.uid}
              />
            )}
        </Container>
      </Container>
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Page>
  );
}

let temp: typeof Conversations | undefined;

if (!getIsMobileOrTablet()) temp = Conversations;
else temp = MobileIndex;

export default temp;
