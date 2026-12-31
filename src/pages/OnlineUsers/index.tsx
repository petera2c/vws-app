import React, { useContext, useEffect, useState } from "react";
import { Button } from "antd";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import UserComp from "../../components/User";

import { OnlineUsersContext } from "../../context";
import { getTotalOnlineUsers, getUserAvatars, useIsMounted } from "../../util";
import { getOnlineUsers } from "./util";

const FETCH_USER_INIT_COUNT = 6;

function OnlineUsers() {
  const isMounted = useIsMounted();

  const [canLoadMoreUsers, setCanLoadMoreUsers] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState<
    { lastOnline?: number; userID?: string }[]
  >([]);
  const [userLoadCount, setUserLoadCount] = useState(FETCH_USER_INIT_COUNT);

  const { setFirstOnlineUsers, setTotalOnlineUsers } = useContext(
    OnlineUsersContext
  );

  useEffect(() => {
    const unsubscribeTotalOnlineUsers = getTotalOnlineUsers((totalOnlineUsers) => {
      if (isMounted()) setTotalOnlineUsers(totalOnlineUsers);
    });
    const unsubscribeOnlineUsers = getOnlineUsers(
      isMounted,
      setCanLoadMoreUsers,
      setOnlineUsers,
      userLoadCount,
      setIsLoading
    );
    const unsubscribeUserAvatars = getUserAvatars(isMounted, setFirstOnlineUsers);

    return () => {
      unsubscribeTotalOnlineUsers();
      unsubscribeOnlineUsers();
      unsubscribeUserAvatars();
    };
  }, [
    isMounted,
    setFirstOnlineUsers,
    setOnlineUsers,
    setTotalOnlineUsers,
    userLoadCount,
  ]);

  return (
    <Page className="flex-col items-center bg-page gap-4 p-4">
      {!isLoading && (
        <Container className="justify-center flex shrink-0 flex-wrap gap-4">
          {onlineUsers.map(({ lastOnline, userID }, index) => {
            return (
              <UserComp
                isUserOnline
                key={index}
                lastOnline={lastOnline}
                showMessageUser
                userID={userID}
              />
            );
          })}
        </Container>
      )}
      {isLoading && <LoadingHeart />}
      {!isLoading && onlineUsers.length === 0 && !canLoadMoreUsers && (
        <EmptyState>No one is online right now.</EmptyState>
      )}
      {canLoadMoreUsers && onlineUsers.length > 0 && (
        <Button
          onClick={() =>
            setUserLoadCount(
              (userLoadCount) => userLoadCount + FETCH_USER_INIT_COUNT
            )
          }
          size="large"
          type="primary"
        >
          Load More People
        </Button>
      )}
    </Page>
  );
}

export default OnlineUsers;
