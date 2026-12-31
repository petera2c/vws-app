import React from "react";

import { faHeart } from "@fortawesome/free-regular-svg-icons";
import { faHeart as faHeartSolid } from "@fortawesome/free-solid-svg-icons";

import CountAction from "../CountAction";

type LikeButtonProps = {
  count?: number;
  liked?: boolean;
  onClick?: () => void;
};

function LikeButton({ count, liked, onClick }: LikeButtonProps) {
  return (
    <CountAction
      active={liked}
      ariaLabel="Support"
      count={count ?? 0}
      icon={liked ? faHeartSolid : faHeart}
      onClick={onClick}
    />
  );
}

export default LikeButton;
