import React from "react";

import Container from "../containers/Container";

function ChatBubble({
  children,
  fromSelf,
}: {
  children?: React.ReactNode;
  fromSelf?: boolean;
}) {
  let rowClassName = "w-full justify-start";
  let bubbleClassName = "rounded px-4 py-2 bg-accent-soft text-primary";
  if (fromSelf) {
    rowClassName = "w-full justify-end";
    bubbleClassName = "rounded px-4 py-2 bg-accent text-on-accent";
  }

  return (
    <Container className={rowClassName}>
      <Container className={bubbleClassName} style={{ maxWidth: "80%" }}>
        {children}
      </Container>
    </Container>
  );
}

export default ChatBubble;
