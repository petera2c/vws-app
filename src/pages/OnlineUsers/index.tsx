import React, { useContext, useEffect, useState } from "react";
import { Button } from "antd";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import UserComp from "../../components/User";

import { OnlineUsersContext } from "../../context";
import {
  getTotalOnlineUsers,
  getUserAvatars,
  getUsersBasicInfo,
  useIsMounted,
} from "../../util";
import type { UserBasicInfo } from "../../types";
import { getOnlineUsers } from "./util";

const FETCH_USER_INIT_COUNT = 6;

function OnlineUsers() {
  const isMounted = useIsMounted();

  const [canLoadMoreUsers, setCanLoadMoreUsers] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState<
    { lastOnline?: number; userID?: string }[]
  >([]);
  const [profilesLoaded, setProfilesLoaded] = useState(false);
  const [userInfos, setUserInfos] = useState<Record<string, UserBasicInfo>>({});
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

  useEffect(() => {
    const userIDs = onlineUsers
      .map((onlineUser) => onlineUser.userID)
      .filter((userID): userID is string => typeof userID === "string");
    if (userIDs.length === 0) {
      setProfilesLoaded(true);
      return;
    }

    setProfilesLoaded(false);
    getUsersBasicInfo(userIDs).then((infos) => {
      if (!isMounted()) return;
      const nextInfos: Record<string, UserBasicInfo> = {};
      for (const info of infos) {
        if (info.id) nextInfos[info.id] = info;
      }
      setUserInfos(nextInfos);
      setProfilesLoaded(true);
    });
  }, [isMounted, onlineUsers]);

  return (
    <Page className="flex-col items-center bg-page gap-4 p-4">
      {!isLoading && profilesLoaded && (
        <Container className="justify-center flex shrink-0 flex-wrap gap-4">
          {onlineUsers.map(({ lastOnline, userID }, index) => {
            return (
              <UserComp
                isUserOnline
                key={index}
                lastOnline={lastOnline}
                showMessageUser
                userBasicInfo={userID ? userInfos[userID] || { id: userID } : undefined}
                userID={userID}
              />
            );
          })}
        </Container>
      )}
      {(isLoading || (!profilesLoaded && onlineUsers.length > 0)) && (
        <LoadingHeart />
      )}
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
