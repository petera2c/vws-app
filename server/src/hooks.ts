import { ventPath } from "../../src/seo/slug";
import { getDb } from "./mongo";
import {
  deleteDoc,
  getRawDoc,
  incrementField,
  newId,
  queryDocs,
  setDocFields,
} from "./docs";
import { readPath, writePath } from "./rtdb";
import { emitCollection, emitDoc, emitPath } from "./realtime";
import { isAccountBanned, recordUserReport } from "./bans";
import {
  resolveCommentReports,
  resolveQuoteReports,
  resolveVentReports,
} from "./resolveReports";
import type { DocData } from "./types";

const now = () => Date.now();

const calculateKarma = (info?: DocData | null) => {
  if (info && typeof info.karma === "number") return info.karma;
  return 0;
};

const changeKarma = async (userID: string, amount: number) => {
  await incrementField("users_display_name", userID, "karma", amount);
  await emitDoc("users_display_name", userID);
};

const createVentLink = (vent: { id?: string; title?: string }) => {
  return ventPath(String(vent.id || ""), vent.title);
};

export const createNotification = async (
  link: string,
  message: string,
  userID: string
) => {
  if (!userID) return;
  const id = newId();
  await setDocFields("notifications", id, {
    hasSeen: false,
    link,
    message,
    server_timestamp: now(),
    userID,
  });
  await emitDoc("notifications", id);
};

const updateLikeCounter = async (
  collection: string,
  id: string,
  liked: boolean
) => {
  const current = await getRawDoc(collection, id);
  const count =
    current && typeof current.like_counter === "number" ? current.like_counter : 0;
  const next = liked ? count + 1 : Math.max(0, count - 1);
  await setDocFields(collection, id, { like_counter: next });
  await emitDoc(collection, id);
};

const checkIfCanCreateMilestone = async (
  counter: number,
  size: string,
  title: (number: number) => string,
  secondTitle: string | undefined,
  userID: string
) => {
  let reward: number | undefined;
  let first = false;
  if (size === "tiny") {
    if (counter === 250) reward = 75;
    else if (counter === 100) reward = 50;
    else if (counter === 50) reward = 40;
    else if (counter === 20) reward = 30;
    else if (counter === 10) reward = 25;
    else if (counter === 3) reward = 20;
    else if (counter === 1) {
      reward = 15;
      first = true;
    }
  } else if (size === "small") {
    if (counter === 500) reward = 50;
    else if (counter === 250) reward = 40;
    else if (counter === 100) reward = 25;
    else if (counter === 50) reward = 20;
    else if (counter === 25) reward = 15;
    else if (counter === 10) reward = 10;
    else if (counter === 1) {
      reward = 5;
      first = true;
    }
  } else if (size === "medium") {
    if (counter === 5000) reward = 50;
    else if (counter === 2000) reward = 40;
    else if (counter === 1000) reward = 30;
    else if (counter === 500) reward = 25;
    else if (counter === 250) reward = 20;
    else if (counter === 100) reward = 15;
    else if (counter === 50) reward = 10;
    else if (counter === 10) reward = 5;
  }

  if (!reward) return;
  await incrementField("users_display_name", userID, "karma", reward);
  const rewardID = newId();
  await setDocFields("rewards", rewardID, {
    karma_gained: reward,
    server_timestamp: now(),
    title: first && secondTitle ? secondTitle : title(counter),
    userID,
  });
  await emitDoc("users_display_name", userID);
  await emitDoc("rewards", rewardID);
};

