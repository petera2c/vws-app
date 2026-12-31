import React, { useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import { Link, useNavigate } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Button, Dropdown } from "antd";
import { message, modal } from "../../antdMessage";

import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { faUserLock } from "@fortawesome/free-solid-svg-icons";
import { faVolumeHigh } from "@fortawesome/free-solid-svg-icons";
import { faVolumeXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import LoadingHeart from "../../components/views/loaders/Heart";
import KarmaBadge from "../../components/views/KarmaBadge";
import MakeAvatar from "../../components/views/MakeAvatar";

import type { Conversation, UserBasicInfo } from "../../types";
import {
  blockUser,
  capitolizeFirstChar,
  chatHref,
  getIsUserOnline,
  getUserBasicInfo,
  useIsMounted,
} from "../../util";
import {
  conversationListener,
  deleteConversation,
  getIsChatMuted,
  muteChat,
  readConversation,
} from "./util";

dayjs.extend(relativeTime);

function ConversationOption({
  conversation,
  isActive,
  setActiveConversation,
  setActiveChatUserBasicInfos,
  setConversations,
  userID,
}: {
  conversation: Conversation;
  isActive?: boolean;
  setActiveConversation: (value: Conversation | undefined) => void;
  setActiveChatUserBasicInfos: (value: UserBasicInfo[]) => void;
  setConversations: Dispatch<SetStateAction<Conversation[] | undefined>>;
  userID?: string;
}) {
  const isMounted = useIsMounted();
  const navigate = useNavigate();

  const unsubFromConversationUpdates = useRef<false | (() => void)>(false);

  const [areMemberInfosLoaded, setAreMemberInfosLoaded] = useState(
    Boolean(conversation.memberInfos)
  );
  const [isMuted, setIsMuted] = useState<boolean>();
  const [userBasicInfoArray, setUserBasicInfoArray] = useState<UserBasicInfo[]>(
    conversation.memberInfos || []
  );
  const hasSeen = userID ? conversation[userID] : undefined;

  useEffect(() => {
    unsubFromConversationUpdates.current = conversationListener(
      conversation,
      isMounted,
      setConversations
    );

    const chatMemberIDArray: string[] = [];

    for (let index in conversation.members) {
      if (conversation.members[index] !== userID)
        chatMemberIDArray.push(conversation.members[index]);
    }
    if (chatMemberIDArray.length === 0) {
      setAreMemberInfosLoaded(true);
      return;
    }

    if (conversation.memberInfos) {
      setUserBasicInfoArray(conversation.memberInfos);
      setAreMemberInfosLoaded(true);
      if (isActive) setActiveChatUserBasicInfos(conversation.memberInfos);
    } else {
      const getAllMemberData = async (chatMemberIDArray: string[]) => {
        const tempArray: UserBasicInfo[] = [];
        for (let index in chatMemberIDArray) {
          await getUserBasicInfo((newBasicUserInfo) => {
            tempArray.push(newBasicUserInfo);
          }, chatMemberIDArray[index]);
        }
        if (isMounted()) {
          setUserBasicInfoArray(tempArray);
          setAreMemberInfosLoaded(true);

          if (isActive) setActiveChatUserBasicInfos(tempArray);
        }
      };
      getAllMemberData(chatMemberIDArray);
    }

    if (isActive && (!hasSeen || conversation.go_to_inbox))
      readConversation(conversation, userID);

    getIsChatMuted(conversation.id, isMounted, setIsMuted, userID);

    return () => {
      if (unsubFromConversationUpdates.current)
        unsubFromConversationUpdates.current();
    };
  }, [
    conversation.id,
    conversation.go_to_inbox,
    hasSeen,
    isActive,
    isMounted,
    setActiveChatUserBasicInfos,
    setConversations,
    userID,
  ]);

  if (!conversation) return <LoadingHeart />;
  if (!areMemberInfosLoaded) return null;

  return (
    <Container
      className={
        "w-full relative items-center justify-between p-2 rounded " +
        (isActive ? "bg-accent-soft" : "")
      }
    >
      <Link
        className="flex-1 flex-col overflow-hidden"
        onClick={() => {
          setActiveChatUserBasicInfos(userBasicInfoArray);
          setActiveConversation(conversation);
        }}
        to={chatHref(conversation.id)}
      >
      <Container className="flex-1 flex-col overflow-hidden">
        <Container className="items-center flex-1 gap-1 mr-4">
          <Container className="items-center">
            {userBasicInfoArray.map((userBasicInfo, index) => (
              <Container
                className="relative flex shrink-0"
                key={userBasicInfo.id}
                style={{
                  marginLeft: index === 0 ? 0 : -8,
                }}
              >
                <MakeAvatar
                  displayName={userBasicInfo.displayName}
                  userBasicInfo={userBasicInfo}
                  size="small"
                />
              </Container>
            ))}
          </Container>

          {userBasicInfoArray && (
            <DisplayOnlineAndName
              hasSeen={hasSeen}
              userBasicInfo={
                userBasicInfoArray.length > 0 ? userBasicInfoArray[0] : {}
              }
            />
          )}
          {userBasicInfoArray.length === 1 && (
            <KarmaBadge
              noOnClick
              userBasicInfo={
                userBasicInfoArray.length > 0 ? userBasicInfoArray[0] : {}
              }
            />
          )}
        </Container>
        {conversation.last_message && (
          <p
            className="description"
            style={{
              WebkitLineClamp: 1,
              lineClamp: 1,
            }}
          >
            {conversation.last_message.length > 40
              ? conversation.last_message.substring(0, 40) + "..."
              : conversation.last_message}{" "}
          </p>
        )}
        {conversation.last_updated && (
          <p>{dayjs(conversation.last_updated).fromNow()}</p>
        )}
      </Container>
      </Link>

      <Dropdown
        menu={{
          items: [
            {
              key: "mute",
              label: (isMuted ? "Unmute " : "Mute ") + "Chat",
              onClick: () => {
                setIsMuted(!isMuted);
                muteChat(conversation.id, userID, !isMuted);
                message.success("Chat is " + (isMuted ? "unmuted" : "muted"));
              },
            },
            {
              key: "block",
              label: "Block User",
              onClick: () => {
                modal.confirm({
                  title: "Block User",
                  content:
                    "Blocking this user will remove you from all conversations with this user and you will no longer see any of their vents or comments. Are you sure you would like to block this user?",
                  centered: true,
                  onOk: () => {
                    blockUser(
                      userID,
                      conversation.members.find((memberID) => {
                        if (memberID !== userID) return memberID;
                        else return undefined;
                      })
                    );
                  },
                });
              },
            },
            {
              key: "leave",
              danger: true,
              label: "Leave Chat",
              onClick: () => {
                modal.confirm({
                  title: "Leave Chat",
                  content:
                    "Leaving this conversation will be permanent. Are you sure you would like to leave this chat?",
                  centered: true,
                  onOk: () => {
                    if (unsubFromConversationUpdates.current)
                      unsubFromConversationUpdates.current();

                    deleteConversation(
                      conversation.id,
                      navigate,
                      setActiveConversation,
                      setConversations,
                      userID
                    );
                  },
                });
              },
            },
          ],
        }}
        placement="bottomRight"
        trigger={["click"]}
      >
        <Button aria-label="Conversation options" type="text">
          <FontAwesomeIcon className="text-muted" icon={faEllipsisVertical} />
        </Button>
      </Dropdown>
    </Container>
  );
}

function DisplayOnlineAndName({
  hasSeen,
  style,
  userBasicInfo,
}: {
  hasSeen?: unknown;
  style?: React.CSSProperties;
  userBasicInfo?: { displayName?: string; id?: string };
}) {
  const isMounted = useIsMounted();
  const [isUserOnline, setIsUserOnline] = useState(false);

  useEffect(() => {
    let isUserOnlineSubscribe: (() => void) | undefined;

    isUserOnlineSubscribe = getIsUserOnline((isUserOnlineObj) => {
      if (isUserOnlineObj && isUserOnlineObj.state && isMounted()) {
        if (isUserOnlineObj.state === "online") setIsUserOnline(true);
        else setIsUserOnline(false);
      }
    }, userBasicInfo.id);

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [isMounted, userBasicInfo.id]);

  const displayName = userBasicInfo
    ? capitolizeFirstChar(userBasicInfo.displayName)
    : "Anonymous";

  return (
    <Container className="flex-1 items-center overflow-hidden gap-2" style={style}>
      <h6 className={"truncate " + (hasSeen ? "text-secondary fill-secondary" : "!text-primary")}>
        {displayName}
      </h6>
      {isUserOnline && <div className="shrink-0 size-2.5 rounded-full bg-online" />}
    </Container>
  );
}

export default ConversationOption;
