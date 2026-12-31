import React, { useEffect, useState } from "react";
import { Button, Dropdown } from "antd";
import { modal } from "../../antdMessage";
import dayjs from "dayjs";

import Container from "../../components/containers/Container";
import ReportModal from "../../components/modals/Report";

import type { Dispatch, SetStateAction } from "react";
import type { ChatMessage, UserBasicInfo } from "../../types";
import { urlify } from "../../util";
import { deleteMessage, reportMessage } from "./util";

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
  const [displayName, setDisplayName] = useState("");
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
      <>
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
          <Dropdown
            menu={{
              items: [
                message.userID === userID
                  ? {
                      key: "delete",
                      danger: true,
                      label: "Delete Message",
                      onClick: () => {
                        modal.confirm({
                          title: "Delete Message",
                          content:
                            "Are you sure you would like to delete this message?",
                          centered: true,
                          onOk: () =>
                            deleteMessage(
                              activeConversationID,
                              message.id,
                              setMessages
                            ),
                        });
                      },
                    }
                  : {
                      key: "report",
                      label: "Report Message",
                      onClick: () => setReportModal(true),
                    },
              ],
            }}
            trigger={["click"]}
          >
            <Button
              aria-label="Message options"
              size="small"
              type="text"
            >
              {dayjs(message.server_timestamp).format("h:mm A")}
            </Button>
          </Dropdown>
        </Container>
      </Container>
      {reportModal && (
        <ReportModal
          close={() => setReportModal(false)}
          submit={(option) => {
            if (option !== undefined && userID && message.id && activeConversationID)
              reportMessage(activeConversationID, message.id, option, userID);
          }}
        />
      )}
      </>
    );
}

export default Message;