export const onUserRewardsWrite = async (
  userID: string,
  before: DocData | null,
  after: DocData | null
) => {
  if (!after || !before) return;
  const fields: Array<[string, string, (n: number) => string, string | undefined]> = [
    ["quote_contests_won_counter", "tiny", (n) => "You have won " + n + " quote contests!", "You have won your first quote contest! You are amazing!!!"],
    ["created_comment_supports_counter", "medium", (n) => "You have supported " + n + " comments!", undefined],
    ["created_comments_counter", "small", (n) => "You have created " + n + " comments!", "You have created your first comment!!!"],
    ["created_vent_supports_counter", "medium", (n) => "You have supported " + n + " vents!", undefined],
    ["created_vents_counter", "small", (n) => "You have created " + n + " vents!", "You have created your first vent!!!"],
    ["received_comment_supports_counter", "medium", (n) => "Your comments have received " + n + " supports!", undefined],
    ["received_vent_supports_counter", "medium", (n) => "Your vents have received " + n + " supports!", undefined],
    ["created_quotes_counter", "small", (n) => "You have created " + n + " quotes!", "You have created your first quote!"],
    ["received_quote_supports_counter", "medium", (n) => "Your quotes have received " + n + " supports!", undefined],
    ["created_quote_supports_counter", "medium", (n) => "You have supported " + n + " quotes!", undefined],
  ];
  for (const [field, size, title, secondTitle] of fields) {
    if (after[field] !== before[field])
      await checkIfCanCreateMilestone(
        Number(after[field] || 0),
        size,
        title,
        secondTitle,
        userID
      );
  }
};

const createdCountCollection = (field: string) => {
  if (field === "created_comments_counter") return "comments";
  if (field === "created_vents_counter") return "vents";
  if (field === "created_quotes_counter") return "quotes";
  return undefined;
};

const bumpRewards = async (userID: string, field: string) => {
  let before = await getRawDoc("user_rewards", userID);
  const collection = createdCountCollection(field);
  if (collection) {
    const live = await getDb()
      .collection(collection)
      .countDocuments({ userID });
    const stored =
      before && typeof before[field] === "number" ? before[field] : undefined;
    if (stored === undefined || stored < live - 1) {
      await setDocFields("user_rewards", userID, {
        [field]: Math.max(0, live - 1),
      });
      before = await getRawDoc("user_rewards", userID);
    }
  }
  await incrementField("user_rewards", userID, field, 1);
  const after = await getRawDoc("user_rewards", userID);
  await onUserRewardsWrite(userID, before, after);
  await emitDoc("user_rewards", userID);
};

export const ensureUserSettings = async (uid: string) => {
  const existing = await getRawDoc("users_settings", uid);
  if (existing) return;
  await setDocFields("users_settings", uid, {
    email_comment_like: true,
    email_comment_tagged: true,
    email_link_sign_up: true,
    email_promotions: true,
    email_quote_like: true,
    email_vent_commented: true,
    email_vent_like: true,
    email_vent_new: true,
    master_comment_like: true,
    master_comment_tagged: true,
    master_link_sign_up: true,
    master_quote_like: true,
    master_vent_commented: true,
    master_vent_like: true,
    master_vent_new: true,
    offensive_content: true,
  });
};

export const newUserSetup = async (uid: string) => {
  await ensureUserSettings(uid);
  const existing = await getRawDoc("user_rewards", uid);
  if (existing) return;
  await setDocFields("user_rewards", uid, {
    created_comment_supports_counter: 0,
    created_comments_counter: 0,
    created_quote_supports_counter: 0,
    created_quotes_counter: 0,
    created_vent_supports_counter: 0,
    created_vents_counter: 0,
    quote_contests_won_counter: 0,
    received_comment_supports_counter: 0,
    received_quote_supports_counter: 0,
    received_vent_supports_counter: 0,
  });
  await setDocFields("invite_uid", newId(), { primary_uid: uid });
};

export const userWasInvited = async (uid: string, data: DocData) => {
  if (!data.referral_secondary_uid) return;
  const invite = await getRawDoc("invite_uid", String(data.referral_secondary_uid));
  const inviter = invite?.primary_uid;
  if (!inviter || typeof inviter !== "string") return;
  await incrementField("users_display_name", inviter, "karma", 50);
  const settings = await getRawDoc("users_settings", inviter);
  if (settings?.master_link_sign_up)
    await createNotification(
      "",
      "Someone signed up from your link! +50 Karma",
      inviter
    );
  await emitDoc("users_display_name", inviter);
};

