import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import Chat from "./chat";
import Container from "../../components/containers/Container";
import ConversationOption from "./ConversationOption";
import CreateGroupChatModal from "../../components/modals/CreateGroupChat";
import MobileIndex from "./MobileIndex";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";

import { UserContext } from "../../context";
import type { Conversation } from "../../types";

import {
  getIsMobileOrTablet,
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import {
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
    chat_name?: string;
    id?: string;
    is_group?: boolean;
    members?: string[];
  }>();
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [groupChatEditting, setGroupChatEditting] = useState<unknown>();
  const [isCreateGroupModalVisible, setIsCreateGroupModalVisible] =
    useState<boolean>();
  const [starterModal, setStarterModal] = useState(!user);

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
        <Container className="relative min-w-[320px] w-[20vw] max-w-[500px] flex-col overflow-auto bg-surface rounded p-4">
          {user && user.emailVerified && (
            <Button
              className="mb-2"
              onClick={() => {
                setGroupChatEditting(false);
                setIsCreateGroupModalVisible(true);
              }}
              size="large"
              type="primary"
            >
              New Group Chat
            </Button>
          )}
          {conversations.length === 0 && (
            <Link className="" to="/people-online">
              <h6 className="cursor-pointer hover:underline text-secondary fill-secondary text-center">
                Start a conversation with someone!
              </h6>
            </Link>
          )}

          {user &&
            conversations.map((conversation) => {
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
                  setIsCreateGroupModalVisible={setIsCreateGroupModalVisible}
                  userID={user.uid}
                />
              );
            })}
          {!userSignUpProgress(user, true) && canLoadMore && conversations.length > 0 && (
            <button
              className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent p-2 my-2 rounded"
              onClick={() => {
                getConversations(
                  conversations,
                  isMounted,
                  (newConversations) => {
                    if (isMounted()) {
                      if (newConversations.length < 5) setCanLoadMore(false);
                      else setCanLoadMore(true);

                      setConversations((oldConversations) => [
                        ...oldConversations,
                        ...newConversations,
                      ]);
                    }
                  },
                  user.uid
                );
              }}
            >
              Load More Conversations
            </button>
          )}
        </Container>

        <Container className="flex-col flex-1 overflow-hidden bg-surface rounded">
          {!activeConversation && user && user.emailVerified && (
            <Link className="text-secondary fill-secondary text-center p-8" to="/people-online">
              <h4 className="text-center">
                Check your messages from friends on Vent With Strangers,{" "}
              </h4>
              <h1 className="!text-accent !fill-accent">See Who is Online :)</h1>
            </Link>
          )}
          {(!user || (user && !user.emailVerified)) && (
            <h4
              className="cursor-pointer hover:underline text-secondary fill-secondary text-center p-8"
              onClick={() => {
                if (!user) setStarterModal(true);
                else {
                  userSignUpProgress(user);
                }
              }}
            >
              Check your messages from friends on Vent With Strangers,
              <span className="!text-accent !fill-accent">
                {user ? " verify your email!" : " get started here!"}
              </span>
            </h4>
          )}
          {user &&
            user.emailVerified &&
            activeConversation &&
            activeConversation.id && (
              <Chat
                activeConversation={activeConversation}
                activeChatUserBasicInfos={activeChatUserBasicInfos}
                isChatInConversationsArray={Boolean(
                  conversations.find(
                    (conversation) => conversation.id === activeConversation.id
                  )
                )}
                setActiveConversation={setActiveConversation}
                setActiveChatUserBasicInfos={setActiveChatUserBasicInfos}
                setGroupChatEditting={setGroupChatEditting}
                setIsCreateGroupModalVisible={setIsCreateGroupModalVisible}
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
      {isCreateGroupModalVisible && (
        <CreateGroupChatModal
          close={() => setIsCreateGroupModalVisible(false)}
          groupChatEditting={groupChatEditting}
        />
      )}
    </Page>
  );
}

let temp: typeof Conversations | undefined;

if (!getIsMobileOrTablet()) temp = Conversations;
else temp = MobileIndex;

export default temp;
