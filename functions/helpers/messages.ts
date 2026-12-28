const admin = require("firebase-admin");
import type { EventContext, QueryDocumentSnapshot } from "../firebaseTypes";

const messagesListener = async (
  messageDoc: QueryDocumentSnapshot,
  context: EventContext
) => {
  const { conversationID } = context.params;

  if (messageDoc.data().is_notice) return;

  const conversationDoc = await admin
    .firestore()
    .collection("conversations")
    .doc(conversationID)
    .get();

  if (!conversationDoc || !conversationDoc.data()) {
    return "";
  }

  let conversation = conversationDoc.data();
  for (let index in conversation.members) {
    if (messageDoc.data().userID !== conversation.members[index]) {
      const isMutedSnapshot = await admin
        .database()
        .ref("muted/" + conversationDoc.id + "/" + conversation.members[index])
        .once("value");

      if (isMutedSnapshot.val()) continue;

      conversation[conversation.members[index]] = false;
      await admin
        .firestore()
        .collection("unread_conversations_count")
        .doc(conversation.members[index])
        .set({ count: admin.firestore.FieldValue.increment(1) });
    }
  }

  conversation.last_updated = admin.firestore.Timestamp.now().toMillis();
  conversation.last_message = messageDoc.data().body;

  await admin
    .firestore()
    .collection("conversations")
    .doc(conversationID)
    .set(conversation);
};

module.exports = { messagesListener };