export const onVentCreated = async (ventID: string, vent: DocData) => {
  let tags = Array.isArray(vent.new_tags) ? [...vent.new_tags] : [];
  if (tags.length >= 3) {
    tags = tags.slice(0, 3);
    await setDocFields("vents", ventID, { new_tags: tags });
  }

  if (vent.server_timestamp && vent.userID && !vent.is_anonymous) {
    const followers = (await readPath(`followers/${vent.userID}`)) as Record<
      string,
      unknown
    > | null;
    for (const followerID of Object.keys(followers || {})) {
      await writePath(`feed/${followerID}/${ventID}`, {
        server_timestamp: vent.server_timestamp,
        userID: vent.userID,
      });
      await emitPath(`feed/${followerID}`, null);
    }
  }

  for (const tag of tags) {
    if (typeof tag === "string") await incrementField("vent_tags", tag, "uses", 1);
  }

  if (vent.is_birthday_post && typeof vent.userID === "string") {
    const userInfo = await getRawDoc("users_info", vent.userID);
    const birth = userInfo?.birth_date;
    const lastPost = userInfo?.last_birthday_post;
    const today = new Date();
    const birthDate = birth ? new Date(Number(birth)) : undefined;
    const sameDay =
      birthDate &&
      birthDate.getMonth() === today.getMonth() &&
      birthDate.getDate() === today.getDate();
    const tooSoon =
      lastPost && now() - Number(lastPost) < 365 * 24 * 60 * 60 * 1000;
    if (!birth || !sameDay || tooSoon) {
      await deleteDoc("vents", ventID);
      await emitDoc("vents", ventID);
      return;
    }
    await setDocFields("users_info", vent.userID, { last_birthday_post: now() });
  }

  if (typeof vent.server_timestamp === "number" && vent.server_timestamp > now()) {
    await setDocFields("vents", ventID, { server_timestamp: now() });
  }

  if (typeof vent.userID === "string") {
    const info = await getRawDoc("users_display_name", vent.userID);
    await bumpRewards(vent.userID, "created_vents_counter");
    const karma = calculateKarma(info);
    let minutesTillNextVent = 300;
    if (karma >= 50) minutesTillNextVent = 240;
    if (karma >= 100) minutesTillNextVent = 180;
    if (karma >= 250) minutesTillNextVent = 120;
    if (karma >= 500) minutesTillNextVent = 60;
    await setDocFields("user_vent_timeout", vent.userID, {
      value: new Date(now() + minutesTillNextVent * 60 * 1000).toISOString(),
    });
    const settings = await getRawDoc("users_settings", vent.userID);
    if (settings?.master_vent_new)
      await createNotification(
        createVentLink({ id: ventID, title: String(vent.title || "") }),
        "Your new vent is live!",
        vent.userID
      );
  }

  await emitDoc("vents", ventID);
};

export const onVentDeleted = async (ventID: string) => {
  const comments = await queryDocs({
    collection: "comments",
    filters: [{ field: "ventID", op: "==", value: ventID }],
  });
  for (const comment of comments) {
    if (comment?.id) {
      await deleteDoc("comments", comment.id);
      await onCommentDeleted(comment.id, comment);
    }
  }
  const likes = await getDb().collection("vent_likes").find({ ventID }).toArray();
  for (const like of likes) await deleteDoc("vent_likes", String(like._id));
  await resolveVentReports(ventID);
  emitCollection("vents");
};

export const onVentLikeWrite = async (
  id: string,
  before: DocData | null,
  after: DocData | null
) => {
  const [ventID, userID] = id.split("|||");
  const hasLiked = Boolean(after?.liked);
  const hadLiked = Boolean(before?.liked);
  if (hasLiked === hadLiked) return;
  const vent = await getRawDoc("vents", ventID);
  if (!vent) return;
  await updateLikeCounter("vents", ventID, hasLiked);
  if (!after) return;
  if (vent.userID === userID) return;
  if (typeof vent.userID === "string") {
    if (hasLiked) await changeKarma(vent.userID, 4);
    else await changeKarma(vent.userID, -4);
    if (hasLiked) {
      const settings = await getRawDoc("users_settings", vent.userID);
      if (settings?.master_vent_like)
        await createNotification(
          createVentLink({ id: ventID, title: String(vent.title || "") }),
          "Someone has supported your vent! +4 Karma Points",
          vent.userID
        );
    }
  }
  if (before) return;
  if (typeof vent.userID === "string")
    await bumpRewards(vent.userID, "received_vent_supports_counter");
  await bumpRewards(userID, "created_vent_supports_counter");
};

