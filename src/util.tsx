import React, { useCallback, useEffect, useRef } from "react";
import { collection, doc, getDoc, getDocs, query, where } from "./db/firestore";
import { get, onValue, ref, set } from "./db/database";
import { getAuth, sendEmailVerification, signOut } from "./auth";
import { trackEvent } from "./analytics";
import { db, db2 } from "./config/db_init";
import reactStringReplace from "react-string-replace";
import dayjs from "dayjs";
import { message, modal } from "./antdMessage";
import type { User } from "./auth";
import type { Dayjs } from "dayjs";
import type { Dispatch, SetStateAction } from "react";
import type {
  Avatar,
  IsMounted,
  OnlineUser,
  PaginatedItem,
  StarterModalState,
  UserBasicInfo,
  UserStatus,
} from "./types";

const userBasicInfoKey = "vwsUserBasicInfo";

const readObjectField = (value: object, key: string) => {
  for (const [itemKey, item] of Object.entries(value)) {
    if (itemKey === key) return item;
  }
};

const readAvatar = (value: unknown): Avatar | undefined => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const avatar: Avatar = {};
  const accessoriesType = readObjectField(value, "accessoriesType");
  const clotheType = readObjectField(value, "clotheType");
  const eyeType = readObjectField(value, "eyeType");
  const eyebrowType = readObjectField(value, "eyebrowType");
  const facialHairType = readObjectField(value, "facialHairType");
  const hairColor = readObjectField(value, "hairColor");
  const mouthType = readObjectField(value, "mouthType");
  const skinColor = readObjectField(value, "skinColor");
  const topType = readObjectField(value, "topType");
  if (typeof accessoriesType === "string") avatar.accessoriesType = accessoriesType;
  if (typeof clotheType === "string") avatar.clotheType = clotheType;
  if (typeof eyeType === "string") avatar.eyeType = eyeType;
  if (typeof eyebrowType === "string") avatar.eyebrowType = eyebrowType;
  if (typeof facialHairType === "string") avatar.facialHairType = facialHairType;
  if (typeof hairColor === "string") avatar.hairColor = hairColor;
  if (typeof mouthType === "string") avatar.mouthType = mouthType;
  if (typeof skinColor === "string") avatar.skinColor = skinColor;
  if (typeof topType === "string") avatar.topType = topType;
  return avatar;
};

export const readCachedUserBasicInfo = (uid?: string): UserBasicInfo => {
  if (!uid) return {};
  try {
    const raw = localStorage.getItem(userBasicInfoKey);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const id = readObjectField(parsed, "id");
    if (id !== uid) return {};
    const displayName = readObjectField(parsed, "displayName");
    const karma = readObjectField(parsed, "karma");
    const isAdmin = readObjectField(parsed, "is_admin");
    return {
      avatar: readAvatar(readObjectField(parsed, "avatar")),
      displayName: typeof displayName === "string" ? displayName : undefined,
      id,
      is_admin: typeof isAdmin === "boolean" ? isAdmin : undefined,
      karma: typeof karma === "number" ? karma : undefined,
    };
  } catch {
    return {};
  }
};

export const writeCachedUserBasicInfo = (info: UserBasicInfo) => {
  if (!info.id) {
    localStorage.removeItem(userBasicInfoKey);
    return;
  }
  localStorage.setItem(
    userBasicInfoKey,
    JSON.stringify({
      avatar: info.avatar,
      displayName: info.displayName,
      id: info.id,
      is_admin: info.is_admin,
      karma: info.karma,
    })
  );
};

export const blockUser = async (userID: string, userIDToBlock: string) => {
  await set(ref(db2, "block_check_new/" + userID + "/" + userIDToBlock), true);

  return message.success("User has been blocked");
};

export const calculateKarma = (usereBasicInfo: UserBasicInfo) => {
  return usereBasicInfo.karma ? usereBasicInfo.karma : 0;
};

export const isUserKarmaSufficient = (userBasicInfo: UserBasicInfo) => {
  if (calculateKarma(userBasicInfo) <= -50) return false;
  else return true;
};

