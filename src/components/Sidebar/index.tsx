import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import loadable from "@loadable/component";
import { Space } from "antd";

import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faInfo } from "@fortawesome/free-solid-svg-icons";
import { faHandsPraying } from "@fortawesome/free-solid-svg-icons";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { faUserGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";

import { OnlineUsersContext } from "../../context";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type { UserBasicInfo } from "../../types";
import { videoWaitingListener } from "../../pages/ChatWithStrangers/util";
import {
  getTotalOnlineUsers,
  getUserAvatars,
  isPageActive,
  useIsMounted,
} from "../../util";

const MakeAvatar = loadable(() => import("../views/MakeAvatar"));

const sidebarLinkClassName =
  "flex w-full min-w-0 box-border items-center gap-3 cursor-pointer !font-normal !text-primary hover:!bg-surface-muted [&.active]:bg-accent-soft [&.active]:!text-accent rounded-md px-3 py-2";

function Sidebar() {
  const isMounted = useIsMounted();
  const { pathname } = useLocation();

  const {
    firstOnlineUsers,
    totalOnlineUsers,
    setFirstOnlineUsers,
    setTotalOnlineUsers,
  } = useContext(OnlineUsersContext);

  const [waitingCount, setWaitingCount] = useState(0);

  useEffect(() => {
    const unsubscribeWaiting = videoWaitingListener((count) => {
      if (isMounted()) setWaitingCount(count);
    });

    getTotalOnlineUsers((totalOnlineUsers) => {
      if (isMounted()) {
        setTotalOnlineUsers(totalOnlineUsers);
        getUserAvatars(isMounted, setFirstOnlineUsers);
      }
    });
    return () => {
      unsubscribeWaiting();
    };
  }, [isMounted, setFirstOnlineUsers, setTotalOnlineUsers]);

  return (
    <Space
      className="relative min-w-[280px] w-[20vw] max-w-[320px] box-border flex-col overflow-x-hidden overflow-y-auto bg-surface py-3 px-2"
      direction="vertical"
      size={2}
    >
      <SideBarLink
        icon={faUserGroup}
        link="/people-online"
        pathname={pathname}
        firstOnlineUsers={firstOnlineUsers}
        text={
          (totalOnlineUsers ? totalOnlineUsers : "0") +
          (totalOnlineUsers === 1 ? " Person" : " People") +
          " Online"
        }
        totalOnlineUsers={totalOnlineUsers}
      />
      <SideBarLink
        icon={faComments}
        link="/chat-with-strangers"
        pathname={pathname}
        text={
          "Talk on Video" + (waitingCount > 0 ? ` (${waitingCount})` : "")
        }
      />
      <SideBarLink
        icon={faQuoteLeft}
        link="/quote-contest"
        pathname={pathname}
        text="Feel Good Quote Contest"
      />
      <SideBarLink
        icon={faStar}
        link="/rewards"
        pathname={pathname}
        text="Rewards"
      />
      <SideBarLink
        icon={faFaceSmile}
        link="/feel-good-quotes-month"
        pathname={pathname}
        text="Feel Good Quotes"
      />
      <SideBarLink
        icon={faHandsPraying}
        link="/rules"
        pathname={pathname}
        text="Rules"
      />
      <SideBarLink
        icon={faInfo}
        link="/site-info"
        pathname={pathname}
        text="About"
      />
    </Space>
  );
}

type SideBarLinkProps = {
  firstOnlineUsers?: UserBasicInfo[];
  icon: IconDefinition;
  link?: string;
  onClick?: () => void;
  pathname: string;
  text: string;
  totalOnlineUsers?: number;
};

function SideBarLink({
  icon,
  link,
  onClick,
  pathname,
  firstOnlineUsers,
  text,
  totalOnlineUsers,
}: SideBarLinkProps) {
  const hasOnlineAvatars = Boolean(firstOnlineUsers?.length);
  const extraOnlineUsers =
    totalOnlineUsers && firstOnlineUsers
      ? totalOnlineUsers - firstOnlineUsers.length
      : 0;

  if (link)
    return (
      <Link
        className={sidebarLinkClassName + isPageActive(link, pathname)}
        to={link}
      >
        <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={icon} />
        <p className="!text-inherit !text-[15px] font-normal flex-1 min-w-0">{text}</p>
        {hasOnlineAvatars && firstOnlineUsers && (
          <Container className="items-center">
            {firstOnlineUsers.map((userBasicInfo, index) => (
              <Container
                className="flex shrink-0 items-center justify-center rounded-full"
                key={userBasicInfo.id}
                style={{
                  transform: `translateX(-${index * 28}px)`,
                }}
              >
                <MakeAvatar
                  displayName={userBasicInfo.displayName}
                  userBasicInfo={userBasicInfo}
                  size="small"
                />
              </Container>
            ))}
            {extraOnlineUsers > 0 && (
              <p
                className="!text-[12px] font-normal text-muted"
                style={{
                  transform: `translateX(-${firstOnlineUsers.length * 28}px)`,
                }}
              >
                +{extraOnlineUsers}
              </p>
            )}
          </Container>
        )}
      </Link>
    );

  if (onClick)
    return (
      <Container className={sidebarLinkClassName} onClick={onClick}>
        <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={icon} />
        <p className="!text-inherit !text-[15px] font-normal flex-1 min-w-0">{text}</p>
      </Container>
    );
}

export default Sidebar;