export const onVentReportCreated = async (id: string) => {
  const [ventID, userID] = id.split("|||");
  const vent = await getRawDoc("vents", ventID);
  await incrementField("vents", ventID, "report_counter", 1);
  if (typeof vent?.userID === "string") {
    await recordUserReport(userID, vent.userID, "vent");
    await setDocFields("admin_notifications", newId(), {
      ventID,
      user_that_reported: userID,
      user_that_got_reported: vent.userID,
    });
  }
  if (!vent || (typeof vent.userID === "string" && (await isAccountBanned(vent.userID))))
    await resolveVentReports(ventID);
};

export const onCommentCreated = async (commentID: string, comment: DocData) => {
  const vent = await getRawDoc("vents", String(comment.ventID || ""));
  if (vent && comment.userID !== vent.userID && typeof vent.userID === "string") {
    const settings = await getRawDoc("users_settings", vent.userID);
    if (settings?.master_vent_commented)
      await createNotification(
        createVentLink({ id: String(comment.ventID), title: String(vent.title || "") }),
        "Your vent has a new comment!",
        vent.userID
      );
  }

  const text = String(comment.text || "");
  const regexFull = /@\[[\x21-\x5A|\x61-\x7A|\x5f]+\]\([\x21-\x5A|\x61-\x7A]+\)/gi;
  const regexFindID = /\([\x21-\x5A|\x61-\x7A]+\)/gi;
  const tagged: string[] = [];
  text.replace(regexFull, (possibleTag: string) => {
    const match = possibleTag.match(regexFindID);
    if (match?.[0]) tagged.push(match[0].slice(1, match[0].length - 1));
    return possibleTag;
  });
  for (const taggedID of tagged) {
    const settings = await getRawDoc("users_settings", taggedID);
    if (settings?.master_comment_tagged && vent)
      await createNotification(
        createVentLink({ id: String(comment.ventID), title: String(vent.title || "") }),
        "You have been tagged in a comment!",
        taggedID
      );
  }

  if (typeof comment.userID === "string")
    await bumpRewards(comment.userID, "created_comments_counter");
  if (typeof comment.server_timestamp === "number" && comment.server_timestamp > now())
    await setDocFields("comments", commentID, { server_timestamp: now() });
  if (comment.ventID)
    await incrementField("vents", String(comment.ventID), "comment_counter", 1);
  await emitDoc("comments", commentID);
  if (comment.ventID) await emitDoc("vents", String(comment.ventID));
};

export const onCommentDeleted = async (commentID: string, comment: DocData) => {
  const likes = await getDb()
    .collection("comment_likes")
    .find({ commentID })
    .toArray();
  for (const like of likes) await deleteDoc("comment_likes", String(like._id));
  if (comment.ventID)
    await incrementField("vents", String(comment.ventID), "comment_counter", -1);
  await resolveCommentReports(commentID);
};

export const onCommentLikeWrite = async (
  id: string,
  before: DocData | null,
  after: DocData | null
) => {
  const [commentID, userID] = id.split("|||");
  if (Boolean(after?.liked) === Boolean(before?.liked)) return;
  await updateLikeCounter("comments", commentID, Boolean(after?.liked));
  if (!after) return;
  const comment = await getRawDoc("comments", commentID);
  if (!comment || comment.userID === userID) return;
  const hasLiked = Boolean(after?.liked);
  if (typeof comment.userID === "string") {
    if (hasLiked) await changeKarma(comment.userID, 4);
    else await changeKarma(comment.userID, -4);
    if (hasLiked) {
      const settings = await getRawDoc("users_settings", comment.userID);
      const vent = await getRawDoc("vents", String(comment.ventID || ""));
      if (settings?.master_comment_like && vent)
        await createNotification(
          createVentLink({ id: String(comment.ventID), title: String(vent.title || "") }),
          "Someone has supported your comment! +4 Karma Points",
          comment.userID
        );
    }
  }
  if (before) return;
  if (typeof comment.userID === "string")
    await bumpRewards(comment.userID, "received_comment_supports_counter");
  await bumpRewards(userID, "created_comment_supports_counter");
};

