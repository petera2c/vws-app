import React from "react";

import { faShare } from "@fortawesome/free-solid-svg-icons";

import CountAction from "../CountAction";
import { copyShareLink } from "./util";

function ShareButton({ path }: { path: string }) {
  return (
    <CountAction
      ariaLabel="Share"
      icon={faShare}
      onClick={() => {
        copyShareLink(path);
      }}
    />
  );
}

export default ShareButton;
