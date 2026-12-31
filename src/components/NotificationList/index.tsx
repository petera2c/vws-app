import React from "react";
import { Link } from "react-router-dom";

import { faBell } from "@fortawesome/free-solid-svg-icons";
import { faComment } from "@fortawesome/free-solid-svg-icons";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { faPen } from "@fortawesome/free-solid-svg-icons";
import { faQuestion } from "@fortawesome/free-solid-svg-icons";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { faTag } from "@fortawesome/free-solid-svg-icons";
import { faUserPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import EmptyState from "../EmptyState";
import LoadingHeart from "../views/loaders/Heart";
import RelativeTime from "../views/RelativeTime";
import type { Notification } from "../../types";
import { profileHref, readSearchParam } from "../../util";

const notificationHref = (link?: string, message?: string) => {
  if (
    message !== "Someone asked you a question!" &&
    message !== "Someone answered your question!"
  )
    return link;
  if (!link) return link;
  const queryStart = link.indexOf("?");
  let query = "";
  if (queryStart >= 0) query = link.slice(queryStart);
  const userID = readSearchParam(query, "id");
  if (!userID) return link;
  return profileHref(userID) + "&section=questions";
};

const notificationIcon = (message?: string) => {
  if (!message) return faBell;
  if (message.includes("tagged")) return faTag;
  if (message.includes("question")) return faQuestion;
  if (message.includes("signed up")) return faUserPlus;
  if (message.includes("quote contest")) return faQuoteLeft;
  if (
    message.includes("supported") ||
    message.includes("supports") ||
    message.includes("Karma")
  )
    return faHeart;
  if (message.includes("comment")) return faComment;
  if (message.includes("vent is live") || message.includes("created"))
    return faPen;
  return faBell;
};

const notificationRowClassName = (hasSeen?: boolean) => {
  if (hasSeen)
    return "flex items-start gap-3 border-b border-line p-4 !text-primary hover:bg-surface-muted";
  return "flex items-start gap-3 border-b border-line p-4 !text-primary bg-accent-soft hover:bg-surface-muted";
};

function NotificationList({
  notifications,
}: {
  notifications?: Notification[];
}) {
  return (
    <Container className="flex-col flex-1 w-full">
      {!notifications && <LoadingHeart />}
      {notifications && notifications.map((notification, index) => {
        return (
          <Link
            className={notificationRowClassName(notification.hasSeen)}
            key={index}
            to={notificationHref(notification.link, notification.message)}
          >
            <Container className="items-center justify-center shrink-0 size-8 rounded-full bg-surface-muted">
              <FontAwesomeIcon
                className="text-accent"
                icon={notificationIcon(notification.message)}
              />
            </Container>
            <Container className="flex-col flex-1 min-w-0 gap-1">
              <p>{notification.message}</p>
              <RelativeTime timestamp={notification.server_timestamp} />
            </Container>
            {!notification.hasSeen && (
              <Container className="shrink-0 size-2 mt-2 rounded-full bg-accent" />
            )}
          </Link>
        );
      })}
      {notifications && notifications.length === 0 && (
        <EmptyState>There are no notifications to show!</EmptyState>
      )}
    </Container>
  );
}

export default NotificationList;