export const onCommentReportCreated = async (id: string, data: DocData) => {
  const [commentID, userID] = id.split("|||");
  const comment = await getRawDoc("comments", commentID);
  await incrementField("comments", commentID, "report_counter", 1);
  if (typeof comment?.userID === "string") {
    await recordUserReport(userID, comment.userID, "comment");
    await setDocFields("admin_notifications", newId(), {
      commentID,
      user_that_reported: userID,
      user_that_got_reported: comment.userID,
      ventID: data.ventID,
    });
  }
  if (
    !comment ||
    (typeof comment.userID === "string" && (await isAccountBanned(comment.userID)))
  )
    await resolveCommentReports(commentID);
};

const startConversation = async (partnerID: string, userID: string) => {
  const members = [userID, partnerID].sort();
  const existing = await queryDocs({
    collection: "conversations",
    filters: [{ field: "members", op: "==", value: members }],
  });
  if (existing[0]?.id) {
    await setDocFields("conversations", existing[0].id, {
      go_to_inbox: true,
      last_updated: now(),
    });
    await emitDoc("conversations", existing[0].id);
    return;
  }
  const id = newId();
  const seen: DocData = {};
  for (const member of members) seen[member] = false;
  await setDocFields("conversations", id, {
    last_updated: now(),
    members,
    server_timestamp: now(),
    go_to_inbox: true,
    ...seen,
  });
  await emitDoc("conversations", id);
};

export const onChatQueueWrite = async (userID: string, after: DocData | null) => {
  if (!after) return;
  const partners = await queryDocs({
    collection: "chat_queue",
    orderBy: [{ field: "server_timestamp", direction: "asc" }],
    limit: 1,
  });
  const partner = partners[0];
  if (!partner?.id || partner.id === userID) return;
  const members = [partner.id, userID].sort();
  const existing = await queryDocs({
    collection: "conversations",
    filters: [{ field: "members", op: "==", value: members }],
  });
  if (existing.some((conversation) => conversation && !conversation.is_group)) return;
  await startConversation(partner.id, userID);
  await deleteDoc("chat_queue", partner.id);
  await deleteDoc("chat_queue", userID);
  await emitDoc("chat_queue", partner.id);
  await emitDoc("chat_queue", userID);
};

export const onConversationWrite = async (
  conversationID: string,
  before: DocData | null,
  after: DocData | null
) => {
  if (after && before) {
    const afterMembers = Array.isArray(after.members) ? after.members : [];
    const beforeMembers = Array.isArray(before.members) ? before.members : [];
    if (afterMembers.length === 0) {
      const messages = await getDb()
        .collection("messages")
        .find({ conversationID })
        .toArray();
      for (const message of messages) await deleteDoc("messages", String(message._id));
      await deleteDoc("conversations", conversationID);
      const typing = await getDb()
        .collection("is_typing")
        .find({ conversationID })
        .toArray();
      for (const item of typing) await deleteDoc("is_typing", String(item._id));
      const muted = await getDb()
        .collection("muted")
        .find({ conversationID })
        .toArray();
      for (const item of muted) await deleteDoc("muted", String(item._id));
    } else if (JSON.stringify(beforeMembers) !== JSON.stringify(afterMembers)) {
      const left = beforeMembers.filter((member) => !afterMembers.includes(member));
      for (const member of left) {
        await writePath(`is_typing/${conversationID}/${member}`, null);
        await writePath(`muted/${conversationID}/${member}`, null);
        const messageID = newId();
        await setDocFields("messages", messageID, {
          body: "User has left chat.",
          conversationID,
          is_notice: true,
          server_timestamp: now(),
          user_left_chat: true,
        });
        await emitDoc("messages", messageID);
      }
    }
  } else if (after && !after.is_group) {
    const existing = await queryDocs({
      collection: "conversations",
      filters: [{ field: "members", op: "==", value: after.members }],
      limit: 1,
    });
    if (existing[0]?.id && existing[0].id !== conversationID) {
      await deleteDoc("conversations", conversationID);
    }
  }
  await emitDoc("conversations", conversationID);
};

