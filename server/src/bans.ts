import { cleanIp, isPrivateIp } from "./accountOrigin";
import { findAccountById, updateAccount } from "./authUsers";
import { getRawDoc, queryDocs, setDocFields } from "./docs";

const highKarma = 50;
const highKarmaReportsToBan = 2;
const reportsToBan = 3;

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
  onUserBanned?.(uid);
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

  const reporterInfo = await getRawDoc("users_display_name", reporterUserID);
  let reporterKarma = 0;
  if (reporterInfo && typeof reporterInfo.karma === "number")
    reporterKarma = reporterInfo.karma;

  await setDocFields("user_reports", reportID, {
    reportedUserID,
    reporterKarma,
    reporterUserID,
    server_timestamp: Date.now(),
    source,
  });

  const reports = await queryDocs({
    collection: "user_reports",
    filters: [{ field: "reportedUserID", op: "==", value: reportedUserID }],
  });

  let highKarmaReports = 0;
  for (const report of reports) {
    if (typeof report.reporterKarma === "number" && report.reporterKarma >= highKarma)
      highKarmaReports += 1;
  }

  if (highKarmaReports >= highKarmaReportsToBan || reports.length >= reportsToBan)
    await banUser(reportedUserID, reportedIp);
};
