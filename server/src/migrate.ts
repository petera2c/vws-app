import { initializeApp, applicationDefault, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getDatabase } from "firebase-admin/database";
import { connectMongo, getDb } from "./mongo";
import { setDocFields } from "./docs";

const collections = [
  "admin_notifications",
  "chat_queue",
  "comment_likes",
  "comment_reports",
  "comments",
  "conversations",
  "invite_uid",
  "invited_users",
  "notifications",
  "quote_contests",
  "quote_likes",
  "quote_reports",
  "quotes",
  "rewards",
  "total_users_online",
  "unread_conversations_count",
  "user_matches",
  "user_rewards",
  "user_subscription",
  "user_vent_timeout",
  "users",
  "users_display_name",
  "users_info",
  "users_settings",
  "vent_likes",
  "vent_reports",
  "vent_tags",
  "vents",
];

const copyCollection = async (name: string) => {
  const snapshot = await getFirestore().collection(name).get();
  let count = 0;
  for (const doc of snapshot.docs) {
    await setDocFields(name, doc.id, doc.data());
    count++;
  }
  console.log(name, count);
};

const copyMessages = async () => {
  const conversations = await getFirestore().collection("conversations").get();
  let count = 0;
  for (const conversation of conversations.docs) {
    const messages = await getFirestore()
      .collection("conversation_extra_data")
      .doc(conversation.id)
      .collection("messages")
      .get();
    for (const message of messages.docs) {
      await setDocFields("messages", message.id, {
        ...message.data(),
        conversationID: conversation.id,
      });
      count++;
    }
  }
  console.log("messages", count);
};

const copyRtdb = async () => {
  const db = getDatabase();

  const status = (await db.ref("status").once("value")).val() || {};
  for (const [uid, value] of Object.entries(status)) {
    await setDocFields("status", uid, value as Record<string, unknown>);
  }

  const following = (await db.ref("following").once("value")).val() || {};
  for (const [uid, follows] of Object.entries(following)) {
    for (const followingUserID of Object.keys((follows as Record<string, unknown>) || {})) {
      await setDocFields("following", `${uid}|||${followingUserID}`, {
        userID: uid,
        followingUserID,
      });
    }
  }

  const followers = (await db.ref("followers").once("value")).val() || {};
  for (const [uid, fans] of Object.entries(followers)) {
    for (const followerUserID of Object.keys((fans as Record<string, unknown>) || {})) {
      await setDocFields("followers", `${uid}|||${followerUserID}`, {
        userID: uid,
        followerUserID,
      });
    }
  }

  const followingTotal = (await db.ref("following_total").once("value")).val() || {};
  for (const [uid, value] of Object.entries(followingTotal)) {
    await setDocFields("following_total", uid, { value });
  }

  const feed = (await db.ref("feed").once("value")).val() || {};
  for (const [uid, vents] of Object.entries(feed)) {
    for (const [ventID, value] of Object.entries((vents as Record<string, unknown>) || {})) {
      await setDocFields("feed", `${uid}|||${ventID}`, {
        ...(value as Record<string, unknown>),
        feedUserID: uid,
        ventID,
      });
    }
  }

  const blocks = (await db.ref("block_check_new").once("value")).val() || {};
  for (const [uid, blocked] of Object.entries(blocks)) {
    for (const blockedUserID of Object.keys((blocked as Record<string, unknown>) || {})) {
      await setDocFields("block_check_new", `${uid}|||${blockedUserID}`, {
        userID: uid,
        blockedUserID,
      });
    }
  }

  const muted = (await db.ref("muted").once("value")).val() || {};
  for (const [conversationID, users] of Object.entries(muted)) {
    for (const [userID, value] of Object.entries((users as Record<string, unknown>) || {})) {
      await setDocFields("muted", `${conversationID}|||${userID}`, {
        conversationID,
        userID,
        value,
      });
    }
  }

  console.log("realtime database copied");
};

const start = async () => {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    process.loadEnvFile?.("../.env.local");
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    initializeApp({
      credential: applicationDefault(),
      databaseURL: "https://vent-with-strangers-2acc6.firebaseio.com",
      projectId: "vent-with-strangers-2acc6",
    });
  } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    initializeApp({
      credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
      databaseURL: "https://vent-with-strangers-2acc6.firebaseio.com",
      projectId: "vent-with-strangers-2acc6",
    });
  } else {
    throw new Error(
      "Set GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT before migrating"
    );
  }

  await connectMongo();
  for (const name of collections) await copyCollection(name);
  await copyMessages();
  await copyRtdb();
  console.log("done", await getDb().listCollections().toArray());
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
