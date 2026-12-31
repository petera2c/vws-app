import React from "react";
import { Link } from "react-router-dom";

import { capitolizeFirstChar, profileHref } from "../../../util";

type QuoteAttributionProps = {
  className?: string;
  displayName?: string;
  userID?: string;
};

function QuoteAttribution({
  className,
  displayName,
  userID,
}: QuoteAttributionProps) {
  const name = capitolizeFirstChar(displayName) || "Anonymous";
  const textClassName = className || "text-secondary text-xl text-center";

  if (userID)
    return (
      <Link to={profileHref(userID)}>
        <p className={"cursor-pointer hover:text-accent " + textClassName}>
          - {name}
        </p>
      </Link>
    );

  return <p className={textClassName}>- {name}</p>;
}

export default QuoteAttribution;
