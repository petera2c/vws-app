import { isUnder18 } from "./age";
import { getRawDoc } from "./docs";
import type { AuthUser, DocData } from "./types";

const signedIn = (user?: AuthUser) => Boolean(user?.uid);

const isOwner = (user: AuthUser | undefined, userID: string) =>
  Boolean(user && user.uid === userID);

const likeOrReportOwner = (
  user: AuthUser | undefined,
  id: string,
  data?: DocData | null
) => {
  if (!user) return false;
  const ownerFromId = id.split("|||")[1];
  return user.uid === ownerFromId || user.uid === data?.userID;
};

const karmaAllowsPost = async (user?: AuthUser) => {
  if (!user) return false;
  const info = await getRawDoc("users_display_name", user.uid);
  if (!info || info.karma === undefined) return true;
  return Number(info.karma) > -50;
};

const changedKeys = (before: DocData | null, after: DocData) => {
  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after)]);
  const changed: string[] = [];
  for (const key of keys) {
    if (JSON.stringify(before?.[key]) !== JSON.stringify(after[key])) changed.push(key);
  }
  return changed;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const isDirectConversationCreate = (after: DocData, userID: string) => {
  if (after.is_group || after.chat_name || after.group_owner) return false;
  if (!Array.isArray(after.members) || after.members.length !== 2) return false;
  if (!after.members.includes(userID)) return false;
  return after.members.every((member) => typeof member === "string" && member.length > 0);
};

const isLeavingConversation = (
  beforeMembers: unknown,
  afterMembers: unknown,
  userID: string
) => {
  if (!Array.isArray(beforeMembers) || !beforeMembers.includes(userID)) return false;
  if (isRecord(afterMembers))
    return afterMembers.type === "arrayRemove" && afterMembers.value === userID;
  if (!Array.isArray(afterMembers) || afterMembers.includes(userID)) return false;
  if (afterMembers.some((member) => typeof member !== "string")) return false;
  if (!afterMembers.every((member) => beforeMembers.includes(member))) return false;
  return beforeMembers.every(
    (member) => member === userID || afterMembers.includes(member)
  );
};

export const canReadDoc = async (
  collection: string,
  id: string,
  data: DocData | null,
  user?: AuthUser
) => {
  if (collection === "auth_users") return false;
  if (
    collection === "vents" ||
    collection === "comments" ||
    collection === "quotes" ||
    collection === "vent_tags" ||
    collection === "users_display_name" ||
    collection === "users_info" ||
    collection === "chat_queue" ||
    collection === "total_users_online" ||
    collection === "status" ||
    collection === "feed" ||
    collection === "is_typing"
  )
    return true;

  if (collection === "questions") {
    if (data?.answered === true) return true;
    return Boolean(
      user && (user.uid === data?.profileUserID || user.uid === data?.userID)
    );
  }
  if (collection === "admin_notifications") return false;
  if (collection === "invite_uid")
    return Boolean(user && data?.primary_uid === user.uid);
  if (collection === "invited_users") return false;
  if (collection === "notifications") return Boolean(user && data?.userID === user.uid);
  if (collection === "rewards") return Boolean(user && data?.userID === user.uid);
  if (
    collection === "user_rewards" ||
    collection === "user_matches" ||
    collection === "user_subscription" ||
    collection === "user_vent_timeout" ||
    collection === "users" ||
    collection === "users_settings" ||
    collection === "unread_conversations_count"
  )
    return isOwner(user, id);

  if (
    collection === "vent_likes" ||
    collection === "vent_reports" ||
    collection === "comment_likes" ||
    collection === "comment_reports" ||
    collection === "quote_likes" ||
    collection === "quote_reports"
  )
    return likeOrReportOwner(user, id, data);

  if (collection === "conversations")
    return Boolean(user && Array.isArray(data?.members) && data.members.includes(user.uid));

  if (collection === "messages") {
    if (!user || !data?.conversationID) return false;
    const conversation = await getRawDoc("conversations", String(data.conversationID));
    return Boolean(
      conversation &&
        Array.isArray(conversation.members) &&
        conversation.members.includes(user.uid)
    );
  }

  if (collection === "following" || collection === "following_total")
    return Boolean(user && (id === user.uid || data?.userID === user.uid));
  if (collection === "followers") return false;
  if (collection === "block_check_new") {
    if (!user) return false;
    return data?.userID === user.uid || data?.blockedUserID === user.uid || id.startsWith(user.uid);
  }
  if (collection === "muted") return Boolean(user && data?.userID === user.uid);

  return signedIn(user);
};

