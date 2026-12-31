import React, { useContext, useEffect, useState } from "react";
import { Button } from "antd";

import Container from "../../../components/containers/Container";
import NotificationList from "../../../components/NotificationList";
import Page from "../../../components/containers/Page";

import { UserContext } from "../../../context";

import {
  getNotifications,
  newNotificationsListener,
} from "../../../components/Header/util";
import { getIsMobileOrTablet, useIsMounted } from "../../../util";

function NotificationsPage() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const [canShowLoadMore, setCanShowLoadMore] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [notifications, setNotifications] = useState<
    {
      link?: string;
      message?: string;
      server_timestamp?: number;
    }[]
  >();

  useEffect(() => {
    if (isMounted()) setIsMobileOrTablet(getIsMobileOrTablet());

    let newNotificationsListenerUnsubscribe;

    if (!user?.uid) return;

    getNotifications(
      isMounted,
      [],
      setCanShowLoadMore,
      undefined,
      setNotifications,
      user
    );
    newNotificationsListenerUnsubscribe = newNotificationsListener(
      isMounted,
      undefined,
      setNotifications,
      user
    );

    return () => {
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
    };
  }, [isMounted, user]);

  return (
    <Page
      className="justify-start items-center bg-page p-4"
      description=""
      keywords=""
      title="Notifications"
    >
      <Container
        className={
          "flex-col flex-1 overflow-visible gap-4 " +
          (isMobileOrTablet ? "" : "relative min-w-[280px] w-full max-w-[1000px]")
        }
      >
        <Container className="items-center justify-center bg-surface overflow-hidden rounded-lg p-4 min-[940px]:p-8">
          <h1 className="font-semibold text-center">Notifications</h1>
        </Container>
        <Container className="flex-1 bg-surface overflow-hidden rounded-lg">
          <NotificationList notifications={notifications} />
        </Container>
        {canShowLoadMore && notifications && notifications.length > 0 && (
          <Button
            onClick={() =>
              getNotifications(
                isMounted,
                notifications,
                setCanShowLoadMore,
                undefined,
                setNotifications,
                user
              )
            }
            size="large"
            type="primary"
          >
            Load More
          </Button>
        )}
      </Container>
    </Page>
  );
}

export default NotificationsPage;
