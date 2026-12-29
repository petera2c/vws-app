import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { off } from "../../db/database";
import loadable from "@loadable/component";
import { Button } from "antd";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import KarmaBadge from "../../components/views/KarmaBadge";
import MakeAvatar from "../../components/views/MakeAvatar";
import Message from "./message";

import type { Dispatch, SetStateAction } from "react";
import type { ChatMessage, Conversation, UserBasicInfo } from "../../types";
import {
  capitolizeFirstChar,
  getIsMobileOrTablet,
  getUserBasicInfo,
  useIsMounted,
} from "../../util";
import {
  getConversationPartnerUserID,
  getMessages,
  isUserTypingListener,
  messageListener,
  sendMessage,
  setConversationIsTyping,
} from "./util";

const Emoji = loadable(() => import("../../components/Emoji"));

let typingTimer: ReturnType<typeof setTimeout> | undefined;

function Chat({
  activeChatUserBasicInfos,
  activeConversation,
  isChatInConversationsArray,
  setActiveChatUserBasicInfos,
  setActiveConversation,
  setGroupChatEditting,
  setIsCreateGroupModalVisible,
  userID,
}: {
  activeChatUserBasicInfos?: {
    displayName?: string;
    id?: string;
  }[];
  activeConversation?: {
    chat_name?: string;
    id?: string;
    is_group?: boolean;
    members?: string[];
  };
  isChatInConversationsArray?: boolean;
  setActiveChatUserBasicInfos?: (value: UserBasicInfo[]) => void;
  setActiveConversation?: (value: unknown) => void;
  setGroupChatEditting?: (value: unknown) => void;
  setIsCreateGroupModalVisible?: (value: boolean) => void;
  userID?: string;
}) {
  const isMounted = useIsMounted();
  const navigate = useNavigate();

  const dummyRef = useRef<HTMLDivElement>(null);
  const textInput = useRef<HTMLTextAreaElement>(null);
  const isUserTypingTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined
  );

  const scrollToBottom = () => {
    if (dummyRef.current)
      dummyRef.current.scrollIntoView({
        block: "nearest",
        inline: "center",
        behavior: "smooth",
      });
  };

  const [allowToSetIsUserTypingToDB, setAllowToSetIsUserTypingToDB] = useState(
    true
  );
  const [arrayOfUsersTyping, setArrayOfUsersTyping] = useState<string[]>([]);
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messageString, setMessageString] = useState("");
  const [showPartnerIsTyping, setShowPartnerIsTyping] = useState(false);

  useEffect(() => {
    let messageListenerUnsubscribe: (() => void) | undefined;
    let isUserTypingUnsubscribe: (() => void) | undefined;

    setIsMobileOrTablet(getIsMobileOrTablet());
    setCanLoadMore(false);
    setShowPartnerIsTyping(false);

    if (
      activeConversation &&
      activeConversation.members &&
      activeConversation.members.length >= 2
    ) {
      isUserTypingUnsubscribe = isUserTypingListener(
        activeConversation.id,
        isMounted,
        isUserTypingTimeout,
        getConversationPartnerUserID(activeConversation.members, userID),
        scrollToBottom,
        setArrayOfUsersTyping,
        setShowPartnerIsTyping,
        userID
      );

      const chatMemberIDArray: string[] = [];

      for (let index in activeConversation.members) {
        if (activeConversation.members[index] !== userID)
          chatMemberIDArray.push(activeConversation.members[index]);
      }
      const getAllMemberData = async (chatMemberIDArray: string[]) => {
        const tempArray: UserBasicInfo[] = [];
        for (let index in chatMemberIDArray) {
          await getUserBasicInfo((newBasicUserInfo) => {
            tempArray.push(newBasicUserInfo);
          }, chatMemberIDArray[index]);
        }
        if (isMounted()) {
          setActiveChatUserBasicInfos(tempArray);
        }
      };
      getAllMemberData(chatMemberIDArray);
    }

    getMessages(
      activeConversation.id,
      isMounted,
      [],
      scrollToBottom,
      setCanLoadMore,
      setMessages
    );

    messageListenerUnsubscribe = messageListener(
      activeConversation.id,
      isMounted,
      scrollToBottom,
      setMessages
    );

    return () => {
      if (isUserTypingUnsubscribe) off(isUserTypingUnsubscribe);

      if (messageListenerUnsubscribe) messageListenerUnsubscribe();
    };
  }, [
    activeConversation,
    isChatInConversationsArray,
    isMounted,
    setActiveChatUserBasicInfos,
    userID,
  ]);

  return (
    <Container className="flex-col flex-1 w-full items-center justify-center overflow-hidden rounded">
      <Container className="justify-between w-full border-b border-line [&.active]:border-accent p-4">
        <Container
          className={
            "items-center gap-1 " +
            (activeConversation.is_group ? "cursor-pointer" : "")
          }
          onClick={() => {
            if (!activeConversation.is_group) return;
            setGroupChatEditting(activeConversation);
            setIsCreateGroupModalVisible(true);
          }}
        >
          <Container className="items-end">
            {activeChatUserBasicInfos &&
              activeChatUserBasicInfos.map((userBasicInfo, index) => (
                <Container
                  className="relative"
                  key={userBasicInfo.id}
                  style={{ transform: "translateX(" + index * -28 + "px)" }}
                >
                  <MakeAvatar
                    displayName={userBasicInfo.displayName}
                    userBasicInfo={userBasicInfo}
                    size="small"
                  />
                </Container>
              ))}
          </Container>

          {!activeConversation.is_group &&
            activeChatUserBasicInfos &&
            activeChatUserBasicInfos[0] && (
              <Link
                className="flex"
                to={"/profile?" + activeChatUserBasicInfos[0].id}
              >
                <h5 className="cursor-pointer hover:underline mr-2">
                  {capitolizeFirstChar(activeChatUserBasicInfos[0].displayName)}
                </h5>

                <KarmaBadge
                  noOnClick
                  userBasicInfo={activeChatUserBasicInfos[0]}
                />
              </Link>
            )}
          {activeConversation.is_group && (
            <h5
              className="cursor-pointer hover:underline"
              style={{
                transform:
                  activeChatUserBasicInfos &&
                  activeChatUserBasicInfos.length > 1
                    ? "translateX(-" +
                      (activeChatUserBasicInfos.length - 1) * 28 +
                      "px)"
                    : "",
              }}
            >
              {activeConversation.chat_name}
            </h5>
          )}
        </Container>

        {isMobileOrTablet && (
          <Button
            onClick={() => {
              setActiveConversation(false);
              navigate("/chat");
            }}
          >
            Go Back
          </Button>
        )}
      </Container>

      <Container className="flex-col w-full flex-1 overflow-hidden px-4">
        <Container
          className={
            "flex-col flex-1 overflow-auto gap-2 " + (canLoadMore ? "" : "pt-2")
          }
        >
          {messages.length === 0 && (
            <EmptyState>
              The conversation has been started but no messages have been sent!
            </EmptyState>
          )}
          {canLoadMore && messages.length > 0 && (
            <button
              className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent p-2 mb-2 rounded"
              onClick={() =>
                getMessages(
                  activeConversation.id,
                  isMounted,
                  messages,
                  scrollToBottom,
                  setCanLoadMore,
                  setMessages,
                  false
                )
              }
            >
              Load More Messages
            </button>
          )}
          {messages.map((message, index) => {
            let shouldShowDisplayName = false;

            if (activeChatUserBasicInfos && activeChatUserBasicInfos.length > 1)
              shouldShowDisplayName = true;

            if (
              messages[index - 1] &&
              messages[index - 1].userID === message.userID
            )
              shouldShowDisplayName = false;

            return (
              <Message
                activeConversationID={activeConversation.id}
                activeChatUserBasicInfos={activeChatUserBasicInfos}
                key={index}
                message={message}
                setMessages={setMessages}
                shouldShowDisplayName={shouldShowDisplayName}
                userID={userID}
              />
            );
          })}
          <div ref={dummyRef} />
        </Container>
      </Container>
      <Container
        className="transition-all duration-500 ease-in-out w-full"
        style={{
          maxHeight: showPartnerIsTyping ? "56px" : "0",
        }}
      >
        <Container className="overflow-hidden items-center justify-center">
          <Container className="items-end pl-4">
            {activeChatUserBasicInfos && activeChatUserBasicInfos[0] && (
              <MakeAvatar
                displayName={activeChatUserBasicInfos[0].displayName}
                userBasicInfo={activeChatUserBasicInfos[0]}
              />
            )}
            <h4>...</h4>
          </Container>
        </Container>
      </Container>
      <Container
        className="transition-all duration-500 ease-in-out w-full"
        style={{
          maxHeight: arrayOfUsersTyping.length > 0 ? "56px" : "0",
        }}
      >
        <Container className="overflow-hidden items-center justify-center">
          <Container className="items-end pl-4">
            <p className="">
              {arrayOfUsersTyping.length}
              {arrayOfUsersTyping.length === 1 ? " person is " : " people are "}
              typing...
            </p>
          </Container>
        </Container>
      </Container>

      <Container className="flex-col w-full">
        <Container
          className={
            "w-full border-t border-line [&.active]:border-accent  " +
            (isMobileOrTablet ? "" : "items-center pr-4")
          }
        >
          <textarea
            autoFocus
            className="grow overflow-auto h-full outline-none resize-none border-none rounded-b-lg text-[13pt] py-2 px-4 light-scrollbar"
            onChange={(event) => {
              if (event.target.value === "\n") return;
              setMessageString(event.target.value);

              if (!allowToSetIsUserTypingToDB) {
                if (!typingTimer) {
                  typingTimer = setTimeout(() => {
                    setAllowToSetIsUserTypingToDB(true);

                    if (typingTimer) typingTimer = undefined;
                  }, 500);
                }
              } else {
                setConversationIsTyping(
                  activeConversation.id,
                  undefined,
                  userID
                );
                setAllowToSetIsUserTypingToDB(false);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (!messageString) return;
                setConversationIsTyping(activeConversation.id, true, userID);
                setAllowToSetIsUserTypingToDB(true);
                sendMessage(activeConversation.id, messageString, userID);
                setMessageString("");
              }
            }}
            placeholder="Type a helpful message here..."
            ref={textInput}
            value={messageString}
            rows={1}
          />
          <Emoji
            handleChange={(emoji) => {
              setMessageString(messageString + emoji);
              textInput.current.focus();
            }}
            top
          />
          <button
            className={
              "flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent " + (isMobileOrTablet ? "px-2 py-1" : "px-8 py-2 rounded")
            }
            onClick={() => {
              if (!messageString) return;
              setConversationIsTyping(activeConversation.id, true, userID);
              setAllowToSetIsUserTypingToDB(true);
              sendMessage(activeConversation.id, messageString, userID);
              setMessageString("");
            }}
          >
            Send
          </button>
        </Container>
      </Container>
    </Container>
  );
}

export default Chat;
