import { MongoClient, type Db } from "mongodb";

let db: Db | undefined;
let client: MongoClient | undefined;

export const getDb = () => {
  if (!db) throw new Error("MongoDB is not connected");
  return db;
};

export const connectMongo = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing");

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(process.env.MONGODB_DB || "vws");
  await ensureIndexes(db);
  return db;
};

const ensureIndexes = async (database: Db) => {
  await Promise.all([
    database.collection("vents").createIndex({ server_timestamp: -1 }),
    database.collection("vents").createIndex({ userID: 1, server_timestamp: -1 }),
    database.collection("vents").createIndex({ new_tags: 1, server_timestamp: -1 }),
    database.collection("vents").createIndex({ title: 1 }),
    database.collection("comments").createIndex({ ventID: 1, server_timestamp: -1 }),
    database.collection("comments").createIndex({ ventID: 1, like_counter: -1 }),
    database.collection("comments").createIndex({ userID: 1, server_timestamp: -1 }),
    database.collection("questions").createIndex({ profileUserID: 1, server_timestamp: -1 }),
    database
      .collection("questions")
      .createIndex({ profileUserID: 1, answered: 1, answered_timestamp: -1 }),
    database.collection("conversations").createIndex({ members: 1, last_updated: -1 }),
    database.collection("messages").createIndex({ conversationID: 1, server_timestamp: -1 }),
    database.collection("notifications").createIndex({ userID: 1, server_timestamp: -1 }),
    database.collection("quotes").createIndex({ formatted_date: 1, like_counter: -1 }),
    database.collection("quotes").createIndex({ userID: 1, formatted_date: 1 }),
    database.collection("quotes").createIndex({ is_featured: 1, server_timestamp: -1 }),
    database.collection("quotes").createIndex({ server_timestamp: -1, like_counter: -1 }),
    database.collection("quotes").createIndex({ userID: 1, server_timestamp: -1 }),
    database.collection("rewards").createIndex({ userID: 1, server_timestamp: -1 }),
    database.collection("users_display_name").createIndex({ displayName: 1 }),
    database.collection("chat_queue").createIndex({ server_timestamp: 1 }),
    database.collection("user_reports").createIndex({ reportedUserID: 1 }),
    database.collection("user_reports").createIndex({ reporterUserID: 1 }),
    database.collection("invite_uid").createIndex({ primary_uid: 1 }),
    database.collection("vent_likes").createIndex({ ventID: 1, liked: 1 }),
    database.collection("comment_likes").createIndex({ commentID: 1, liked: 1 }),
    database.collection("quote_likes").createIndex({ quoteID: 1, liked: 1 }),
    database.collection("vent_reports").createIndex({ ventID: 1 }),
    database.collection("comment_reports").createIndex({ commentID: 1 }),
    database.collection("quote_reports").createIndex({ quoteID: 1 }),
    database.collection("status").createIndex({ state: 1 }),
    database.collection("status").createIndex({ state: 1, index: -1 }),
    database.collection("feed").createIndex({ feedUserID: 1, server_timestamp: 1 }),
    database.collection("following").createIndex({ userID: 1 }),
    database.collection("followers").createIndex({ userID: 1 }),
    database.collection("block_check_new").createIndex({ userID: 1 }),
    database.collection("is_typing").createIndex({ conversationID: 1 }),
    database.collection("muted").createIndex({ conversationID: 1, userID: 1 }),
  ]);
};
