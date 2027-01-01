import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import { getEndAtValueTimestamp, soundNotify } from "../../util";
import type { User } from "../../auth";
import type { NavigateFunction } from "react-router-dom";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, Notification, UserBasicInfo } from "../../types";

export const conversationsListener = (
  navigate: NavigateFunction,
  userID: string
) => {
  const unsubscribe = onSnapshot(
    query(
      collection(db, "conversations"),
      where("members", "array-contains", userID),
      orderBy("last_updated", "desc"),
      limit(1)
    ),
    () => undefined
  );

  return unsubscribe;
};

export const getNotifications = async (
  isMounted: IsMounted,
  notifications: Notification[] | undefined,
  setCanShowLoadMore: Dispatch<SetStateAction<boolean>> | undefined,
  setNotificationCounter: Dispatch<SetStateAction<number>> | undefined,
  setNotifications: Dispatch<SetStateAction<Notification[] | undefined>>,
  user: User
) => {
  let startAt = getEndAtValueTimestamp(notifications);

  const snapshot = await getDocs(
    query(
      collection(db, "notifications"),
      where("userID", "==", user.uid),
      orderBy("server_timestamp", "desc"),
      startAfter(startAt),
      limit(10)
    )
  );
  if (!isMounted()) return;

  let newNotifications: Notification[] = [];

  let notificationCounter = 0;
  for (let index in snapshot.docs) {
    if (!snapshot.docs[index].data().hasSeen) notificationCounter++;

    newNotifications.push({
      id: snapshot.docs[index].id,
      ...snapshot.docs[index].data(),
      doc: snapshot.docs[index],
    });
  }
  if (setNotificationCounter) setNotificationCounter(notificationCounter);

  if (setCanShowLoadMore) setCanShowLoadMore(newNotifications.length >= 10);

  setNotifications((oldNotifications) => {
    if (
      oldNotifications &&
      oldNotifications.length > 0 &&
      notifications &&
      notifications.length > 0
    )
      return [...oldNotifications, ...newNotifications];
    else return newNotifications;
  });
};

export const newNotificationsListener = (
  isMounted: IsMounted,
  setNotificationCounter: Dispatch<SetStateAction<number>> | undefined,
  setNotifications: Dispatch<SetStateAction<Notification[] | undefined>>,
  user: User,
  first = true
) => {
  let latestNotificationID: string | undefined;
  const unsubscribe = onSnapshot(
    query(
      collection(db, "notifications"),
      where("userID", "==", user.uid),
      orderBy("server_timestamp", "desc"),
      limit(1)
    ),
    (snapshot) => {
      const latestNotification = snapshot.docs?.[0];
      if (first) {
        first = false;
        latestNotificationID = latestNotification?.id;
        return;
      }
      if (!latestNotification || latestNotification.id === latestNotificationID)
        return;

      latestNotificationID = latestNotification.id;
      if (!latestNotification.data()?.hasSeen && isMounted()) {
        if (setNotificationCounter)
          setNotificationCounter((oldAmount) => {
            oldAmount++;
            return oldAmount;
          });

        setNotifications((oldNotifications) => [
          {
            id: latestNotification.id,
            ...latestNotification.data(),
            doc: latestNotification,
          },
          ...(oldNotifications || []),
        ]);

        soundNotify();
      }
    }
  );
  return unsubscribe;
};

export const getUnreadConversations = (
  isMounted: IsMounted,
  isOnSearchPage: boolean,
  pathname: string,
  setUnreadConversations: Dispatch<SetStateAction<number>>,
  userID: string,
  first = true
) => {
  const unsubscribe = onSnapshot(
    doc(db, "unread_conversations_count", userID),
    (doc) => {
      if (doc.data() && doc.data().count) {
        if (!first && !isOnSearchPage) soundNotify();
        if (pathname === "/chat" && doc.data().count > 0) {
          return resetUnreadConversationCount(
            isMounted,
            setUnreadConversations,
            userID
          );
        }

        if (isMounted()) setUnreadConversations(doc.data().count);
      } else {
        if (isMounted()) setUnreadConversations(0);
      }
      first = false;
    }
  );

  return unsubscribe;
};

export const howCompleteIsUserProfile = (
  setMissingAccountPercentage: Dispatch<SetStateAction<number>>,
  userBasicInfo: UserBasicInfo
) => {
  let percentage = 0;

  if (userBasicInfo.gender) percentage += 0.25;
  if (userBasicInfo.pronouns) percentage += 0.25;
  if (userBasicInfo.birth_date) percentage += 0.25;
  if (userBasicInfo.avatar) percentage += 0.25;

  setMissingAccountPercentage(percentage);
};

export const readNotifications = (
  notifications: Notification[] | undefined,
  setNotificationCounter?: Dispatch<SetStateAction<number>>
) => {
  if (!notifications) return;
  for (let index in notifications) {
    const notification = notifications[index];
    if (!notification.hasSeen) {
      updateDoc(doc(db, "notifications", notification.id), {
        hasSeen: true,
      });
    }
  }
  if (setNotificationCounter) setNotificationCounter(0);
};

export const resetUnreadConversationCount = (
  isMounted: IsMounted,
  setUnreadConversationsCount: Dispatch<SetStateAction<number>>,
  userID: string
) => {
  if (isMounted())
    setDoc(doc(db, "unread_conversations_count", userID), { count: 0 });
  if (isMounted()) setUnreadConversationsCount(0);
};
