import React from "react";
import { Link } from "react-router-dom";
import { Tooltip } from "antd";

import { faRocket } from "@fortawesome/free-solid-svg-icons";
import { faShield } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";
import type { UserBasicInfo } from "../../../types";
import { calculateKarma } from "../../../util";

interface Props {
  noOnClick?: boolean;
  onClick?: () => void;
  noTooltip?: boolean;
  userBasicInfo: UserBasicInfo | boolean;
}

const KarmaBadge: React.FC<Props> = ({
  noOnClick,
  onClick,
  noTooltip,
  userBasicInfo,
}) => {
  const karma =
    typeof userBasicInfo === "object" ? calculateKarma(userBasicInfo) : 0;
  const isAdmin =
    typeof userBasicInfo === "object"
      ? Boolean(userBasicInfo.is_admin)
      : false;

  if (isAdmin)
    return (
      <Tooltip
        placement="bottom"
        title={noTooltip ? "" : karma + " Karma Points"}
      >
        <span>
          {noOnClick ? (
            <h5 className="bg-accent text-on-accent fill-on-accent font-normal px-2 py-1 rounded-lg">Moderator</h5>
          ) : (
            <Link
              to="/site-info"
              onClick={(event) => {
                event.stopPropagation();
                if (onClick) {
                  event.preventDefault();
                  onClick();
                }
              }}
            >
              <h5 className="bg-accent text-on-accent fill-on-accent font-normal px-2 py-1 rounded-lg">Moderator</h5>
            </Link>
          )}
        </span>
      </Tooltip>
    );

  let badgeColor;
  let badgeIcon;
  if (karma >= 10000) {
    badgeColor = "#0062ff";
    badgeIcon = faRocket;
  } else if (karma >= 5000) {
    badgeColor = "#06ac4b";
    badgeIcon = faRocket;
  } else if (karma >= 2500) {
    badgeColor = "#FF101F";
    badgeIcon = faRocket;
  } else if (karma >= 1000) {
    badgeColor = "#ff5100";
    badgeIcon = faRocket;
  } else if (karma >= 500) {
    badgeColor = "#66a1ff";
    badgeIcon = faShield;
  } else if (karma >= 250) {
    badgeColor = "#07c556";
    badgeIcon = faShield;
  } else if (karma >= 100) {
    badgeColor = "#ff6670";
    badgeIcon = faShield;
  } else if (karma >= 50) {
    badgeColor = "#ff9666";
    badgeIcon = faShield;
  }

  if (badgeColor && badgeIcon)
    return (
      <Tooltip
        placement="bottom"
        title={noTooltip ? "" : karma + " Karma Points"}
      >
        <span>
          {noOnClick ? (
            <FontAwesomeIcon icon={badgeIcon} color={badgeColor} />
          ) : (
            <Link
              aria-label={karma + " Karma Points"}
              to="/site-info"
              onClick={(event) => {
                event.stopPropagation();
                if (onClick) {
                  event.preventDefault();
                  onClick();
                }
              }}
            >
              <FontAwesomeIcon icon={badgeIcon} color={badgeColor} />
            </Link>
          )}
        </span>
      </Tooltip>
    );
  else return <div></div>;
};

export default KarmaBadge;