export const onMessageCreated = async (
  conversationID: string,
  message: DocData
) => {
  if (message.is_notice) return;
  const conversation = await getRawDoc("conversations", conversationID);
  if (!conversation || !Array.isArray(conversation.members)) return;
  const updates: DocData = {
    last_updated: now(),
    last_message: message.body,
  };
  for (const member of conversation.members) {
    if (member === message.userID) continue;
    const muted = await readPath(`muted/${conversationID}/${member}`);
    if (muted) continue;
    updates[String(member)] = false;
    await incrementField("unread_conversations_count", String(member), "count", 1);
    await emitDoc("unread_conversations_count", String(member));
  }
  await setDocFields("conversations", conversationID, updates);
  await emitDoc("conversations", conversationID);
};

export const onQuestionCreated = async (questionID: string, question: DocData) => {
  if (typeof question.server_timestamp === "number" && question.server_timestamp > now())
    await setDocFields("questions", questionID, { server_timestamp: now() });
  if (
    typeof question.profileUserID === "string" &&
    question.profileUserID !== question.userID
  )
    await createNotification(
      "/profile?id=" +
        encodeURIComponent(question.profileUserID) +
        "&section=questions",
      "Someone asked you a question!",
      question.profileUserID
    );
  await emitDoc("questions", questionID);
};

export const onQuestionUpdated = async (
  questionID: string,
  before: DocData,
  after: DocData
) => {
  if (
    typeof after.answered_timestamp === "number" &&
    after.answered_timestamp > now()
  )
    await setDocFields("questions", questionID, { answered_timestamp: now() });
  if (
    !before.answered &&
    after.answered &&
    typeof after.userID === "string" &&
    typeof after.profileUserID === "string"
  )
    await createNotification(
      "/profile?id=" +
        encodeURIComponent(after.profileUserID) +
        "&section=questions",
      "Someone answered your question!",
      after.userID
    );
  await emitDoc("questions", questionID);
};

export const onQuoteCreated = async (quoteID: string, quote: DocData) => {
  const startOfThisMonth = new Date();
  startOfThisMonth.setUTCDate(1);
  startOfThisMonth.setUTCHours(0, 0, 0, 0);
  const month = String(startOfThisMonth.getUTCMonth() + 1).padStart(2, "0");
  const year = String(startOfThisMonth.getUTCFullYear());
  const thisMonthFormattedDate = `${month}-${year}`;

  const existing = await queryDocs({
    collection: "quotes",
    filters: [
      { field: "userID", op: "==", value: quote.userID },
      {
        field: "server_timestamp",
        op: ">=",
        value: startOfThisMonth.getTime(),
      },
    ],
  });
  if (existing.some((item) => item?.id && item.id !== quoteID)) {
    await deleteDoc("quotes", quoteID);
    await emitDoc("quotes", quoteID);
    return;
  }

  if (typeof quote.userID === "string")
    await bumpRewards(quote.userID, "created_quotes_counter");
  await setDocFields("quotes", quoteID, {
    formatted_date: thisMonthFormattedDate,
    like_counter: 0,
    server_timestamp: now(),
  });
  await notifyQuoteContestWinner();
  await emitDoc("quotes", quoteID);
};

const formattedUtcMonth = (date: Date) => {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = String(date.getUTCFullYear());
  return `${month}-${year}`;
};

