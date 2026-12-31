import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Space } from "antd";

import { faClock } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faHouse } from "@fortawesome/free-solid-svg-icons";
import { faInfo } from "@fortawesome/free-solid-svg-icons";
import { faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { faHandsPraying } from "@fortawesome/free-solid-svg-icons";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { faShield } from "@fortawesome/free-solid-svg-icons";
import { faUserGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import MakeAvatar from "../views/MakeAvatar";

import { OnlineUsersContext, UserContext } from "../../context";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type { UserBasicInfo } from "../../types";
import { videoWaitingListener } from "../../pages/ChatWithStrangers/util";
import {
  getTotalOnlineUsers,
  getUserAvatars,
  isPageActive,
  useIsMounted,
} from "../../util";
import {
  getUnreadConversations,
  resetUnreadConversationCount,
} from "../Header/util";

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

  const { user, userBasicInfo } = useContext(UserContext);
  const [waitingCount, setWaitingCount] = useState(0);
  const [unreadConversationsCount, setUnreadConversationsCount] = useState<number>();

  useEffect(() => {
    const unsubscribeWaiting = videoWaitingListener((count) => {
      if (isMounted()) setWaitingCount(count);
    });

    const unsubscribeTotalOnlineUsers = getTotalOnlineUsers((totalOnlineUsers) => {
      if (isMounted()) setTotalOnlineUsers(totalOnlineUsers);
    });
    const unsubscribeUserAvatars = getUserAvatars(isMounted, setFirstOnlineUsers);
    return () => {
      unsubscribeWaiting();
      unsubscribeTotalOnlineUsers();
      unsubscribeUserAvatars();
    };
  }, [isMounted, setFirstOnlineUsers, setTotalOnlineUsers]);

  useEffect(() => {
    if (!user) return;

    if (pathname === "/chat")
      resetUnreadConversationCount(
        isMounted,
        setUnreadConversationsCount,
        user.uid
      );

    const unsubscribe = getUnreadConversations(
      isMounted,
      pathname.substring(0, 7) === "/search",
      pathname,
      setUnreadConversationsCount,
      user.uid
    );

    return () => {
      unsubscribe();
    };
  }, [isMounted, pathname, user]);

  return (
    <nav className="flex h-full min-h-0">
    <Space
      className="relative h-full min-w-[280px] w-[280px] max-w-[320px] box-border flex-col overflow-x-hidden overflow-y-auto bg-surface py-3 px-2"
      orientation="vertical"
      size={2}
    >
      <SideBarLink
        icon={faHouse}
        link="/"
        pathname={pathname.substring(0, 8) === "/my-feed" ? "/" : pathname}
        text="Home"
      />
      <SideBarLink
        icon={faComments}
        link="/chat"
        pathname={pathname}
        text="Inbox"
        unreadConversationsCount={unreadConversationsCount}
      />
      <SideBarLink
        icon={faClock}
        link="/recent"
        pathname={pathname}
        text="Recent"
      />
      <Container className="w-full flex-col pt-2">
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
        />
        <SideBarLink
          icon={faComments}
          link="/chat-with-strangers"
          pathname={pathname}
          text={
            "Talk on Video" + (waitingCount > 0 ? ` (${waitingCount})` : "")
          }
        />
      </Container>
      <Container className="w-full flex-col pt-2">
        <SideBarLink
          icon={faQuoteLeft}
          link="/quote-contest"
          pathname={pathname}
          text="Quote Contest"
        />
        <SideBarLink
          icon={faFaceSmile}
          link="/feel-good-quotes-month"
          pathname={pathname}
          text="Feel Good Quotes"
        />
        <SideBarLink
          icon={faStar}
          link="/rewards"
          pathname={pathname}
          text="Rewards"
        />
      </Container>
      <Container className="w-full flex-col pt-2">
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
        <SideBarLink
          icon={faBookOpen}
          link="/venting-websites"
          pathname={pathname}
          text="Venting websites"
        />
        {userBasicInfo.is_admin && (
          <SideBarLink
            icon={faShield}
            link="/admin"
            pathname={pathname}
            text="Review"
          />
        )}
      </Container>
    </Space>
    </nav>
  );
}

type SideBarLinkProps = {
  firstOnlineUsers?: UserBasicInfo[];
  icon: IconDefinition;
  link?: string;
  onClick?: () => void;
  pathname: string;
  text: string;
  unreadConversationsCount?: number;
};

function SideBarLink({
  icon,
  link,
  onClick,
  pathname,
  firstOnlineUsers,
  text,
  unreadConversationsCount,
}: SideBarLinkProps) {
  const hasOnlineAvatars = Boolean(firstOnlineUsers?.length);

  if (link)
    return (
      <Link
        className={sidebarLinkClassName + isPageActive(link, pathname)}
        to={link}
      >
        <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={icon} />
        <span className="!text-inherit !text-[15px] font-normal flex-1 min-w-0 truncate">{text}</span>
        {Boolean(unreadConversationsCount) && (
          <p className="text-xs bg-danger text-on-accent fill-on-accent min-w-5 h-5 px-1 rounded-full items-center justify-center flex">
            {unreadConversationsCount}
          </p>
        )}
        {hasOnlineAvatars && (
          <Container className="items-center justify-end">
            {firstOnlineUsers.map((userBasicInfo, index) => (
              <Container
                className="flex shrink-0 items-center justify-center rounded-full"
                key={userBasicInfo.id}
                style={{
                  marginLeft: index === 0 ? 0 : -8,
                }}
              >
                <MakeAvatar
                  displayName={userBasicInfo.displayName}
                  userBasicInfo={userBasicInfo}
                  size="small"
                />
              </Container>
            ))}
          </Container>
        )}
      </Link>
    );

  if (onClick)
    return (
      <button className={sidebarLinkClassName} onClick={onClick} type="button">
        <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={icon} />
        <span className="!text-inherit !text-[15px] font-normal flex-1 min-w-0">{text}</span>
      </button>
    );
}

export default Sidebar;
