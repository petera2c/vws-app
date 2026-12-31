import React from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import Container from "../containers/Container";
import EmptyState from "../EmptyState";
import LoadingHeart from "../views/loaders/Heart";

dayjs.extend(relativeTime);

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
            to={notification.link}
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