export const notifyQuoteContestWinner = async () => {
  const startOfThisMonth = new Date();
  startOfThisMonth.setUTCDate(1);
  startOfThisMonth.setUTCHours(0, 0, 0, 0);
  const startOfLastMonth = new Date(startOfThisMonth);
  startOfLastMonth.setUTCMonth(startOfLastMonth.getUTCMonth() - 1);

  const winners = await queryDocs({
    collection: "quotes",
    filters: [
      {
        field: "server_timestamp",
        op: ">=",
        value: startOfLastMonth.getTime(),
      },
      { field: "server_timestamp", op: "<", value: startOfThisMonth.getTime() },
    ],
    orderBy: [{ field: "like_counter", direction: "desc" }],
    limit: 1,
  });
  const winner = winners[0];
  if (!winner?.userID || typeof winner.userID !== "string") return;
  if (winner.is_featured !== true) {
    await setDocFields("quotes", winner.id, { is_featured: true });
    await emitDoc("quotes", winner.id);
  }
  const formattedDate = formattedUtcMonth(startOfLastMonth);
  const contest = await getRawDoc("quote_contests", formattedDate);
  if (contest) return;
  await setDocFields("quote_contests", formattedDate, {
    quoteID: winner.id,
    userID: winner.userID,
  });
  await incrementField("users_display_name", winner.userID, "karma", 50);
  await bumpRewards(winner.userID, "quote_contests_won_counter");
  await createNotification(
    "/quote-contest",
    "You have won a Quote Contest! +50 Karma Points",
    winner.userID
  );
};

export const onQuoteDeleted = async (quoteID: string) => {
  const likes = await getDb().collection("quote_likes").find({ quoteID }).toArray();
  for (const like of likes) await deleteDoc("quote_likes", String(like._id));
  await resolveQuoteReports(quoteID);
};

export const onQuoteLikeWrite = async (
  id: string,
  before: DocData | null,
  after: DocData | null
) => {
  const [quoteID, userID] = id.split("|||");
  if (Boolean(after?.liked) === Boolean(before?.liked)) return;
  await updateLikeCounter("quotes", quoteID, Boolean(after?.liked));
  if (!after) return;
  const quote = await getRawDoc("quotes", quoteID);
  if (!quote || quote.userID === userID) return;
  const hasLiked = Boolean(after?.liked);
  if (typeof quote.userID === "string") {
    if (hasLiked) await changeKarma(quote.userID, 2);
    else await changeKarma(quote.userID, -2);
    if (hasLiked) {
      const settings = await getRawDoc("users_settings", quote.userID);
      if (settings?.master_quote_like)
        await createNotification(
          "/quote-contest",
          "Someone has supported your quote! +2 Karma Points",
          quote.userID
        );
    }
  }
  if (before) return;
  if (typeof quote.userID === "string")
    await bumpRewards(quote.userID, "received_quote_supports_counter");
  await bumpRewards(userID, "created_quote_supports_counter");
};

export const onQuoteReportCreated = async (id: string) => {
  const [quoteID, userID] = id.split("|||");
  const quote = await getRawDoc("quotes", quoteID);
  await incrementField("quotes", quoteID, "report_counter", 1);
  if (typeof quote?.userID === "string") {
    await recordUserReport(userID, quote.userID, "quote");
    await setDocFields("admin_notifications", newId(), {
      quoteID,
      user_that_reported: userID,
      user_that_got_reported: quote.userID,
    });
  }
  if (!quote || (typeof quote.userID === "string" && (await isAccountBanned(quote.userID))))
    await resolveQuoteReports(quoteID);
};

export const onUsersInfoUpdate = async (
  userID: string,
  before: DocData | null,
  after: DocData | null
) => {
  const lastBirthday = after?.last_birthday;
  const previousBirthday = before?.last_birthday;
  if (!lastBirthday || lastBirthday === previousBirthday) return;
  if (
    previousBirthday &&
    Number(lastBirthday) - Number(previousBirthday) < 364 * 86400000
  )
    return;
  await createNotification(
    "/birthday-post",
    "From your friends at VWS, have an amazing Birthday!!! :)",
    userID
  );
};

export const onFollowingWrite = async (
  userID: string,
  followingUserID: string,
  following: boolean
) => {
  const currentTotal = Number((await readPath(`following_total/${userID}`)) || 0);
  if (following) {
    await writePath(`followers/${followingUserID}/${userID}`, true);
    await writePath(`following_total/${userID}`, currentTotal + 1);
    const vents = await queryDocs({
      collection: "vents",
      filters: [{ field: "userID", op: "==", value: followingUserID }],
      orderBy: [{ field: "server_timestamp", direction: "desc" }],
      limit: 5,
    });
    for (const vent of vents) {
      if (!vent?.id || vent.is_anonymous) continue;
      await writePath(`feed/${userID}/${vent.id}`, {
        server_timestamp: vent.server_timestamp,
        userID: vent.userID,
      });
    }
  } else {
    await writePath(`followers/${followingUserID}/${userID}`, null);
    await writePath(`following_total/${userID}`, currentTotal - 1);
    const feed = await getDb()
      .collection("feed")
      .find({ feedUserID: userID, userID: followingUserID })
      .toArray();
    for (const item of feed) await deleteDoc("feed", String(item._id));
  }
  await emitPath(`following/${userID}/${followingUserID}`, following);
  await emitPath(`feed/${userID}`, null);
};

