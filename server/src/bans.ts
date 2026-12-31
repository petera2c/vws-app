import { cleanIp, isPrivateIp } from "./accountOrigin";
import { findAccountById, updateAccount } from "./authUsers";
import { getRawDoc, incrementField, queryDocs, setDocFields } from "./docs";
import {
  hasAbusiveContent,
  hasAbusiveName,
  independentTrustedReporterCount,
  isTrustedReporter,
  karmaPenaltyPerReport,
  readKarma,
  shouldBanReportedUser,
  shouldBanReporter,
  type Actor,
} from "./moderation";
import { getDb } from "./mongo";
import { emitDoc } from "./realtime";
import { resolveAuthorReports } from "./resolveReports";

let onUserBanned: ((uid: string) => void) | undefined;

export const setOnUserBanned = (handler: (uid: string) => void) => {
  onUserBanned = handler;
};

export const isAccountBanned = async (uid: string) => {
  const account = await findAccountById(uid);
  return Boolean(account?.banned);
};

export const isIpBanned = async (ip: string) => {
  const cleaned = cleanIp(ip);
  if (!cleaned || isPrivateIp(cleaned)) return false;
  return Boolean(await getRawDoc("banned_ips", cleaned));
};

const banIp = async (ip: string | undefined, userID: string) => {
  if (!ip) return;
  const cleaned = cleanIp(ip);
  if (!cleaned || isPrivateIp(cleaned)) return;
  await setDocFields("banned_ips", cleaned, {
    server_timestamp: Date.now(),
    userID,
  });
};

export const banUser = async (uid: string, currentIp?: string) => {
  const account = await findAccountById(uid);
  if (!account || account.banned) return;
  await updateAccount(uid, { banned: true });
  await banIp(account.ip, uid);
  await banIp(currentIp, uid);
  await resolveAuthorReports(uid);
  onUserBanned?.(uid);
};

const countPosts = async (uid: string) => {
  const db = getDb();
  const [vents, comments, quotes] = await Promise.all([
    db.collection("vents").countDocuments({ userID: uid }),
    db.collection("comments").countDocuments({ userID: uid }),
    db.collection("quotes").countDocuments({ userID: uid }),
  ]);
  return vents + comments + quotes;
};

export const loadActor = async (uid: string): Promise<Actor> => {
  const [account, info, posts, reportsFiled] = await Promise.all([
    findAccountById(uid),
    getRawDoc("users_display_name", uid),
    countPosts(uid),
    getDb().collection("user_reports").countDocuments({ reporterUserID: uid }),
  ]);
  return {
    uid,
    email: account?.email || "",
    displayName: String(info?.displayName || account?.displayName || ""),
    createdAt: account?.createdAt || 0,
    emailVerified: Boolean(account?.emailVerified),
    karma: readKarma(info?.karma),
    posts,
    reportsFiled,
    ip: account?.ip || "",
    banned: Boolean(account?.banned),
  };
};

const userHasAbusiveContent = async (uid: string) => {
  const info = await getRawDoc("users_display_name", uid);
  if (hasAbusiveName(String(info?.displayName || ""))) return true;
  const db = getDb();
  const [vents, comments, quotes] = await Promise.all([
    db
      .collection("vents")
      .find({ userID: uid })
      .project({ title: 1, description: 1 })
      .toArray(),
    db.collection("comments").find({ userID: uid }).project({ text: 1, comment: 1 }).toArray(),
    db.collection("quotes").find({ userID: uid }).project({ value: 1, quote: 1 }).toArray(),
  ]);
  for (const vent of vents) {
    if (hasAbusiveContent(String(vent.title || "") + " " + String(vent.description || "")))
      return true;
  }
  for (const comment of comments) {
    if (hasAbusiveContent(String(comment.text || comment.comment || ""))) return true;
  }
  for (const quote of quotes) {
    if (hasAbusiveContent(String(quote.value || quote.quote || ""))) return true;
  }
  return false;
};

const targetsByReporter = async (reporterIDs: string[]) => {
  const targets = new Map<string, Set<string>>();
  if (reporterIDs.length === 0) return targets;
  const reports = await getDb()
    .collection("user_reports")
    .find({ reporterUserID: { $in: reporterIDs } })
    .project({ reporterUserID: 1, reportedUserID: 1 })
    .toArray();
  for (const report of reports) {
    const reporterUserID = String(report.reporterUserID || "");
    const reportedUserID = String(report.reportedUserID || "");
    if (!reporterUserID || !reportedUserID) continue;
    if (!targets.has(reporterUserID)) targets.set(reporterUserID, new Set());
    targets.get(reporterUserID)?.add(reportedUserID);
  }
  return targets;
};

export const recordUserReport = async (
  reporterUserID: string,
  reportedUserID: string,
  source: string,
  reportedIp?: string
) => {
  if (!reporterUserID || !reportedUserID || reporterUserID === reportedUserID)
    return;
  if (await isAccountBanned(reportedUserID)) return;

  const reportID = reportedUserID + "|||" + reporterUserID;
  if (await getRawDoc("user_reports", reportID)) return;

  const reporter = await loadActor(reporterUserID);
  const reporterKarma = reporter.karma;
  const trusted = isTrustedReporter(reporter, Date.now());

  await setDocFields("user_reports", reportID, {
    reportedUserID,
    reporterKarma,
    reporterUserID,
    reporterTrusted: trusted,
    server_timestamp: Date.now(),
    source,
  });

  if (trusted) {
    await incrementField(
      "users_display_name",
      reportedUserID,
      "karma",
      -karmaPenaltyPerReport
    );
    await emitDoc("users_display_name", reportedUserID);
  }

  if (shouldBanReporter({ ...reporter, reportsFiled: reporter.reportsFiled + 1 }))
    await banUser(reporterUserID);

  if (await userHasAbusiveContent(reportedUserID)) {
    await banUser(reportedUserID, reportedIp);
    return;
  }

  const reports = await queryDocs({
    collection: "user_reports",
    filters: [{ field: "reportedUserID", op: "==", value: reportedUserID }],
  });
  const reporterIDs = [
    ...new Set(
      reports
        .map((report) => String(report.reporterUserID || ""))
        .filter(Boolean)
    ),
  ];
  const reporters = await Promise.all(reporterIDs.map((uid) => loadActor(uid)));
  const independent = independentTrustedReporterCount(
    reporters,
    await targetsByReporter(reporterIDs),
    Date.now()
  );
  if (shouldBanReportedUser(independent, false))
    await banUser(reportedUserID, reportedIp);
};
