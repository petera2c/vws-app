import { getDocsByIds } from "./docs";
import type { AuthUser, DocData } from "./types";

type ClientDoc = { id: string } & DocData;

const authorCollections = new Set(["vents", "comments", "quotes", "questions"]);

const readStringIds = (value: unknown) => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.length > 0);
};

const profileIdsForDocs = (collection: string, docs: ClientDoc[]) => {
  const ids = new Set<string>();
  if (collection === "conversations") {
    for (const doc of docs) {
      for (const memberID of readStringIds(doc.members)) ids.add(memberID);
    }
    return [...ids];
  }
  if (!authorCollections.has(collection)) return [];
  for (const doc of docs) {
    if (doc.is_anonymous) continue;
    if (typeof doc.userID === "string" && doc.userID) ids.add(doc.userID);
  }
  return [...ids];
};

const loadProfiles = async (ids: string[]) => {
  const profiles = new Map<string, ClientDoc>();
  const docs = await getDocsByIds("users_display_name", ids);
  for (const doc of docs) profiles.set(doc.id, doc);
  return profiles;
};

const attachConversationMembers = (
  doc: ClientDoc,
  profiles: Map<string, ClientDoc>,
  user?: AuthUser
) => {
  const memberInfos = [];
  for (const memberID of readStringIds(doc.members)) {
    if (user?.uid && memberID === user.uid) continue;
    memberInfos.push(profiles.get(memberID) || { id: memberID });
  }
  return { ...doc, memberInfos };
};

const attachAuthor = (doc: ClientDoc, profiles: Map<string, ClientDoc>) => {
  if (doc.is_anonymous || typeof doc.userID !== "string" || !doc.userID) return doc;
  return {
    ...doc,
    author: profiles.get(doc.userID) || { id: doc.userID },
  };
};

export const attachProfiles = async (
  collection: string,
  docs: Array<ClientDoc | null>,
  user?: AuthUser
) => {
  const visible = docs.filter((doc): doc is ClientDoc => Boolean(doc));
  const profiles = await loadProfiles(profileIdsForDocs(collection, visible));

  return docs.map((doc) => {
    if (!doc) return null;
    if (collection === "conversations")
      return attachConversationMembers(doc, profiles, user);
    if (authorCollections.has(collection)) return attachAuthor(doc, profiles);
    return doc;
  });
};

export const attachProfile = async (
  collection: string,
  doc: ClientDoc | null,
  user?: AuthUser
) => {
  const [attached] = await attachProfiles(collection, [doc], user);
  return attached || null;
};
