import React from "react";

function OnlineDot({
  isUserOnline,
}: {
  isUserOnline?: boolean | string;
}) {
  if (isUserOnline !== true && isUserOnline !== "online") return null;

  return <div className="shrink-0 size-2.5 rounded-full bg-online" />;
}

export default OnlineDot;
