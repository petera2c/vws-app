const functions = require("firebase-functions/v1");
import type { Request, Response } from "./firebaseTypes";
const admin = require("firebase-admin");

admin.initializeApp();

const express = require("express");
const app = express();

const fs = require("fs");
const path = require("path");

const {
  commentLikeListener,
  newCommentListener,
  commentDeleteListener,
  newCommentReportListener,
} = require("./helpers/comment");
const {
  chatQueueListener,
  conversationUpdateListener,
} = require("./helpers/conversation");
const { updateFeedAndFollowers } = require("./helpers/feed");
const { messagesListener } = require("./helpers/messages");
const {
  newQuoteListener,
  newQuoteReportListener,
  notifyQuoteContestWinner,
  quoteDeleteListener,
  quoteLikeListener,
} = require("./helpers/quote");
const { createProxy, createSitemap } = require("./helpers/sitemap");
const { subscribeToPlan } = require("./helpers/subscribe");
const {
  checkForBirthdays,
  newUserSetup,
  sendCheckUpEmail,
  signPeopleOut,
  userDelete,
  userRewardsListener,
  userWasInvited,
} = require("./helpers/user");
const {
  getMetaInformation,
  updateTotalUsersOnline,
} = require("./helpers/util");
const {
  decreaseTrendingScore,
  newVentLikeListener,
  newVentListener,
  newVentReportListener,
  ventDeleteListener,
} = require("./helpers/vent");

process.setMaxListeners(0);

exports.newUserSetup = functions.auth.user().onCreate(newUserSetup);
exports.userDelete = functions.auth.user().onDelete(userDelete);
exports.userWasInvited = functions.firestore
  .document("/invited_users/{secondUID}")
  .onCreate(userWasInvited);

exports.chatQueueListener = functions.firestore
  .document("/chat_queue/{userID}")
  .onWrite(chatQueueListener);

exports.commentLikeListener = functions.firestore
  .document("/comment_likes/{commentIDUserID}")
  .onWrite(commentLikeListener);
exports.newCommentListener = functions.firestore
  .document("/comments/{commentID}")
  .onCreate(newCommentListener);
exports.commentDeleteListener = functions.firestore
  .document("/comments/{commentID}")
  .onDelete(commentDeleteListener);
exports.newCommentReportListener = functions.firestore
  .document("/comment_reports/{commentIDUserID}")
  .onCreate(newCommentReportListener);

exports.conversationUpdateListener = functions.firestore
  .document("/conversations/{conversationID}")
  .onWrite(conversationUpdateListener);
exports.messagesListener = functions.firestore
  .document("/conversation_extra_data/{conversationID}/messages/{messageID}")
  .onCreate(messagesListener);

exports.newQuoteListener = functions.firestore
  .document("/quotes/{quoteID}")
  .onCreate(newQuoteListener);
exports.newQuoteReportListener = functions.firestore
  .document("/quote_reports/{quoteIDuserID}")
  .onCreate(newQuoteReportListener);
exports.quoteDeleteListener = functions.firestore
  .document("/quotes/{quoteID}")
  .onDelete(quoteDeleteListener);
exports.quoteLikeListener = functions.firestore
  .document("/quote_likes/{quoteIDuserID}")
  .onWrite(quoteLikeListener);

exports.userRewardsListener = functions.firestore
  .document("/user_rewards/{userID}")
  .onWrite(userRewardsListener);

exports.newVentLikeListener = functions.firestore
  .document("/vent_likes/{ventIDuserID}")
  .onWrite(newVentLikeListener);
exports.newVentReportListener = functions.firestore
  .document("/vent_reports/{ventIDuserID}")
  .onCreate(newVentReportListener);
exports.newVentListener = functions.firestore
  .document("/vents/{ventID}")
  .onCreate(newVentListener);
exports.ventDeleteListener = functions.firestore
  .document("/vents/{ventID}")
  .onDelete(ventDeleteListener);