export const selectPlaceholder = (placeholders: string[]) => {
  return placeholders[Math.floor(Math.random() * placeholders.length)];
};

export const capitolizeFirstChar = (string?: string) => {
  if (string) return string.charAt(0).toUpperCase() + string.slice(1);
  else return;
};

export const capitolizeFirstLetterOfEachWord = (string: string) => {
  return string
    .toLowerCase()
    .replace(/(^\w{1})|(\s{1}\w{1})/g, (match: string) => match.toUpperCase());
};

export const combineObjectWithID = <T extends { id?: string }>(
  id: string,
  object: T
) => {
  object.id = id;
  return object;
};

export const countdown = (
  isMounted: IsMounted,
  dayjsTimeout: Dayjs | number | false | undefined,
  setTimeout: Dispatch<SetStateAction<number | false | undefined>>,
  setTimeOutFormatted?: Dispatch<SetStateAction<string>>
) => {
  if (isMounted()) {
    setTimeout((oldUserVentTimeOut: number | false | undefined) => {
      if (setTimeOutFormatted) {
        setTimeOutFormatted(formatSeconds(oldUserVentTimeOut));
      }
      if (oldUserVentTimeOut) return oldUserVentTimeOut - 1;
      else return Math.round(dayjs(dayjsTimeout || undefined).diff(dayjs()) / 1000);
    });
  }
};

export const readErrorMessage = (error: unknown) => {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return "Request failed";
};

export const displayNameErrors = (displayName: string) => {
  if (getInvalidCharacters(displayName)) {
    return message.error(
      "These characters are not allowed in your display name. " +
        getInvalidCharacters(displayName)
    );
  } else if (displayName.length > 15)
    return message.error("Display name is too long");
  else return false;
};

export const formatSeconds = (userVentTimeOut: number | false) => {
  const timeout = userVentTimeOut || 0;
  const hours = Math.floor(timeout / 3600);
  const minutes = Math.floor((timeout % 3600) / 60);
  const seconds = (timeout % 3600) % 60;

  return (
    (hours < 10 ? "0" + hours : hours) +
    ":" +
    (minutes < 10 ? "0" + minutes : minutes) +
    ":" +
    (seconds < 10 ? "0" + seconds : seconds)
  );
};

export const getEndAtValueTimestamp = (array?: PaginatedItem[]) => {
  const recurse = (myArray?: PaginatedItem[]) => {
    if (
      myArray &&
      myArray[myArray.length - 1] &&
      myArray[myArray.length - 1].useToPaginate === false
    ) {
      return recurse(array?.slice(0, -1));
    } else if (myArray && myArray[myArray.length - 1])
      return myArray[myArray.length - 1].doc;
    else return 10000000000000;
  };

  const startAt = recurse(array);

  return startAt;
};

export const getEndAtValueTimestampAsc = (array?: PaginatedItem[]) => {
  const recurse = (myArray?: PaginatedItem[]) => {
    if (
      myArray &&
      myArray[myArray.length - 1] &&
      myArray[myArray.length - 1].useToPaginate === false
    ) {
      return recurse(array?.slice(0, -1));
    } else if (myArray && myArray[myArray.length - 1])
      return myArray[myArray.length - 1].doc;
    else return 0;
  };

  const startAt = recurse(array);

  return startAt;
};

export const getEndAtValueTimestampFirst = (array?: PaginatedItem[]) => {
  if (array && array[0] && array[0].doc) return array[0].doc;
  return 10000000000000;
};

export const appendUniqueById = <T extends { id?: string }>(
  oldItems: T[],
  newItems: T[]
) => {
  const seen = new Set<string>();
  const uniqueItems: T[] = [];

  for (const item of oldItems) {
    if (item.id) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
    }
    uniqueItems.push(item);
  }

  for (const item of newItems) {
    if (item.id) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
    }
    uniqueItems.push(item);
  }

  return uniqueItems;
};

const getInvalidCharacters = (displayName: string) => {
  const invalidCharactersArray = displayName.split(
    /[\x30-\x39|\x41-\x5A|\x61-\x7a|\x5F]+/gi
  );
  let invalidCharacters = "";

  for (let index in invalidCharactersArray) {
    invalidCharacters += invalidCharactersArray[index];
  }
  return invalidCharacters;
};

