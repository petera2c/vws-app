import { getRawDoc } from "./docs";
import type { AuthUser, DocData, QueryRequest } from "./types";

const anonymousCollections = new Set([
  "vents",
  "comments",
  "quotes",
  "questions",
]);

export const isAnonymousCollection = (collection: string) =>
  anonymousCollections.has(collection);

export const readAnonymousSetting = async (uid: string) => {
  const settings = await getRawDoc("users_settings", uid);
  return Boolean(settings?.anonymous);
};

export const prepareAnonymousWrite = async (
  collection: string,
  before: DocData | null,
  data: DocData,
  user: AuthUser
) => {
  if (!isAnonymousCollection(collection)) return data;
  const next = { ...data };
  delete next.is_mine;
  if (!before) {
    next.userID = user.uid;
    if (collection === "questions" && data.is_anonymous)
      next.is_anonymous = true;
    else next.is_anonymous = await readAnonymousSetting(user.uid);
    return next;
  }
  delete next.is_anonymous;
  return next;
};

export const hideAnonymousFromUserQuery = (
  collection: string,
  request: QueryRequest,
  data: DocData,
  user?: AuthUser
) => {
  if (!isAnonymousCollection(collection) || !data.is_anonymous) return false;
  const userIDFilter = (request.filters || []).find(
    (filter) => filter.field === "userID" && filter.op === "=="
  );
  if (!userIDFilter) return false;
  return user?.uid !== userIDFilter.value;
};

export const sanitizeClientDoc = async (
  collection: string,
  doc: ({ id: string } & DocData) | null,
  user?: AuthUser
) => {
  if (!doc) return null;
  if (collection === "quote_contests") {
    if (typeof doc.quoteID !== "string") return doc;
    const quote = await getRawDoc("quotes", doc.quoteID);
    if (!quote?.is_anonymous) return doc;
    const { userID, ...rest } = doc;
    void userID;
    return rest;
  }
  if (!isAnonymousCollection(collection) || !doc.is_anonymous) {
    if (!("is_mine" in doc)) return doc;
    const { is_mine, ...rest } = doc;
    void is_mine;
    return rest;
  }
  const { userID, is_birthday_post, ...rest } = doc;
  void is_birthday_post;
  const next: { id: string } & DocData = { ...rest, is_anonymous: true };
  if (user?.uid && user.uid === userID) next.is_mine = true;
  return next;
};