exports.onlineStatusListener = functions.database
  .ref("/status/{userID}/state")
  .onWrite(updateTotalUsersOnline);
exports.followingListener = functions.database
  .ref("/following/{userID}/{followingUserID}")
  .onWrite(updateFeedAndFollowers);

exports.cronBirthdayNotification = functions.pubsub
  .schedule("0 4 * * *")
  .onRun(async () => checkForBirthdays());
exports.cronCheckUpEmail = functions.pubsub
  .schedule("0 16 * * *")
  .onRun(sendCheckUpEmail);
exports.cronDecreaseTrendingScore = functions.pubsub
  .schedule("0 * * * *")
  .onRun(async () =>
    decreaseTrendingScore("trending_score", (trendingScore: number) => {
      return Math.round(trendingScore * 0.05) + 1;
    })
  );
exports.cronDecreaseTrendingScoreDay = functions.pubsub
  .schedule("0 * * * *")
  .onRun(async () =>
    decreaseTrendingScore("trending_score_day", (trendingScore: number) => {
      return Math.round(trendingScore * 0.1) + 2;
    })
  );
exports.cronDecreaseTrendingScoreWeek = functions.pubsub
  .schedule("0 * * * *")
  .onRun(async () =>
    decreaseTrendingScore("trending_score_week", (trendingScore: number) => {
      return Math.round(trendingScore * 0.01) + 1;
    })
  );
exports.cronDecreaseTrendingScoreMonth = functions.pubsub
  .schedule("0 8 * * *")
  .onRun(async () =>
    decreaseTrendingScore("trending_score_month", (trendingScore: number) => {
      return Math.round(trendingScore * 0.05) + 1;
    })
  );
exports.cronNotifyQuoteContestWinner = functions.pubsub
  .schedule("2 16 * * *")
  .onRun(async () => notifyQuoteContestWinner());
exports.cronSignPeopleOut = functions.pubsub
  .schedule("0 * * * *")
  .onRun(async () => signPeopleOut());
exports.cronUpdateSitemap = functions.pubsub
  .schedule("1 16 * * *")
  .onRun(async () => createSitemap());

const injectMetaData = (req: Request, res: Response) => {
  const filePath = path.resolve(__dirname, "./build/index.html");

  fs.readFile(filePath, "utf8", (err: NodeJS.ErrnoException | null, data: string) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Unable to load the app.");
    }

    getMetaInformation(
      req.originalUrl,
      (
        metaObj: { description: string; keywords: string; title: string },
        foundPage: boolean,
        vent?: { id?: string; title?: string }
      ) => {
      const { description, keywords, title } = metaObj;
      const escapeHtml = (value: string) =>
        String(value || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");

      data = data.replace(
        /Vent online with strangers. VWS is a site where you can make friends and get help on your specific situation all for free. Our site is 100% anonymous./g,
        escapeHtml(description)
      );
      data = data.replace(
        /vent to someone,vent app,I need to vent,anonymous chat,talk to strangers, chat rooms, chat with strangers/g,
        escapeHtml(keywords)
      );
      data = data.replace(
        /Vent and Chat Anonymously With Strangers/g,
        escapeHtml(title)
      );

      res.set(
        "Cache-Control",
        "public, max-age=600, s-maxage=1200"
      );
      if (vent)
        data = data.replace(
          /vent-data-example/g,
          JSON.stringify(vent).replace(/"/g, "&quot;")
        );
      if (foundPage) res.send(data);
      else res.status(404).send(data);
    });
  });
};
app.use(express.json());
app.post("/subscribe", subscribeToPlan);
app.get("/sitemap.xml", createProxy);
app.get("/sitemapurls.xml", createProxy);

app.get("/", async (req: Request, res: Response) => {
  return injectMetaData(req, res);
});
app.get("*", async (req: Request, res: Response) => {
  return injectMetaData(req, res);
});

exports.app = functions.https.onRequest(app);
