import { connectMongo, getDb } from "./mongo";
import type { DocData } from "./types";

type StoredDoc = DocData & { _id: string };
import { banUser } from "./bans";
import { setDocFields } from "./docs";
import {
  contentAbuseKind,
  hasAbusiveName,
  isTrollReporter,
  isTrustedReporter,
  karmaToRestore,
  readKarma,
  shouldBanFarmAccount,
  type Actor,
  type ReportEvent,
} from "./moderation";

const protectedUserIDs = new Set(["5e33869b7c945900156e75e2"]);

const loadEnv = () => {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    process.loadEnvFile?.("../.env.local");
  }
};

const junkDomain = (email: string) => {
  const domain = String(email || "")
    .trim()
    .toLowerCase()
    .split("@")[1] || "";
  const tld = domain.split(".").pop() || "";
  return ["sdfg", "gsdf", "sdfgsdfg", "hsdf", "fsdgs", "sdfgsdf"].includes(tld);
};

const start = async () => {
  loadEnv();
  await connectMongo();
  const db = getDb();

  const existing = await db
    .collection<StoredDoc>("moderation_cleanup")
    .findOne({ _id: "abuse-2026-12-30" });
  if (existing?.finished) {
    console.log("cleanup already finished", existing);
    process.exit(0);
  }

  const [accounts, profiles, reports, vents, comments, quotes] = await Promise.all([
    db.collection("auth_users").find({}).toArray(),
    db.collection("users_display_name").find({}).toArray(),
    db.collection("admin_notifications").find({}).toArray(),
    db.collection("vents").find({}).project({ userID: 1, title: 1, description: 1 }).toArray(),
    db.collection("comments").find({}).project({ userID: 1, text: 1, comment: 1 }).toArray(),
    db.collection("quotes").find({}).project({ userID: 1, value: 1, quote: 1 }).toArray(),
  ]);

  const profileById = new Map(profiles.map((profile) => [String(profile._id), profile]));
  const posts = new Map<string, number>();
  const bump = (uid: string) => posts.set(uid, (posts.get(uid) || 0) + 1);
  const abuse = new Map<string, { severe: number; slur: number }>();
  const noteAbuse = (uid: string, text: string) => {
    const kind = contentAbuseKind(text);
    if (kind === "none") return;
    const current = abuse.get(uid) || { severe: 0, slur: 0 };
    if (kind === "severe") current.severe += 1;
    else current.slur += 1;
    abuse.set(uid, current);
  };

  for (const vent of vents) {
    if (!vent.userID) continue;
    bump(String(vent.userID));
    noteAbuse(String(vent.userID), String(vent.title || "") + " " + String(vent.description || ""));
  }
  for (const comment of comments) {
    if (!comment.userID) continue;
    bump(String(comment.userID));
    noteAbuse(String(comment.userID), String(comment.text || comment.comment || ""));
  }
  for (const quote of quotes) {
    if (!quote.userID) continue;
    bump(String(quote.userID));
    noteAbuse(String(quote.userID), String(quote.value || quote.quote || ""));
  }

  const reportsFiled = new Map<string, number>();
  const events: ReportEvent[] = [];
  for (const report of reports) {
    const reporterUserID = String(report.user_that_reported || "");
    const reportedUserID = String(report.user_that_got_reported || "");
    if (!reporterUserID || !reportedUserID) continue;
    events.push({ reporterUserID, reportedUserID });
    reportsFiled.set(reporterUserID, (reportsFiled.get(reporterUserID) || 0) + 1);
  }

  const actors = new Map<string, Actor>();
  for (const account of accounts) {
    const uid = String(account._id);
    const profile = profileById.get(uid);
    actors.set(uid, {
      uid,
      email: String(account.email || ""),
      displayName: String(profile?.displayName || account.displayName || ""),
      createdAt: Number(account.createdAt) || 0,
      emailVerified: Boolean(account.emailVerified),
      karma: readKarma(profile?.karma),
      posts: posts.get(uid) || 0,
      reportsFiled: reportsFiled.get(uid) || 0,
      ip: String(account.ip || ""),
      banned: Boolean(account.banned),
    });
  }

  const banIDs = new Set<string>();
  const banReasons = new Map<string, string[]>();
  for (const actor of actors.values()) {
    if (protectedUserIDs.has(actor.uid)) continue;
    const hits = abuse.get(actor.uid) || { severe: 0, slur: 0 };
    const reasons: string[] = [];
    if (shouldBanFarmAccount(actor)) reasons.push("farm");
    if (junkDomain(actor.email)) reasons.push("junk-domain");
    if (hasAbusiveName(actor.displayName)) reasons.push("abusive-name");
    if (hits.severe >= 1) reasons.push("severe-content");
    if (hits.slur >= 2) reasons.push("slur-content");
    if (reasons.length === 0) continue;
    banIDs.add(actor.uid);
    banReasons.set(actor.uid, reasons);
  }

  if (process.env.DRY_RUN === "1") {
    const preview = [...banIDs].map((uid) => {
      const actor = actors.get(uid);
      return {
        uid,
        name: actor?.displayName,
        email: actor?.email,
        posts: actor?.posts,
        reportsFiled: actor?.reportsFiled,
        reasons: banReasons.get(uid),
      };
    });
    const restorePreview = [];
    for (const uid of new Set(events.map((event) => event.reportedUserID))) {
      if (banIDs.has(uid) || protectedUserIDs.has(uid)) continue;
      const trollReporterIDs = new Set<string>();
      for (const event of events) {
        const actor = actors.get(event.reporterUserID);
        const reporterPosts = posts.get(event.reporterUserID) || 0;
        if (banIDs.has(event.reporterUserID) || isTrollReporter(actor, reporterPosts))
          trollReporterIDs.add(event.reporterUserID);
      }
      const amount = karmaToRestore(events, uid, trollReporterIDs, false);
      if (amount <= 0) continue;
      restorePreview.push({
        uid,
        name: profileById.get(uid)?.displayName,
        amount,
      });
    }
    const { writeFileSync } = await import("fs");
    writeFileSync(
      "/tmp/vws-cleanup-dry-run.json",
      JSON.stringify(
        {
          banCount: preview.length,
          restoreCount: restorePreview.length,
          bans: preview,
          restore: restorePreview.sort((a, b) => b.amount - a.amount),
        },
        null,
        2
      )
    );
    console.log("dry run", preview.length, restorePreview.length);
    process.exit(0);
  }

  const trollReporterIDs = new Set<string>();
  for (const event of events) {
    const actor = actors.get(event.reporterUserID);
    const reporterPosts = posts.get(event.reporterUserID) || 0;
    if (banIDs.has(event.reporterUserID) || isTrollReporter(actor, reporterPosts))
      trollReporterIDs.add(event.reporterUserID);
  }

  let banned = 0;
  for (const uid of banIDs) {
    await banUser(uid);
    banned += 1;
  }

  const restored: Array<{ uid: string; amount: number; karma: number }> = [];
  const reportedIDs = new Set(events.map((event) => event.reportedUserID));
  for (const uid of reportedIDs) {
    if (banIDs.has(uid) || protectedUserIDs.has(uid)) continue;
    const profile = profileById.get(uid);
    if (profile?.karma_restored_troll) continue;
    const amount = karmaToRestore(events, uid, trollReporterIDs, false);
    if (amount <= 0) continue;
    const nextKarma = readKarma(profile?.karma) + amount;
    await db.collection<StoredDoc>("users_display_name").updateOne(
      { _id: uid },
      { $set: { karma: nextKarma, karma_restored_troll: amount } },
      { upsert: true }
    );
    restored.push({ uid, amount, karma: nextKarma });
  }

  let backfilled = 0;
  for (const event of events) {
    const reportID = event.reportedUserID + "|||" + event.reporterUserID;
    const reporter = actors.get(event.reporterUserID);
    const reporterTrusted = reporter
      ? isTrustedReporter(
          { ...reporter, banned: banIDs.has(reporter.uid) || reporter.banned },
          Date.now()
        )
      : false;
    await setDocFields("user_reports", reportID, {
      reportedUserID: event.reportedUserID,
      reporterUserID: event.reporterUserID,
      reporterKarma: reporter?.karma || 0,
      reporterTrusted,
      source: "cleanup",
      server_timestamp: Date.now(),
    });
    backfilled += 1;
  }

  const summary = {
    finished: true,
    banned,
    restoredUsers: restored.length,
    restoredKarma: restored.reduce((sum, row) => sum + row.amount, 0),
    trollReporters: trollReporterIDs.size,
    backfilled,
    banIDs: [...banIDs],
    restored,
    server_timestamp: Date.now(),
  };
  await db.collection<StoredDoc>("moderation_cleanup").updateOne(
    { _id: "abuse-2026-12-30" },
    { $set: summary },
    { upsert: true }
  );
  console.log(
    JSON.stringify(
      {
        banned: summary.banned,
        restoredUsers: summary.restoredUsers,
        restoredKarma: summary.restoredKarma,
        trollReporters: summary.trollReporters,
        backfilled: summary.backfilled,
      },
      null,
      2
    )
  );
  process.exit(0);
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
