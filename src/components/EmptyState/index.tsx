import React from "react";

import Container from "../containers/Container";

function EmptyState({
  action,
  children,
}: {
  action?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <Container className="flex-1 w-full flex-col items-center justify-center gap-4 p-4 min-[940px]:p-8">
      <p className="text-center">{children}</p>
      {action}
    </Container>
  );
}

export default EmptyState;
