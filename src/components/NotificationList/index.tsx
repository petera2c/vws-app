import React from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import Container from "../containers/Container";
import EmptyState from "../EmptyState";
import LoadingHeart from "../views/loaders/Heart";
import { profileHref, readSearchParam } from "../../util";

dayjs.extend(relativeTime);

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

function NotificationList({
  notifications,
}: {
  notifications?: {
    link?: string;
    message?: string;
    server_timestamp?: number;
  }[];
}) {
  return (
    <Container className="flex-col flex-1 w-full">
      {!notifications && <LoadingHeart />}
      {notifications && notifications.map((notification, index) => {
        return (
          <Link
            className="flex-col border-b border-line [&.active]:border-accent text-secondary fill-secondary p-4"
            key={index}
            to={notificationHref(notification.link, notification.message)}
          >
            <p>{notification.message}</p>
            <p className="text-secondary fill-secondary !text-inherit">
              {dayjs(notification.server_timestamp).fromNow()}
            </p>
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
