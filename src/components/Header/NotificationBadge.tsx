import React from "react";

function NotificationBadge({ count }: { count: number }) {
  if (count <= 0) return null;

  return (
    <p
      className="text-xs bg-danger text-on-accent fill-on-accent w-4 h-4 rounded-full items-center justify-center flex"
      style={{
        position: "absolute",
        top: "-6px",
        right: "-8px",
        pointerEvents: "none",
      }}
    >
      {count}
    </p>
  );
}

export default NotificationBadge;
