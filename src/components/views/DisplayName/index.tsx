import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import loadable from "@loadable/component";

import Container from "../../containers/Container";
import KarmaBadge from "../../views/KarmaBadge";

import { capitolizeFirstChar } from "../../../util";
import type { UserBasicInfo } from "../../../types";

const MakeAvatar = loadable(() => import("../../views/MakeAvatar"));

type DisplayNameProps = {
  big?: boolean;
  displayName?: string;
  isLink?: boolean;
  isUserOnline?: boolean | string;
  noAvatar?: boolean;
  noBadgeOnClick?: boolean;
  noTooltip?: boolean;
  userBasicInfo?: UserBasicInfo;
  userID?: string;
};

function DisplayName({
  big,
  displayName,
  isLink = true,
  isUserOnline,
  noAvatar,
  noBadgeOnClick,
  noTooltip,
  userBasicInfo,
  userID,
}: DisplayNameProps) {
  const [capitolizedDisplayName, setCapitolizedDisplayName] = useState(
    "Anonymous"
  );

  useEffect(() => {
    setCapitolizedDisplayName(capitolizeFirstChar(displayName));
  }, [displayName]);

  if (isLink)
    return (
      <Container className="items-center flex-1 overflow-hidden gap-1">
        <Link
          className="flex cursor-pointer items-center overflow-hidden gap-1"
          onClick={(e) => {
            e.stopPropagation();
          }}
          to={"/profile?" + userID}
        >
          <MakeAvatar
            displayName={userBasicInfo.displayName}
            userBasicInfo={userBasicInfo}
          />
          {userBasicInfo && (
            <Container className="items-center justify-center flex-1 overflow-hidden gap-1">
              <h5 className="cursor-pointer hover:underline truncate font-normal text-secondary">
                {capitolizedDisplayName}
              </h5>
              {isUserOnline === "online" && <div className="shrink-0 size-4 rounded-full bg-online" />}
            </Container>
          )}
        </Link>
        {userBasicInfo && (
          <KarmaBadge
            noOnClick={noBadgeOnClick}
            noTooltip={noTooltip}
            userBasicInfo={userBasicInfo}
          />
        )}
      </Container>
    );
  else
    return (
      <Container className="items-center flex-1 overflow-hidden">
        <Container className="flex-1 items-center overflow-hidden gap-1">
          {!noAvatar && (
            <MakeAvatar
              displayName={userBasicInfo.displayName}
              userBasicInfo={userBasicInfo}
            />
          )}
          {userBasicInfo && (
            <Container className="items-center justify-center flex-1 overflow-hidden gap-1">
              <h5
                className={
                  "truncate font-normal " + (big ? "text-2xl !text-primary" : "text-secondary")
                }
              >
                {capitolizedDisplayName}
              </h5>
              {isUserOnline && <div className="shrink-0 size-4 rounded-full bg-online" />}
              {userBasicInfo && (
                <KarmaBadge
                  noOnClick={noBadgeOnClick}
                  noTooltip={noTooltip}
                  userBasicInfo={userBasicInfo}
                />
              )}
            </Container>
          )}
        </Container>
      </Container>
    );
}

export default DisplayName;