export const getIsUserOnline = (
  setIsUserOnline: (status: UserStatus) => void,
  userID?: string
) => {
  const dbRef = ref(db2, "status/" + userID);

  return onValue(dbRef, (snapshot) => {
    const value = snapshot.val();
    if (!value || typeof value !== "object") return;
    const status: UserStatus = {};
    if ("state" in value && typeof value.state === "string") status.state = value.state;
    if ("index" in value && typeof value.index === "number") status.index = value.index;
    if ("last_online" in value && typeof value.last_online === "number")
      status.last_online = value.last_online;
    if (isRecentlyOnline(status)) setIsUserOnline(status);
    else if (status.state === "online")
      setIsUserOnline({ ...status, state: "offline" });
    else if (status.state === "offline") {
      setIsUserOnline(status);
    }
  });
};

export const getTotalOnlineUsers = (callback: (totalOnlineUsers: number) => void) => {
  return onValue(ref(db2, "status"), (snapshot) => {
    let totalOnlineUsers = 0;
    snapshot.forEach((data) => {
      if (isRecentlyOnline(data.val())) totalOnlineUsers += 1;
    });
    callback(totalOnlineUsers);
  });
};

export const getUserBasicInfo = async (
  callback: (userBasicInfo: UserBasicInfo) => void,
  userID?: string
) => {
  if (!userID) return {};

  const authorDoc = await getDoc(doc(db, "users_display_name", userID));

  callback(authorDoc.exists() ? { ...authorDoc.data(), id: authorDoc.id } : {});
};

export const getUsersBasicInfo = async (userIDs: string[]) => {
  const ids = userIDs.filter((userID) => userID);
  if (ids.length === 0) return [];

  const snapshot = await getDocs(
    query(collection(db, "users_display_name"), where("id", "in", ids))
  );

  return snapshot.docs.map((userDoc) => ({
    id: userDoc.id,
    ...userDoc.data(),
  }));
};

export const getUserAvatars = (
  isMounted: IsMounted,
  setFirstOnlineUsers: Dispatch<SetStateAction<UserBasicInfo[]>>
) => {
  let usersLoadCount = 0;

  return onValue(ref(db2, "status"), async (snapshot) => {
    usersLoadCount += 1;
    const thisUsersLoadCount = usersLoadCount;
    let usersOnline: OnlineUser[] = [];

    snapshot.forEach((data) => {
      if (isRecentlyOnline(data.val())) {
        usersOnline.push({
          lastOnline: readStatusIndex(data.val()),
          userID: data.key || undefined,
        });
      }
    });

    usersOnline.sort((a, b) => (b.lastOnline || 0) - (a.lastOnline || 0));
    usersOnline = usersOnline.slice(0, 3);

    const onlineUsersAvatars = await getUsersBasicInfo(
      usersOnline.map((user) => user.userID || "")
    );

    if (thisUsersLoadCount !== usersLoadCount) return;
    if (isMounted()) setFirstOnlineUsers(onlineUsersAvatars);
  });
};

export const hasUserBlockedUser = async (
  isMounted: IsMounted,
  userID: string,
  userID2: string,
  callback: (blocked: boolean) => void
) => {
  const block1 = await get(
    ref(db2, "block_check_new/" + userID + "/" + userID2)
  );
  const block2 = await get(
    ref(db2, "block_check_new/" + userID2 + "/" + userID)
  );

  if (!isMounted()) return;

  if (block1.val() || block2.val()) return callback(true);
  else return callback(false);
};

const ONLINE_WINDOW_MS = 8 * 60 * 60 * 1000;

export const isRecentlyOnline = (status?: unknown) => {
  if (!status || typeof status !== "object") return false;
  if (!("state" in status) || status.state !== "online") return false;
  if (!("index" in status) || typeof status.index !== "number") return false;
  return Date.now() - status.index < ONLINE_WINDOW_MS;
};

const readStatusIndex = (status: unknown) => {
  if (!status || typeof status !== "object") return;
  if (!("index" in status) || typeof status.index !== "number") return;
  return status.index;
};

