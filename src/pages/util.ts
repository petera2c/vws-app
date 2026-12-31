import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from "../db/firestore";
import {
  onDisconnect,
  onValue,
  ref,
  serverTimestamp,
  set,
} from "../db/database";
import { db, db2 } from "../config/db_init";
import dayjs from "dayjs";
import type { Dispatch, SetStateAction } from "react";
import type { IsMountedRef, Reward } from "../types";

export const getIsUsersBirthday = async (
  isMounted: IsMountedRef,
  setIsUsersBirthday: Dispatch<SetStateAction<boolean>>,
  userID: string
) => {
  const userInfoDoc = await getDoc(doc(db, "users_info", userID));

  if (
    userInfoDoc.data() &&
    userInfoDoc.data().birth_date &&
    dayjs(userInfoDoc.data().birth_date).format("MMDD") ===
      dayjs().format("MMDD") &&
    (!userInfoDoc.data().last_birthday ||
      dayjs().diff(dayjs(userInfoDoc.data().last_birthday), "day") >=
        365)
  ) {
    if (isMounted.current) setIsUsersBirthday(true);
    await updateDoc(doc(db, "users_info", userInfoDoc.id), {
      last_birthday: Timestamp.now().toMillis(),
    });
  }
};

export const getIsUserSubscribed = async (
  isMounted: IsMountedRef,
  setUserSubscription: Dispatch<SetStateAction<boolean | undefined>>,
  userID: string
) => {
  const userSubscriptionDoc = await getDoc(
    doc(db, "user_subscription", userID)
  );

  if (userSubscriptionDoc.data() && isMounted.current)
    setUserSubscription(Boolean(userSubscriptionDoc.data()));
};

export const newRewardListener = (
  isMounted: IsMountedRef,
  setNewReward: Dispatch<SetStateAction<false | Reward | undefined>>,
  userID: string,
  first = true
) => {
  let lastRewardId: string | undefined;
  const unsubscribe = onSnapshot(
    query(
      collection(db, "rewards"),
      where("userID", "==", userID),
      orderBy("server_timestamp", "desc"),
      limit(1)
    ),
    (querySnapshot) => {
      const latest = querySnapshot.docs?.[0];
      const latestId = latest?.id;
      if (first) {
        first = false;
        lastRewardId = latestId;
        return;
      }
      if (!latest || !latestId || latestId === lastRewardId || !isMounted.current)
        return;
      lastRewardId = latestId;
      setNewReward(() => {
        return {
          id: latest.id,
          ...latest.data(),
        };
      });
    }
  );

  return unsubscribe;
};

export const setUserOnlineStatus = async (
  status: string,
  uid?: string
) => {
  if (status === "online")
    await set(ref(db2, "status/" + uid), {
      index: serverTimestamp(),
      state: status,
    });
  else
    await set(ref(db2, "status/" + uid), {
      last_online: serverTimestamp(),
      state: status,
    });

  return;
};

export const setIsUserOnlineToDatabase = (uid?: string) => {
  if (!uid) return;

  const connectedRef = ref(db2, ".info/connected");
  const userStatusDatabaseRef = ref(db2, "status/" + uid);

  onValue(connectedRef, (snap) => {
    if (snap.val() === true) {
      set(userStatusDatabaseRef, {
        index: dayjs().valueOf(),
        state: "online",
      });
      onDisconnect(userStatusDatabaseRef).set({
        last_online: serverTimestamp(),
        state: "offline",
      });
    }
  });
};
