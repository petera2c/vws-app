import { equalTo, get, orderByChild, query, ref } from "../../db/database";
import { isRecentlyOnline } from "../../util";
import { db2 } from "../../config/db_init";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, OnlineUser } from "../../types";

export const getOnlineUsers = (
  isMounted: IsMounted,
  setCanLoadMoreUsers: Dispatch<SetStateAction<boolean>>,
  setOnlineUsers: Dispatch<SetStateAction<OnlineUser[]>>,
  fetchUsersCount: number,
  setIsLoading: Dispatch<SetStateAction<boolean>>
) => {
  if (fetchUsersCount > 0)
    get(
      query(ref(db2, "status"), orderByChild("state"), equalTo("online"))
    ).then((snapshot) => {
      let usersArray: OnlineUser[] = [];

      snapshot.forEach((data) => {
        const value = data.val();
        if (isRecentlyOnline(value) && value && typeof value === "object" && "index" in value && typeof value.index === "number") {
          usersArray.push({
            lastOnline: value.index,
            userID: data.key || undefined,
          });
        }
      });

      usersArray.sort((a, b) => (b.lastOnline || 0) - (a.lastOnline || 0));

      if (isMounted()) {
        if (usersArray.length <= fetchUsersCount) setCanLoadMoreUsers(false);
        else setCanLoadMoreUsers(true);
        setOnlineUsers(usersArray.slice(0, fetchUsersCount));
        setIsLoading(false);
      }
    });
};
