import { equalTo, get, orderByChild, query, ref } from "firebase/database";
import { isRecentlyOnline } from "../../util";
import { db2 } from "../../config/db_init";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, OnlineUser } from "../../types";

export const getOnlineUsers = (
  isMounted: IsMounted,
  setCanLoadMoreUsers: Dispatch<SetStateAction<boolean>>,
  setOnlineUsers: Dispatch<SetStateAction<OnlineUser[]>>,
  fetchUsersCount: number
) => {
  if (fetchUsersCount > 0)
    get(
      query(ref(db2, "status"), orderByChild("state"), equalTo("online"))
    ).then((snapshot) => {
      let usersArray: OnlineUser[] = [];

      snapshot.forEach((data) => {
        if (isRecentlyOnline(data.val())) {
          usersArray.push({
            lastOnline: data.val().index,
            userID: data.key,
          });
        }
      });

      usersArray.sort((a, b) => (b.lastOnline || 0) - (a.lastOnline || 0));

      if (isMounted()) {
        if (usersArray.length <= fetchUsersCount) setCanLoadMoreUsers(false);
        setOnlineUsers(usersArray.slice(0, fetchUsersCount));
      }
    });
};
