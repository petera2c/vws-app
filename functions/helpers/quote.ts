const admin = require("firebase-admin");
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import type {
  EventContext,
  FirestoreChange,
  QueryDocumentSnapshot,
} from "../firebaseTypes";
const moment = require("moment-timezone");

const { calculateKarmaUserCanStrip, updateLikeCounter } = require("./util");
const { createNotification } = require("./notification");

const newQuoteListener = async (doc: QueryDocumentSnapshot) => {
  const quote = { id: doc.id, userID: doc.get("userID") };

  const todaysFormattedDate = new moment(
    admin.firestore.Timestamp.now().toMillis()
  ).format("MM-DD-YYYY");

  const userQuotesTodaySnapshot = await admin
    .firestore()
    .collection("quotes")
    .where("userID", "==", quote.userID)
    .where("formatted_date", "==", todaysFormattedDate)
    .get();

  if (userQuotesTodaySnapshot.docs && userQuotesTodaySnapshot.docs.length > 0)
    return await admin.firestore().collection("quotes").doc(quote.id).delete();
  else {
    await admin
      .firestore()
      .collection("user_rewards")
      .doc(quote.userID)
      .update({
        created_quotes_counter: admin.firestore.FieldValue.increment(1),
      });

    await admin.firestore().collection("quotes").doc(quote.id).update({
      formatted_date: todaysFormattedDate,
      like_counter: 0,
      server_timestamp: admin.firestore.Timestamp.now().toMillis(),
    });

    await notifyQuoteContestWinner();
  }
};

const newQuoteReportListener = async (doc: QueryDocumentSnapshot) => {
  const quoteID = doc.id.split("|||")[0];
  const userID = doc.id.split("|||")[1];

  await admin
    .firestore()
    .collection("quotes")
    .doc(quoteID)
    .update({
      report_counter: admin.firestore.FieldValue.increment(1),
    });

  const quoteDoc = await admin
    .firestore()
    .collection("quotes")
    .doc(quoteID)
    .get();

  const usereBasicInfoDoc = await admin
    .firestore()
    .collection("users_display_name")
    .doc(userID)
    .get();
  const karmaUserCanStrip = calculateKarmaUserCanStrip(
    usereBasicInfoDoc.data()
  );

  await admin
    .firestore()
    .collection("users_display_name")
    .doc(quoteDoc.data().userID)
    .set(
      {
        karma: admin.firestore.FieldValue.increment(-karmaUserCanStrip),
      },
      { merge: true }
    );

  await admin.firestore().collection("admin_notifications").add({
    quoteID,
    user_that_reported: userID,
    user_that_got_reported: quoteDoc.data().userID,
  });
};

const notifyQuoteContestWinner = async () => {
  const db = getFirestore();
  const startOfToday = moment.utc().startOf("day");

  const previousQuotesSnapshot = await db
    .collection("quotes")
    .where("server_timestamp", ">=", startOfToday.clone().subtract(7, "days").valueOf())
    .where("server_timestamp", "<", startOfToday.valueOf())
    .orderBy("server_timestamp", "desc")
    .limit(1)
    .get();

  const formattedDate = previousQuotesSnapshot.docs[0]?.get("formatted_date");
  if (!formattedDate) return;

  const contestRef = db.collection("quote_contests").doc(formattedDate);
  const winnerQuery = db
    .collection("quotes")
    .where("formatted_date", "==", formattedDate)
    .orderBy("like_counter", "desc")
    .limit(1);

  const winnerUserID = await db.runTransaction(async (transaction) => {
    const contestDoc = await transaction.get(contestRef);
    if (contestDoc.exists) return;

    const quotesSnapshot = await transaction.get(winnerQuery);
    const winnerDoc = quotesSnapshot.docs[0];
    const userID = winnerDoc?.get("userID");
    if (!userID) return;

    transaction.set(contestRef, { quoteID: winnerDoc.id, userID });
    transaction.set(
      db.collection("users_display_name").doc(userID),
      { karma: FieldValue.increment(50) },
      { merge: true }
    );
    transaction.set(
      db.collection("user_rewards").doc(userID),
      { quote_contests_won_counter: FieldValue.increment(1) },
      { merge: true }
    );
    return userID;
  });

  if (winnerUserID)
    await createNotification(
      undefined,
      "/quote-contest",
      "You have won a Quote Contest! +50 Karma Points",
      winnerUserID
    );
};

const quoteDeleteListener = async (doc: QueryDocumentSnapshot) => {
  const quoteLikesSnapshot = await admin
    .firestore()
    .collection("quote_likes")
    .where("quoteID", "==", doc.id)
    .get();

  if (quoteLikesSnapshot.docs)
    for (let index in quoteLikesSnapshot.docs) {
      admin
        .firestore()
        .collection("quote_likes")
        .doc(quoteLikesSnapshot.docs[index].id)
        .delete();
    }
};

const quoteLikeListener = async (
  change: FirestoreChange,
  context: EventContext
) => {
  const { quoteIDuserID } = context.params;
  const quoteIDuserIDArray = quoteIDuserID.split("|||");

  const hasLiked = Boolean(change.after.data()?.liked);
  const hadLiked = Boolean(change.before.data()?.liked);

  if (hasLiked === hadLiked) return;

  await updateLikeCounter(
    "quotes",
    quoteIDuserIDArray[0],
    "quote_likes",
    "quoteID"
  );

  if (change.before.data()) return;

  const quoteDoc = await admin
    .firestore()
    .collection("quotes")
    .doc(quoteIDuserIDArray[0])
    .get();

  const quote = { id: quoteDoc.id, ...quoteDoc.data() };

  // If user liked their own quote do not notify or give karma
  if (quote.userID == quoteIDuserIDArray[1]) return;

  await admin
    .firestore()
    .collection("user_rewards")
    .doc(quote.userID)
    .update({
      received_quote_supports_counter: admin.firestore.FieldValue.increment(1),
    });
  await admin
    .firestore()
    .collection("user_rewards")
    .doc(quoteIDuserIDArray[1])
    .update({
      created_quote_supports_counter: admin.firestore.FieldValue.increment(1),
    });

  // Give +2 to the user that received the upvote
  if (quote.userID)
    await admin
      .firestore()
      .collection("users_display_name")
      .doc(quote.userID)
      .set(
        {
          karma: admin.firestore.FieldValue.increment(2),
        },
        { merge: true }
      );

  const userSettingsDoc = await admin
    .firestore()
    .collection("users_settings")
    .doc(quote.userID)
    .get();

  if (userSettingsDoc.data() && userSettingsDoc.data().master_quote_like)
    createNotification(
      false,
      "/quote-contest",
      "Someone has supported your quote! +4 Karma Points",
      quote.userID
    );
};

module.exports = {
  newQuoteListener,
  newQuoteReportListener,
  quoteDeleteListener,
  quoteLikeListener,
};
