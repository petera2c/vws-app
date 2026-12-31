import { collection, doc, getDoc, getDocs, query, where } from "../../db/firestore";
import { db } from "../../config/db_init";
import type { UserBasicInfo } from "../../types";

export const getUserInfo = async (
  callback: (userInfo: UserBasicInfo) => void,
  userID: string
) => {
  const authorDoc = await getDoc(doc(db, "users_info", userID));

  callback(authorDoc.exists() ? { ...authorDoc.data(), id: authorDoc.id } : {});
};

export const getUserMatches = async (
  callback: (userMatches: UserBasicInfo[]) => void,
  userID: string
) => {
  const authorDoc = await getDoc(doc(db, "user_matches", userID));

  if (!authorDoc.exists()) {
    callback([]);
    return;
  }

  const matches = authorDoc.data()?.matches;
  if (!Array.isArray(matches) || matches.length === 0) {
    callback([]);
    return;
  }

  const matchIDs = matches.filter((matchID) => typeof matchID === "string");
  if (matchIDs.length === 0) {
    callback([]);
    return;
  }

  const [infoSnapshot, nameSnapshot] = await Promise.all([
    getDocs(query(collection(db, "users_info"), where("id", "in", matchIDs))),
    getDocs(
      query(collection(db, "users_display_name"), where("id", "in", matchIDs))
    ),
  ]);

  const infos = new Map<string, UserBasicInfo>();
  for (const infoDoc of infoSnapshot.docs) {
    infos.set(infoDoc.id, { ...infoDoc.data(), userID: infoDoc.id });
  }

  const userMatchesWithInfo: UserBasicInfo[] = [];
  for (const nameDoc of nameSnapshot.docs) {
    userMatchesWithInfo.push({
      ...(infos.get(nameDoc.id) || { userID: nameDoc.id }),
      ...nameDoc.data(),
    });
  }

  callback(userMatchesWithInfo);
};

export const hasUserCompletedProfile = (userInfo?: UserBasicInfo) => {
  return Boolean(userInfo && userInfo.birth_date !== undefined);
};
