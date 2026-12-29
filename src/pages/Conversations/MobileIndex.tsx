import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { UserContext } from "../../context";
import type { Conversation } from "../../types";

import StarterModal from "../../components/modals/Starter";

import Page from "../../components/containers/Page";
import Container from "../../components/containers/Container";

import ConversationOption from "./ConversationOption";
import Chat from "./chat";

import { useIsMounted, userSignUpProgress } from "../../util";

import {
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
    chat_name?: string;
    id?: string;
    is_group?: boolean;
    members?: string[];
  }>();
  const [activeChatUserBasicInfos, setActiveChatUserBasicInfos] = useState<
    { displayName?: string; id?: string }[]
  >();
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [starterModal, setStarterModal] = useState(!user);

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
        className="flex-1 flex-col overflow-auto bg-surface p-4 rounded"
        style={{ display: activeConversation ? "none" : "flex" }}
      >
        {conversations.length === 0 && (
          <Link className="" to="/people-online">
            <h1 className="cursor-pointer hover:underline text-secondary fill-secondary text-center">
              <span className="!text-accent !fill-accent">Start</span> a conversation with someone!
            </h1>
          </Link>
        )}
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
                user?.uid
              );
            }}
          >
            Load More Conversations
          </button>
        )}
      </Container>
      {activeConversation && (
        <Container className="relative min-w-[280px] w-screen max-w-[800px] flex-col overflow-hidden flex-1 bg-surface">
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
                userID={user?.uid}
              />
            )}
        </Container>
      )}
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Page>
  );
}

export default MobileConversations;