export const canWriteDoc = async (
  collection: string,
  id: string,
  before: DocData | null,
  after: DocData | null,
  user?: AuthUser
) => {
  if (!user) return false;
  if (collection === "auth_users") return false;

  if (collection === "chat_queue") return isOwner(user, id);
  if (collection === "comments") {
    if (!after && before)
      return (
        before.userID === user.uid ||
        (await getRawDoc("vents", String(before.ventID)))?.userID === user.uid
      );
    if (!(await karmaAllowsPost(user))) return false;
    if (!before) return after?.userID === user.uid;
    return before.userID === user.uid && after?.userID === user.uid;
  }
  if (
    collection === "comment_likes" ||
    collection === "comment_reports" ||
    collection === "quote_likes" ||
    collection === "quote_reports" ||
    collection === "vent_likes"
  )
    return likeOrReportOwner(user, id, after || before);
  if (collection === "vent_reports")
    return Boolean(user && (after?.userID === user.uid || id.split("|||")[1] === user.uid));

  if (collection === "conversations") {
    if (!after) return false;
    if (!(await karmaAllowsPost(user))) return false;
    if (!before) return isDirectConversationCreate(after, user.uid);
    if (!Array.isArray(before.members) || !before.members.includes(user.uid)) return false;
    const blocked = ["chat_name", "group_owner", "is_group", "server_timestamp"];
    if (changedKeys(before, after).some((key) => blocked.includes(key))) return false;
    if (JSON.stringify(before.members) !== JSON.stringify(after.members))
      return isLeavingConversation(before.members, after.members, user.uid);
    return true;
  }

  if (collection === "messages") {
    if (!(await karmaAllowsPost(user))) return false;
    const conversationID = String((after || before)?.conversationID || "");
    const conversation = await getRawDoc("conversations", conversationID);
    if (
      !conversation ||
      !Array.isArray(conversation.members) ||
      !conversation.members.includes(user.uid)
    )
      return false;
    if (!before) return after?.userID === user.uid;
    return before.userID === user.uid;
  }

  if (collection === "invited_users") return isOwner(user, id);
  if (collection === "notifications")
    return Boolean(before && before.userID === user.uid && after?.userID === user.uid);
  if (collection === "quotes") {
    if (!before) return after?.userID === user.uid;
    return before.userID === user.uid && (!after || after.userID === user.uid);
  }
  if (collection === "unread_conversations_count" || collection === "users" || collection === "users_settings")
    return isOwner(user, id);
  if (collection === "users_display_name") {
    if (!isOwner(user, id)) return false;
    if (!before || !after) return true;
    return !changedKeys(before, after).some((key) => key === "karma" || key === "is_admin");
  }
  if (collection === "users_info") {
    if (!isOwner(user, id)) return false;
    if (!after) return true;
    if (isUnder18(before?.birth_date) && !isUnder18(after.birth_date))
      return false;
    return true;
  }
  if (collection === "questions") {
    if (!after && before)
      return before.userID === user.uid || before.profileUserID === user.uid;
    if (!(await karmaAllowsPost(user))) return false;
    if (!before)
      return (
        after?.userID === user.uid &&
        typeof after?.profileUserID === "string" &&
        after.profileUserID !== user.uid &&
        typeof after?.question === "string" &&
        after.question.length > 0 &&
        after.question.length <= 500 &&
        !after.answer &&
        after.answered !== true
      );
    if (before.userID !== after?.userID || before.profileUserID !== after?.profileUserID)
      return false;
    if (before.question !== after?.question) return false;
    if (before.profileUserID !== user.uid) return false;
    if (
      typeof after?.answer !== "string" ||
      after.answer.length === 0 ||
      after.answer.length > 500
    )
      return false;
    return after.answered === true;
  }
  if (collection === "vents") {
    if (!after && before) return before.userID === user.uid;
    if (!(await karmaAllowsPost(user))) return false;
    if (!before) return after?.userID === user.uid;
    if (before.userID !== user.uid || after?.userID !== user.uid) return false;
    const blocked = [
      "trending_score",
      "trending_score_day",
      "trending_score_week",
      "trending_score_month",
      "like_counter",
      "comment_counter",
      "report_counter",
    ];
    return !changedKeys(before, after).some((key) => blocked.includes(key));
  }

  if (
    collection === "following" ||
    collection === "block_check_new" ||
    collection === "status" ||
    collection === "is_typing" ||
    collection === "muted"
  ) {
    if (collection === "status" || collection === "following") return isOwner(user, id.split("|||")[0] || id);
    if (collection === "block_check_new") return Boolean(after?.userID === user.uid || before?.userID === user.uid || id.startsWith(user.uid));
    return Boolean((after || before)?.userID === user.uid);
  }

  return false;
};

export const canReadQuery = async (
  collection: string,
  user?: AuthUser
) => {
  if (collection === "auth_users") return false;
  if (
    collection === "vents" ||
    collection === "comments" ||
    collection === "questions" ||
    collection === "quotes" ||
    collection === "vent_tags" ||
    collection === "users_display_name" ||
    collection === "users_info" ||
    collection === "chat_queue" ||
    collection === "status" ||
    collection === "feed"
  )
    return true;
  return Boolean(user);
};