export const deleteUserData = async (uid: string) => {
  const collections = [
    "chat_queue",
    "comment_likes",
    "quote_likes",
    "vent_likes",
    "comment_reports",
    "quote_reports",
    "vent_reports",
    "comments",
    "quotes",
    "vents",
    "questions",
    "notifications",
    "rewards",
  ];
  for (const collection of collections) {
    await getDb().collection(collection).deleteMany({ userID: uid });
  }

  const conversations = await getDb()
    .collection("conversations")
    .find({ members: uid })
    .toArray();
  for (const conversation of conversations) {
    const members = Array.isArray(conversation.members)
      ? conversation.members.filter((member) => member !== uid)
      : [];
    await getDb()
      .collection("conversations")
      .updateOne(
        { _id: conversation._id },
        { $set: { members }, $unset: { [uid]: "", isTyping: "" } }
      );
  }

  const invites = await getDb()
    .collection("invite_uid")
    .find({ primary_uid: uid })
    .toArray();
  for (const invite of invites) {
    await getDb()
      .collection("invited_users")
      .updateMany(
        { referral_secondary_uid: invite._id },
        { $set: { referral_secondary_uid: "deleted" } }
      );
    await deleteDoc("invite_uid", String(invite._id));
  }

  for (const collection of [
    "unread_conversations_count",
    "user_matches",
    "user_rewards",
    "user_vent_timeout",
    "users_display_name",
    "users_info",
    "users_settings",
    "status",
  ]) {
    await deleteDoc(collection, uid);
  }

  await getDb().collection("block_check_new").deleteMany({ userID: uid });
  await getDb().collection("following").deleteMany({ userID: uid });
  await getDb().collection("feed").deleteMany({ feedUserID: uid });
  await getDb()
    .collection("questions")
    .deleteMany({ $or: [{ userID: uid }, { profileUserID: uid }] });
};

export const runDocHooks = async (
  collection: string,
  id: string,
  before: DocData | null,
  after: DocData | null
) => {
  if (collection === "users_display_name" && after && !before) await newUserSetup(id);
  if (collection === "invited_users" && after && !before) await userWasInvited(id, after);
  if (collection === "vents" && after && !before) await onVentCreated(id, after);
  if (collection === "vents" && before && !after) await onVentDeleted(id);
  if (collection === "vent_likes") await onVentLikeWrite(id, before, after);
  if (collection === "vent_reports" && after && !before) await onVentReportCreated(id);
  if (collection === "comments" && after && !before) await onCommentCreated(id, after);
  if (collection === "comments" && before && !after) await onCommentDeleted(id, before);
  if (collection === "comment_likes") await onCommentLikeWrite(id, before, after);
  if (collection === "comment_reports" && after && !before)
    await onCommentReportCreated(id, after);
  if (collection === "conversations") await onConversationWrite(id, before, after);
  if (collection === "messages" && after && !before && after.conversationID)
    await onMessageCreated(String(after.conversationID), after);
  if (collection === "questions" && after && !before) await onQuestionCreated(id, after);
  if (collection === "questions" && before && after)
    await onQuestionUpdated(id, before, after);
  if (collection === "quotes" && after && !before) await onQuoteCreated(id, after);
  if (collection === "quotes" && before && !after) await onQuoteDeleted(id);
  if (collection === "quote_likes") await onQuoteLikeWrite(id, before, after);
  if (collection === "quote_reports" && after && !before) await onQuoteReportCreated(id);
  if (collection === "users_info") await onUsersInfoUpdate(id, before, after);
  if (collection === "user_rewards") await onUserRewardsWrite(id, before, after);
};
