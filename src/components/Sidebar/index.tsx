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
import {
  chatQueueEmptyListener,
  getTotalOnlineUsers,
  getUserAvatars,
  isPageActive,
  useIsMounted,
} from "../../util";

const MakeAvatar = loadable(() => import("../views/MakeAvatar"));

function Sidebar() {
  const isMounted = useIsMounted();
  const { pathname } = useLocation();

  const {
    firstOnlineUsers,
    totalOnlineUsers,
    setFirstOnlineUsers,
    setTotalOnlineUsers,
  } = useContext(OnlineUsersContext);

  const [queueLength, setQueueLength] = useState(-1);

  useEffect(() => {
    let chatQueueListenerUnsubscribe: (() => void) | undefined;

    chatQueueListenerUnsubscribe = chatQueueEmptyListener(
      isMounted,
      setQueueLength
    );

    getTotalOnlineUsers((totalOnlineUsers) => {
      if (isMounted()) {
        setTotalOnlineUsers(totalOnlineUsers);
        getUserAvatars(isMounted, setFirstOnlineUsers);
      }
    });
    return () => {
      if (chatQueueListenerUnsubscribe) chatQueueListenerUnsubscribe();
    };
  }, [isMounted, setFirstOnlineUsers, setTotalOnlineUsers]);

  return (
    <Space
      className="relative min-w-[320px] w-[20vw] max-w-[500px] flex-col overflow-auto bg-surface border-t border-line [&.active]:border-accent p-4"
      direction="vertical"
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
          "Chat With Strangers" +
          (queueLength === -1 ? "" : ` (${queueLength})`)
        }
      />
      <SideBarLink
        icon={faQuoteLeft}
        link="/quote-contest"
        pathname={pathname}
        text="Monthly Quote Contest"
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
        text="VWS Info"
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
  let gridClass = "grid grid-cols-[48px_5fr]";
  if (hasOnlineAvatars) gridClass = "grid grid-cols-[48px_1fr_112px]";

  if (link)
    return (
      <Link
        className={
          "items-center cursor-pointer text-secondary hover:bg-accent-soft [&.active]:bg-accent-soft [&.active]:text-accent rounded-lg py-2 " +
          gridClass +
          isPageActive(link, pathname)
        }
        to={link}
      >
        <Container className="w-full items-center justify-center">
          <FontAwesomeIcon icon={icon} style={{ fontSize: "1.25rem" }} />
        </Container>
        <h5 className="!text-inherit">{text}</h5>
        {hasOnlineAvatars && firstOnlineUsers && (
          <Container className="flex-1 items-end">
            {firstOnlineUsers.map((userBasicInfo, index) => (
              <Container
                className="flex shrink-0 items-center justify-center rounded-full !min-w-12 !size-12 items-end"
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
            {totalOnlineUsers - firstOnlineUsers.length > 0 && (
              <Container
                className="flex shrink-0 items-center justify-center rounded-full !min-w-[42px] !size-[42px] !text-accent !fill-accent bg-page"
                style={{
                  transform: `translateX(-${firstOnlineUsers.length * 28}px)`,
                }}
              >
                +{totalOnlineUsers - firstOnlineUsers.length}
              </Container>
            )}
          </Container>
        )}
      </Link>
    );

  if (onClick)
    return (
      <Container
        className="w-full items-center grid grid-cols-[48px_5fr] cursor-pointer text-secondary hover:bg-accent-soft [&.active]:bg-accent-soft [&.active]:text-accent rounded-lg py-2"
        onClick={onClick}
      >
        <Container className="flex w-full items-center justify-center">
          <FontAwesomeIcon icon={icon} style={{ fontSize: "1.25rem" }} />
        </Container>
        <h5 className="!text-inherit">{text}</h5>
      </Container>
    );
}

export default Sidebar;
