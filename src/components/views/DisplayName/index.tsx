import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Container from "../../containers/Container";
import KarmaBadge from "../../views/KarmaBadge";
import MakeAvatar from "../../views/MakeAvatar";
import OnlineDot from "../../views/OnlineDot";

import { capitolizeFirstChar, profileHref } from "../../../util";
import type { UserBasicInfo } from "../../../types";

type DisplayNameProps = {
  big?: boolean;
  displayName?: string;
  isLink?: boolean;
  isUserOnline?: boolean | string;
  noAvatar?: boolean;
  noBadgeOnClick?: boolean;
  noShrink?: boolean;
  noTooltip?: boolean;
  size?: string;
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
  noShrink,
  noTooltip,
  size,
  userBasicInfo,
  userID,
}: DisplayNameProps) {
  const [capitolizedDisplayName, setCapitolizedDisplayName] = useState(
    capitolizeFirstChar(displayName) || "Anonymous"
  );

  useEffect(() => {
    setCapitolizedDisplayName(capitolizeFirstChar(displayName) || "Anonymous");
  }, [displayName]);

  if (isLink && userID)
    return (
      <Container className="items-center flex-1 overflow-hidden gap-1">
        <Link
          className="flex cursor-pointer items-center overflow-hidden gap-1"
          onClick={(e) => {
            e.stopPropagation();
          }}
          to={profileHref(userID)}
        >
          {!noAvatar && (
            <MakeAvatar
              displayName={userBasicInfo?.displayName}
              size={size}
              userBasicInfo={userBasicInfo}
            />
          )}
          {userBasicInfo && (
            <Container className="items-center justify-center flex-1 overflow-hidden gap-1">
              <h5 className="cursor-pointer hover:underline truncate font-normal text-secondary">
                {capitolizedDisplayName}
              </h5>
              <OnlineDot isUserOnline={isUserOnline} />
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
      <Container
        className={
          noShrink
            ? "items-center overflow-hidden"
            : "items-center flex-1 overflow-hidden"
        }
      >
        <Container
          className={
            noShrink
              ? "items-center overflow-hidden gap-1"
              : "flex-1 items-center overflow-hidden gap-1"
          }
        >
          {!noAvatar && (
            <MakeAvatar
              displayName={userBasicInfo?.displayName}
              size={size}
              userBasicInfo={userBasicInfo}
            />
          )}
          {userBasicInfo && (
            <Container
              className={displayNameRowClassName(noShrink, noAvatar)}
            >
              <h5
                className={
                  "truncate font-normal " +
                  (big ? "text-2xl !text-primary" : "text-secondary") +
                  (noShrink ? " max-w-[20ch] leading-none" : "")
                }
              >
                {capitolizedDisplayName}
              </h5>
              <OnlineDot isUserOnline={isUserOnline} />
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

const displayNameRowClassName = (noShrink?: boolean, noAvatar?: boolean) => {
  if (noShrink) return "items-center justify-center overflow-hidden gap-1";
  if (noAvatar) return "items-center justify-center flex-1 overflow-hidden gap-1";
  return "items-center flex-1 overflow-hidden gap-1";
};

export default DisplayName;
