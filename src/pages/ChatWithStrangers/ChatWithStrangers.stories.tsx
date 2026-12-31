import React, { useEffect, useRef, useState } from "react";

import preview from "../../../.storybook/preview";

import ChatWithStrangersLayout from "./ChatWithStrangersLayout";
import type { CallStatus } from "./ChatWithStrangersLayout";
import type { VideoChatMessage } from "./util";

const fakeChatMessages: VideoChatMessage[] = [
  {
    fromSelf: false,
    system: true,
    text: "You are connected with TestUser2",
  },
  { fromSelf: false, text: "Hey, how is your night going?" },
  { fromSelf: true, text: "Pretty quiet. Just wanted to talk." },
  { fromSelf: false, text: "Same here. What do you usually do to unwind?" },
];

const paintFakeVideo = (
  video: HTMLVideoElement | null,
  color: string,
  label: string
) => {
  if (!video) return;
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 360;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#ffffff";
  context.font = "32px sans-serif";
  context.fillText(label, 32, 64);
  video.srcObject = canvas.captureStream(1);
};

function ChatWithStrangersStory({
  callStatus,
  chatMessages,
}: {
  callStatus: CallStatus;
  chatMessages: VideoChatMessage[];
}) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState(chatMessages);

  useEffect(() => {
    paintFakeVideo(localVideoRef.current, "#1d4e89", "You");
    paintFakeVideo(remoteVideoRef.current, "#3d2b56", "Stranger");
  }, []);

  return (
    <ChatWithStrangersLayout
      callStatus={callStatus}
      chatInput={chatInput}
      chatMessages={messages}
      isMobileOrTablet={false}
      localVideoRef={localVideoRef}
      onChatInput={setChatInput}
      onNext={() => {}}
      onReport={() => {}}
      onSendChat={() => {
        const text = chatInput.trim();
        if (!text) return;
        setMessages((current) => [...current, { fromSelf: true, text }]);
        setChatInput("");
      }}
      onStart={() => {}}
      onStop={() => {}}
      remoteVideoRef={remoteVideoRef}
      waitingCount={2}
    />
  );
}

const meta = preview.meta({
  component: ChatWithStrangersLayout,
  parameters: {
    layout: "fullscreen",
  },
});

export const Idle = meta.story({
  render: () => <ChatWithStrangersStory callStatus="idle" chatMessages={[]} />,
});

export const InCall = meta.story({
  render: () => (
    <ChatWithStrangersStory
      callStatus="inCall"
      chatMessages={fakeChatMessages}
    />
  ),
});

export const PartnerLeft = meta.story({
  render: () => (
    <ChatWithStrangersStory callStatus="partnerLeft" chatMessages={[]} />
  ),
});