export const getIsMobileOrTablet = () => window.innerWidth < 940;

export const isPageActive = (page: string, pathname: string) => {
  if (page === pathname) return " active ";
  else return "";
};

export const getIsPageActive = (page: string, pathname: string) => {
  if (page === pathname) return " active ";
  else return "";
};

export const isUserAccountNew = (userBasicInfo?: UserBasicInfo) => {
  if (!userBasicInfo) return false;

  const seconds = Math.round(
    dayjs().diff(dayjs(userBasicInfo.server_timestamp)) / 1000
  );

  const hours = Math.floor(seconds / 3600);

  if (hours > 72) return false;
  else return true;
};

export const signOut2 = (userID?: string) => {
  setTimeout(() => {
    import("./pages/util").then(async (functions) => {
      await functions.setUserOnlineStatus("offline", userID);

      signOut(getAuth()).then(() => {
        trackEvent("sign_out");
        message.success("Sign out successful");
      });
    });
  }, 200);
};

export const soundNotify = (sound = "bing") => {
  let audio = new Audio("/static/" + sound + ".mp3");

  audio.play();
};

export const urlify = (text: string) =>
  reactStringReplace(text, /(https?:\/\/[^\s]+)/g, (match: string) => (
    <a
      className="cursor-pointer hover:underline !font-normal hover:text-inherit"
      href={match}
      rel="noreferrer"
      target="_blank"
    >
      {match}
    </a>
  ));

export const useIsMounted = () => {
  const isMountedRef = useRef(true);
  const isMounted = useCallback(() => isMountedRef.current, []);

  useEffect(() => {
    return () => void (isMountedRef.current = false);
  }, []);

  return isMounted;
};

export const getAgeFromBirthDate = (birthDate: number) => {
  return dayjs().diff(dayjs(birthDate), "year");
};

export const userSignUpProgress = (user?: User | null, noAlert?: boolean) => {
  if (!user) {
    return "NSI";
  } else if (!user.emailVerified) {
    if (!noAlert) {
      user.reload();
      sendEmailVerification(user)
        .then(() => {
          modal.info({
            title: "Verify Email",
            centered: true,
            content: "We have re-sent you a verification email",
          });
        })
        .catch((err) => {
          modal.error({
            title: "Verify Email",
            content: readErrorMessage(err),
          });
        });
    }
    return "NVE";
  } else return false;
};

export const userSignUpProgressFunction = (
  setStarterModal: Dispatch<SetStateAction<StarterModalState>>,
  user?: User | null
) => {
  if (!user) {
    return () => setStarterModal(true);
  } else if (!user.emailVerified) {
    return () => {
      user.reload();
      sendEmailVerification(user)
        .then(() => {
          modal.info({
            title: "Verify Email",
            centered: true,
            content: "We have re-sent you a verification email",
          });
        })
        .catch((err) => {
          modal.error({
            title: "Verify Email",
            content: readErrorMessage(err),
          });
        });
    };
  } else return false;
};

export const viewTagFunction = (tag?: string) => {
  if (!tag) return;
  else return capitolizeFirstLetterOfEachWord(tag.replace(/_/g, " "));
};

export const readSearchParam = (search: string, key: string) => {
  if (!search) return "";
  const raw = search.charAt(0) === "?" ? search.slice(1) : search;
  if (!raw) return "";
  const params = new URLSearchParams(raw);
  const named = params.get(key);
  if (named) return named;
  if (!raw.includes("=")) {
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  }
  return "";
};

export const searchHref = (query: string) =>
  "/search?q=" + encodeURIComponent(query);

export const profileHref = (userID: string) =>
  "/profile?id=" + encodeURIComponent(userID);

export const questionHref = (userID: string, questionID: string) =>
  profileHref(userID) +
  "&section=questions&question=" +
  encodeURIComponent(questionID);

export const chatHref = (conversationID: string) =>
  "/chat?id=" + encodeURIComponent(conversationID);

export const ventEditHref = (ventID: string) =>
  "/vent-to-strangers?id=" + encodeURIComponent(ventID);
