import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import loadable from "@loadable/component";
import { Dropdown, message } from "antd";

import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { faUserLock } from "@fortawesome/free-solid-svg-icons";
import { faVolumeHigh } from "@fortawesome/free-solid-svg-icons";
import { faVolumeXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import ConfirmAlertModal from "../../components/modals/ConfirmAlert";
import Container from "../../components/containers/Container";
import KarmaBadge from "../../components/views/KarmaBadge";

import type { Conversation, UserBasicInfo } from "../../types";
import {
  blockUser,
  capitolizeFirstChar,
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

const MakeAvatar = loadable(() => import("../../components/views/MakeAvatar"));

dayjs.extend(relativeTime);

function ConversationOption({
  conversation,
  isActive,
  setActiveConversation,
  setActiveChatUserBasicInfos,
  setConversations,
  setIsCreateGroupModalVisible,
  userID,
}: {
  conversation: Conversation;
  isActive?: boolean;
  setActiveConversation: (value: Conversation | undefined) => void;
  setActiveChatUserBasicInfos: (value: UserBasicInfo[]) => void;
  setConversations: (value: Conversation[]) => void;
  setIsCreateGroupModalVisible?: (value: boolean) => void;
  userID?: string;
}) {
  const isMounted = useIsMounted();
  const navigate = useNavigate();

  const unsubFromConversationUpdates = useRef<false | (() => void)>(false);

  const [blockModal, setBlockModal] = useState(false);
  const [deleteConversationConfirm, setDeleteConversationConfirm] = useState(
    false
  );
  const [isMuted, setIsMuted] = useState<boolean>();
  const [userBasicInfoArray, setUserBasicInfoArray] = useState<UserBasicInfo[]>(
    []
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
    if (chatMemberIDArray.length === 0) return;

    const getAllMemberData = async (chatMemberIDArray: string[]) => {
      const tempArray: UserBasicInfo[] = [];
      for (let index in chatMemberIDArray) {
        await getUserBasicInfo((newBasicUserInfo) => {
          tempArray.push(newBasicUserInfo);
        }, chatMemberIDArray[index]);
      }
      if (isMounted()) {
        setUserBasicInfoArray(tempArray);

        if (isActive) setActiveChatUserBasicInfos(tempArray);
      }
    };
    getAllMemberData(chatMemberIDArray);

    if (isActive && (!hasSeen || conversation.go_to_inbox))
      readConversation(conversation, userID);

    getIsChatMuted(conversation.id, isMounted, setIsMuted, userID);

    return () => {
      if (unsubFromConversationUpdates.current)
        unsubFromConversationUpdates.current();
    };
  }, [
    conversation,
    hasSeen,
    isActive,
    isMounted,
    setActiveChatUserBasicInfos,
    setConversations,
    userID,
  ]);

  if (!conversation) return <div>loading</div>;

  return (
    <Container
      className={
        "w-full relative items-center justify-between cursor-pointer p-2 rounded " +
        (isActive ? "bg-accent-soft" : "")
      }
      onClick={() => {
        setActiveChatUserBasicInfos(userBasicInfoArray);
        setActiveConversation(conversation);
        navigate("/chat?" + conversation.id);
      }}
    >
      <Container className="flex-1 flex-col overflow-hidden">
        <Container className="items-center flex-1 gap-1 mr-4">
          <Container
            className="items-end"
            style={{ width: userBasicInfoArray.length * 20 + 32 + "px" }}
          >
            {userBasicInfoArray.map((userBasicInfo) => (
              <Container
                className="relative"
                key={userBasicInfo.id}
                style={{
                  width: "20px",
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

          {(conversation.chat_name || userBasicInfoArray) && (
            <DisplayOnlineAndName
              chatName={conversation.chat_name}
              hasSeen={hasSeen}
              userBasicInfo={
                userBasicInfoArray.length > 0 ? userBasicInfoArray[0] : {}
              }
            />
          )}
          {!conversation.chat_name && userBasicInfoArray.length === 1 && (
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

      <Dropdown
        popupRender={() => (
          <Container className="flex-col w-full bg-surface border border-line [&.active]:border-accent px-4 py-2 rounded-lg">
            <Container
              className="cursor-pointer text-secondary hover:text-accent items-center"
              onClick={() => {
                setIsMuted(!isMuted);
                muteChat(conversation.id, userID, !isMuted);
                message.success(
                  "Chat is " + (isMuted ? "unmuted" : "muted") + " :)"
                );
              }}
            >
              <p className="flex-1 !text-inherit">
                {isMuted ? "Unmute " : "Mute "}Chat
              </p>
              <FontAwesomeIcon
                className="ml-2"
                icon={isMuted ? faVolumeHigh : faVolumeXmark}
              />
            </Container>
            <Container
              className="cursor-pointer text-secondary hover:text-accent items-center"
              onClick={() => {
                setBlockModal(!blockModal);
              }}
            >
              <p className="!text-inherit font-normal flex-1">Block User</p>
              <FontAwesomeIcon className="ml-2" icon={faUserLock} />
            </Container>
            <Container
              className="cursor-pointer text-secondary hover:border-danger hover:text-danger items-center"
              onClick={() => {
                setDeleteConversationConfirm(true);
              }}
            >
              <p className="flex-1 !text-inherit">Leave Chat</p>
              <FontAwesomeIcon className="ml-2" icon={faTrash} />
            </Container>
          </Container>
        )}
        placement="bottomRight"
        trigger={["click"]}
      >
        <div className="cursor-pointer px-2">
          <FontAwesomeIcon className="text-muted" icon={faEllipsisVertical} />
        </div>
      </Dropdown>
      {deleteConversationConfirm && (
        <ConfirmAlertModal
          close={() => setDeleteConversationConfirm(false)}
          message="Deleting this conversation will be permanent. Are you sure you would like to delete this conversation?"
          submit={() => {
            if (unsubFromConversationUpdates.current)
              unsubFromConversationUpdates.current();

            deleteConversation(
              conversation.id,
              navigate,
              setActiveConversation,
              setConversations,
              userID
            );
          }}
          title="Delete Conversation"
        />
      )}
      {blockModal && (
        <ConfirmAlertModal
          close={() => setBlockModal(false)}
          message="Blocking this user will remove you from all conversations with this user and you will no longer see any of their vents or comments. Are you sure you would like to block this user?"
          submit={() => {
            blockUser(
              userID,
              conversation.members.find((memberID) => {
                if (memberID !== userID) return memberID;
                else return undefined;
              })
            );
          }}
          title="Block User"
        />
      )}
    </Container>
  );
}

function DisplayOnlineAndName({
  chatName,
  hasSeen,
  style,
  userBasicInfo,
}: {
  chatName?: string;
  hasSeen?: unknown;
  style?: React.CSSProperties;
  userBasicInfo?: { displayName?: string; id?: string };
}) {
  const isMounted = useIsMounted();
  const [isUserOnline, setIsUserOnline] = useState(false);

  useEffect(() => {
    let isUserOnlineSubscribe: (() => void) | undefined;

    if (!chatName)
      isUserOnlineSubscribe = getIsUserOnline((isUserOnlineObj) => {
        if (isUserOnlineObj && isUserOnlineObj.state && isMounted()) {
          if (isUserOnlineObj.state === "online") setIsUserOnline(true);
          else setIsUserOnline(false);
        }
      }, userBasicInfo.id);

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [chatName, isMounted, userBasicInfo]);

  return (
    <Container className="flex-1 items-center overflow-hidden gap-2" style={style}>
      <h6 className={"truncate " + (hasSeen ? "text-secondary fill-secondary" : "!text-primary")}>
        {chatName
          ? chatName
          : userBasicInfo
          ? capitolizeFirstChar(userBasicInfo.displayName)
          : "Anonymous"}
      </h6>
      {!chatName && isUserOnline && <div className="shrink-0 size-4 rounded-full bg-online" />}
    </Container>
  );
}

export default ConversationOption;
