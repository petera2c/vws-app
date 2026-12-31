import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";
import InfiniteScroll from "react-infinite-scroll-component";

import { UserContext } from "../../context";
import type { Conversation, UserBasicInfo } from "../../types";

import Page from "../../components/containers/Page";
import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";

import ConversationOption from "./ConversationOption";
import Chat from "./chat";

import { useIsMounted, userSignUpProgress } from "../../util";

import {
  CONVERSATIONS_PAGE_SIZE,
  getConversations,
  mostRecentConversationListener,
  setInitialConversationsAndActiveConversation,
} from "./util";

function MobileConversations() {
  const isMounted = useIsMounted();
  //const location = useLocation();
  //const { search } = location;
  const { user } = useContext(UserContext);

  const [activeConversation, setActiveConversation] = useState<{
    id?: string;
    memberInfos?: UserBasicInfo[];
    members?: string[];
  }>();
  const [activeChatUserBasicInfos, setActiveChatUserBasicInfos] = useState<
    { displayName?: string; id?: string }[]
  >();
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>();
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  useEffect(() => {
    let newMessageListenerUnsubscribe: (() => void) | undefined;

    if (user) {
      newMessageListenerUnsubscribe = mostRecentConversationListener(
        isMounted,
        setConversations,
        user?.uid
      );

      getConversations(
        [],
        isMounted,
        (newConversations) =>
          setInitialConversationsAndActiveConversation(
            isMounted,
            newConversations,
            false,
            setActiveConversation,
            setCanLoadMore,
            setConversations
          ),
        user?.uid
      );
    }

    return () => {
      if (newMessageListenerUnsubscribe) newMessageListenerUnsubscribe();
    };
  }, [isMounted, user]);

  return (
    <Page className="bg-page p-4">
      <Container
        className="flex-1 flex-col overflow-auto bg-surface p-4 rounded-lg"
        id="conversations-scroll"
        style={{ display: activeConversation ? "none" : "flex" }}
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
        {conversations && conversations.length > 0 && (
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
                user?.uid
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
                  setActiveConversation={setActiveConversation}
                  setActiveChatUserBasicInfos={setActiveChatUserBasicInfos}
                  setConversations={setConversations}
                  userID={user?.uid}
                />
              );
            })}
          </InfiniteScroll>
        )}
      </Container>
      {activeConversation && user && user.emailVerified && activeConversation.id && (
        <Container className="relative w-full min-w-0 max-w-[800px] flex-col overflow-hidden flex-1 bg-surface">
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
            userID={user?.uid}
          />
        </Container>
      )}
    </Page>
  );
}

export default MobileConversations;
