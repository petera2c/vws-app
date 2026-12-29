import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tooltip } from "antd";

import { faRocket } from "@fortawesome/free-solid-svg-icons";
import { faMedal } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../containers/Container";
import type { UserBasicInfo } from "../../../types";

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
  const navigate = useNavigate();

  const [karma, setKarma] = useState(0);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    import("../../../util").then((functions) => {
      if (typeof userBasicInfo === "object")
        setKarma(functions.calculateKarma(userBasicInfo));
    });
    setIsAdmin(
      typeof userBasicInfo === "object"
        ? Boolean(userBasicInfo.is_admin)
        : false
    );
  }, [userBasicInfo]);

  if (isAdmin)
    return (
      <Tooltip
        placement="bottom"
        title={noTooltip ? "" : karma + " Karma Points"}
      >
        <span>
          <Container
            className="cursor-pointer"
            onClick={(e: React.MouseEvent<HTMLDivElement>) => {
              if (noOnClick) return;
              e.stopPropagation();
              e.preventDefault();

              if (onClick) onClick();
              else {
                navigate("/site-info");
              }
            }}
          >
            <h5 className="bg-accent text-on-accent fill-on-accent font-normal px-2 py-1 rounded-lg">Moderator</h5>
          </Container>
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
    badgeIcon = faMedal;
  } else if (karma >= 250) {
    badgeColor = "#07c556";
    badgeIcon = faMedal;
  } else if (karma >= 100) {
    badgeColor = "#ff6670";
    badgeIcon = faMedal;
  } else if (karma >= 50) {
    badgeColor = "#ff9666";
    badgeIcon = faMedal;
  }

  if (badgeColor && badgeIcon)
    return (
      <Tooltip
        placement="bottom"
        title={noTooltip ? "" : karma + " Karma Points"}
      >
        <span>
          <Container
            className="cursor-pointer"
            onClick={(e: React.MouseEvent<HTMLDivElement>) => {
              if (noOnClick) return;
              e.stopPropagation();
              e.preventDefault();

              if (typeof onClick === "function") onClick();
              else {
                navigate("/site-info");
              }
            }}
          >
            <FontAwesomeIcon icon={badgeIcon} color={badgeColor} size="2x" />
          </Container>
        </span>
      </Tooltip>
    );
  else return <div></div>;
};

export default KarmaBadge;
