import React from "react";
import { Alert, Button } from "antd";

import { faHandshakeAngle } from "@fortawesome/free-solid-svg-icons";
import { faPersonWalkingArrowRight } from "@fortawesome/free-solid-svg-icons";
import { faForward } from "@fortawesome/free-solid-svg-icons";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";

import type { VideoChatMessage } from "./util";

export type CallStatus =
  | "idle"
  | "waiting"
  | "inCall"
  | "partnerLeft"
  | "banned";

type ChatWithStrangersLayoutProps = {
  callStatus: CallStatus;
  chatInput: string;
  chatMessages: VideoChatMessage[];
  isMobileOrTablet: boolean;
  localVideoRef: React.RefObject<HTMLVideoElement | null>;
  onChatInput: (value: string) => void;
  onNext: () => void;
  onReport: () => void;
  onSendChat: () => void;
  onStart: () => void;
  onStop: () => void;
  remoteVideoRef: React.RefObject<HTMLVideoElement | null>;
  waitingCount: number;
};

function ChatWithStrangersLayout({
  callStatus,
  chatInput,
  chatMessages,
  isMobileOrTablet,
  localVideoRef,
  onChatInput,
  onNext,
  onReport,
  onSendChat,
  onStart,
  onStop,
  remoteVideoRef,
  waitingCount,
}: ChatWithStrangersLayoutProps) {
  let statusText = "Press start to meet a stranger";
  if (callStatus === "waiting") statusText = "Looking for a stranger";
  if (callStatus === "inCall") statusText = "You are chatting with a stranger";
  if (callStatus === "partnerLeft") statusText = "Stranger disconnected";
  if (callStatus === "banned") statusText = "This account is banned";
  if (waitingCount > 0 && callStatus === "idle")
    statusText = waitingCount + " waiting to video chat";

  const inSession =
    callStatus === "waiting" ||
    callStatus === "inCall" ||
    callStatus === "partnerLeft";

  let sessionLayoutClassName = "w-full gap-4 flex-col items-center";
  let videoColumnClassName = "flex-col w-full max-w-[860px] gap-3 items-center";
  let videoGroupClassName = "w-full gap-3 flex-row justify-center";
  let videoClassName =
    "flex-1 min-w-0 max-w-[420px] aspect-video max-h-[240px] object-cover bg-page rounded-lg";
  if (isMobileOrTablet) {
    videoColumnClassName = "flex-col w-full gap-3";
    videoGroupClassName = "w-full gap-3 flex-col";
    videoClassName =
      "w-full aspect-video max-h-[220px] object-cover bg-page rounded-lg";
  }
  if (!isMobileOrTablet && callStatus === "inCall") {
    sessionLayoutClassName = "w-full gap-4 flex-row items-stretch";
    videoColumnClassName = "flex-col w-[400px] max-w-full gap-3";
    videoGroupClassName = "w-full gap-3 flex-col";
    videoClassName =
      "w-full aspect-video max-h-[220px] object-cover bg-page rounded-lg";
  }

  return (
    <Page className="p-4">
      <Container className="w-full min-w-0">
        <Container className="flex-col flex-1 min-w-0 items-center justify-center gap-4">
          <Container className="relative w-full basis-auto flex-col items-center bg-surface rounded-lg p-4 gap-4">
            {!inSession && (
              <>
                <h1 className="text-center">Talk With Strangers on Video</h1>
                <p className="text-center">
                  18+ video chat for lonely people who want a conversation. This
                  is not an adult site. Nudity and sexual behavior are banned.
                </p>
              </>
            )}
            {callStatus === "banned" && (
              <Alert title={statusText} showIcon type="error" />
            )}
            {callStatus === "partnerLeft" && (
              <Alert title={statusText} showIcon type="info" />
            )}
            {!inSession && callStatus !== "banned" && (
              <p className="text-center">{statusText}</p>
            )}
            <Container className={sessionLayoutClassName}>
              <Container className={videoColumnClassName}>
                <Container className={videoGroupClassName}>
                  <video
                    autoPlay
                    className={videoClassName}
                    muted
                    playsInline
                    ref={localVideoRef}
                  />
                  <video
                    autoPlay
                    className={videoClassName}
                    playsInline
                    ref={remoteVideoRef}
                  />
                </Container>
                <Container className="w-full items-center justify-center gap-2 flex-wrap">
                  {!inSession && callStatus !== "banned" && (
                    <Button onClick={onStart} type="primary">
                      <FontAwesomeIcon className="mr-2" icon={faHandshakeAngle} />
                      Start
                    </Button>
                  )}
                  {inSession && (
                    <Button onClick={onNext}>
                      <FontAwesomeIcon className="mr-2" icon={faForward} />
                      Next
                    </Button>
                  )}
                  {inSession && (
                    <Button onClick={onStop}>
                      <FontAwesomeIcon
                        className="mr-2"
                        icon={faPersonWalkingArrowRight}
                      />
                      Stop
                    </Button>
                  )}
                  {callStatus === "inCall" && (
                    <Button danger onClick={onReport}>
                      <FontAwesomeIcon
                        className="mr-2"
                        icon={faTriangleExclamation}
                      />
                      Report
                    </Button>
                  )}
                </Container>
              </Container>
              {callStatus === "inCall" && (
                <Container className="w-full flex-1 min-w-0 flex-col gap-2">
                  <Container className="w-full flex-1 flex-col gap-2 bg-page rounded-lg p-3 min-h-[240px] overflow-auto">
                    {chatMessages.map((chatMessage, index) => {
                      if (chatMessage.system)
                        return (
                          <p className="w-full text-center" key={index}>
                            {chatMessage.text}
                          </p>
                        );
                      let rowClassName = "w-full justify-start";
                      let bubbleClassName =
                        "rounded px-4 py-2 bg-accent-soft text-primary";
                      if (chatMessage.fromSelf) {
                        rowClassName = "w-full justify-end";
                        bubbleClassName =
                          "rounded px-4 py-2 bg-accent text-on-accent";
                      }
                      return (
                        <Container className={rowClassName} key={index}>
                          <p
                            className={bubbleClassName}
                            style={{ maxWidth: "80%" }}
                          >
                            {chatMessage.text}
                          </p>
                        </Container>
                      );
                    })}
                  </Container>
                  <form
                    className="w-full gap-2 flex items-center"
                    onSubmit={(event) => {
                      event.preventDefault();
                      onSendChat();
                    }}
                  >
                    <label className="sr-only" htmlFor="video-chat-message">
                      Message
                    </label>
                    <input
                      className="flex-1 border border-line rounded-lg px-3 py-2 bg-surface text-primary"
                      id="video-chat-message"
                      onChange={(event) => onChatInput(event.target.value)}
                      placeholder="Type a message"
                      value={chatInput}
                    />
                    <Button htmlType="submit" size="large" type="primary">
                      Send
                    </Button>
                  </form>
                </Container>
              )}
            </Container>
          </Container>
        </Container>
      </Container>
    </Page>
  );
}

export default ChatWithStrangersLayout;
