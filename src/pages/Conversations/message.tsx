import React, { useEffect, useState } from "react";
import dayjs from "dayjs";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { faTrash } from "@fortawesome/free-solid-svg-icons";

import ConfirmAlertModal from "../../components/modals/ConfirmAlert";
import Container from "../../components/containers/Container";

import type { Dispatch, SetStateAction } from "react";
import type { ChatMessage, UserBasicInfo } from "../../types";
import { urlify } from "../../util";
import { deleteMessage } from "./util";

function Message({
  activeChatUserBasicInfos,
  activeConversationID,
  message,
  setMessages,
  shouldShowDisplayName,
  userID,
}: {
  activeChatUserBasicInfos?: UserBasicInfo[];
  activeConversationID?: string;
  message: ChatMessage;
  setMessages: Dispatch<SetStateAction<ChatMessage[]>>;
  shouldShowDisplayName?: boolean;
  userID?: string;
}) {
  const [deleteMessageConfirm, setDeleteMessageConfirm] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [messageOptions, setMessageOptions] = useState(false);
  const [reportModal, setReportModal] = useState(false);

  useEffect(() => {
    if (
      activeChatUserBasicInfos &&
      activeChatUserBasicInfos.find(
        (userBasicInfo) => userBasicInfo.id === message.userID
      )
    )
      setDisplayName(
        activeChatUserBasicInfos.find(
          (userBasicInfo) => userBasicInfo.id === message.userID
        )?.displayName || ""
      );
  }, [activeChatUserBasicInfos, message]);

  if (message.is_notice)
    return (
      <Container className="w-full">
        {urlify(message.body).map((obj, index) => {
          return (
            <p className="text-secondary py-2" key={index}>
              {obj}
            </p>
          );
        })}
      </Container>
    );
  else
    return (
      <Container className="w-full">
        <Container
          className={
            "rounded " + (message.userID === userID ? "bg-accent" : "bg-accent-soft")
          }
          style={{ maxWidth: "80%" }}
        >
          <Container className="flex-col flex-1 px-4 py-2">
            {message.userID !== userID &&
              shouldShowDisplayName &&
              displayName && <p className="!text-orange !fill-orange">{displayName}</p>}
            <div className="flex-1 description ">
              {urlify(message.body).map((obj, index) => {
                return (
                  <p
                    className={
                      "description " +
                      (message.userID === userID ? "text-on-accent fill-on-accent" : "!text-primary")
                    }
                    key={index}
                  >
                    {obj}
                  </p>
                );
              })}
            </div>
          </Container>
          <Container className="relative rounded">
            <Container
              className="cursor-pointer items-end pr-0.5"
              onClick={() => {
                setMessageOptions(!messageOptions);
              }}
              onMouseLeave={() => setMessageOptions(false)}
            >
              <p
                className={
                  "text-xs " + (message.userID === userID ? "text-on-accent fill-on-accent" : "text-secondary fill-secondary")
                }
              >
                {dayjs(message.server_timestamp).format("h:mm A")}
              </p>
            </Container>
            {messageOptions && (
              <div
                className="absolute top-full left-0 pt-1"
                style={{ zIndex: 1 }}
              >
                <Container className="flex-col w-full bg-surface border border-line [&.active]:border-accent px-4 py-2 rounded-lg">
                  <Container
                    className="cursor-pointer text-secondary hover:text-accent items-center"
                    onClick={(e) => {
                      e.preventDefault();
                      if (message.userID === userID) {
                        setDeleteMessageConfirm(true);
                        setMessageOptions(false);
                      } else {
                        setReportModal(!reportModal);
                      }
                    }}
                  >
                    <p className="flex-1">
                      {message.userID === userID
                        ? "Delete Message"
                        : "Report Message"}
                    </p>
                    <FontAwesomeIcon
                      className="ml-2"
                      icon={
                        message.userID === userID
                          ? faTrash
                          : faTriangleExclamation
                      }
                    />
                  </Container>
                </Container>
              </div>
            )}
          </Container>
        </Container>
        {deleteMessageConfirm && (
          <ConfirmAlertModal
            close={() => setDeleteMessageConfirm(false)}
            message="Are you sure you would like to delete this message?"
            submit={() =>
              deleteMessage(activeConversationID, message.id, setMessages)
            }
            title="Delete Message"
          />
        )}
      </Container>
    );
}

export default Message;
