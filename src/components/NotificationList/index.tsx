import React from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import Container from "../containers/Container";

dayjs.extend(relativeTime);

function NotificationList({
  notifications,
}: {
  notifications: {
    link?: string;
    message?: string;
    server_timestamp?: number;
  }[];
}) {
  return (
    <Container className="flex-col w-full">
      {notifications.map((notification, index) => {
        return (
          <Link
            className="flex-col border-b border-line [&.active]:border-accent text-secondary fill-secondary p-4"
            key={index}
            to={notification.link}
          >
            <h6>{notification.message}</h6>
            <p className="text-secondary fill-secondary !text-inherit">
              {dayjs(notification.server_timestamp).fromNow()}
            </p>
          </Link>
        );
      })}
      {((notifications && notifications.length === 0) || !notifications) && (
        <Container className="items-center justify-center">
          <h6 className="font-normal p-4">There are no notifications to show!</h6>
        </Container>
      )}
    </Container>
  );
}

export default NotificationList;
