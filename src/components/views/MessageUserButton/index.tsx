import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "antd";

import { faComments } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { startConversation } from "../../Vent/util";
import type { User } from "../../../auth";

type MessageUserButtonProps = {
  className?: string;
  onBlocked?: () => boolean;
  user?: User;
  userID?: string;
};

function MessageUserButton({
  className,
  onBlocked,
  user,
  userID,
}: MessageUserButtonProps) {
  const navigate = useNavigate();

  return (
    <Button
      className={className}
      onClick={() => {
        if (onBlocked?.()) return;
        if (!user) return;
        startConversation(navigate, user, userID);
      }}
    >
      <FontAwesomeIcon className="mr-2" icon={faComments} />
      Message
    </Button>
  );
}

export default MessageUserButton;
