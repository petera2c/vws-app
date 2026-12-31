export const karmaPenaltyPerReport = 30;
export const trustedReporterAgeMs = 7 * 24 * 60 * 60 * 1000;
export const trustedReporterPosts = 5;
export const trustedReportersToBan = 3;
export const reportSpamCount = 8;
export const reportSpamMaxPosts = 3;
export const clusterTargetOverlap = 0.6;
export const clusterMinSharedTargets = 3;

const disposableDomains = new Set([
  "moosbay.com",
  "gufum.com",
  "milkgitter.com",
  "cazlv.com",
  "cazlq.com",
  "cazlg.com",
  "cwmxc.com",
  "viicard.com",
  "zslsz.com",
  "klblogs.com",
  "tipent.com",
  "crankymonkey.info",
  "sharklasers.com",
  "yopmail.com",
  "guerrillamail.com",
  "mailinator.com",
  "tempmail.com",
  "trashmail.com",
  "10minutemail.com",
  "guerrillamailblock.com",
  "grr.la",
  "guerrillamail.info",
  "spam4.me",
  "pokemail.net",
  "maildrop.cc",
  "discard.email",
  "mailnesia.com",
  "temp-mail.org",
  "throwawaymail.com",
  "getnada.com",
  "emailondeck.com",
  "fakeinbox.com",
  "mintemail.com",
  "mytemp.email",
  "tmpmail.org",
  "moakt.com",
  "dispostable.com",
  "mailcatch.com",
  "trash-mail.com",
  "tempr.email",
]);

const farmEmailPattern =
  /(carlsson|larsson|andersson|ivarsson|hansson|holmberg)/i;

const abusiveNamePattern =
  /\b(nigg(?:er|a)|faggot|retard|kike|tranny|beaner|rape)\b|electricnigg|racistnigg|likesrape/i;

const attackPhrasePattern =
  /\b(kill yourselves|kill yourself|kill urself|hang yourself|kys)\b/i;

const directedAttackPattern =
  /\b(you should kill yourself|fuck you[, ]+kill yourself|go kill yourself|just kill yourself|kill yourself you|hang yourself because|kill urself|kill yourselves)\b/i;

const preventionPattern =
  /\b(don'?t|do not|do no|never|please|pls|plz|no need(?: to)?|not good to|should never|988|hotline|suicide attempt|suicidal|self[- ]harm|tw\/|tw:|used to say|told me|they said|she said|he said|as a joke|telling (?:someone|people)|tells people|if you|if u|if ur|want to|wanna|going to|gonna|feel like|thinking|letter to myself|i want to die|how hard is it|tried to|try to)\b/i;

const insultNearAttackPattern =
  /\b(fuck you|hate this|miserable|faggot|bitch)\b/i;

const selfHarmPattern =
  /\b(i|i'?m|im|myself)\b[\s\S]{0,24}\b(kill myself|killing myself|suicide)\b/i;

const rapeAbusePattern =
  /\b(rape is good|deserved (getting |to be )?raped|deserves to be raped)\b/i;

const slurAttackPattern = /\b(faggot|nigger|tranny|kike)\b/i;

const normalizeAbuseText = (text: string) =>
  String(text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .trim();

export type Actor = {
  uid: string;
  email: string;
  displayName: string;
  createdAt: number;
  emailVerified: boolean;
  karma: number;
  posts: number;
  reportsFiled: number;
  ip: string;
  banned: boolean;
};

export type ReportEvent = {
  reporterUserID: string;
  reportedUserID: string;
};

export const readKarma = (value: unknown) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value)))
    return Number(value);
  return 0;
};

export const emailDomain = (email: string) =>
  String(email || "")
    .trim()
    .toLowerCase()
    .split("@")[1] || "";

export const isDisposableEmail = (email: string) =>
  disposableDomains.has(emailDomain(email));

export const isFarmEmail = (email: string) => {
  const local = String(email || "")
    .trim()
    .toLowerCase()
    .split("@")[0] || "";
  return emailDomain(email) === "gmail.com" && farmEmailPattern.test(local);
};

export const hasAbusiveName = (displayName: string) =>
  abusiveNamePattern.test(String(displayName || "").replace(/[^a-z0-9]/gi, ""));

export const contentAbuseKind = (text: string) => {
  const value = normalizeAbuseText(text);
  if (!value) return "none";
  if (rapeAbusePattern.test(value)) return "severe";
  if (attackPhrasePattern.test(value) && !preventionPattern.test(value)) {
    const compact = value.replace(/\s+/g, " ");
    if (directedAttackPattern.test(compact)) return "severe";
    if (compact.length <= 40) return "severe";
    if (insultNearAttackPattern.test(compact)) return "severe";
  }
  if (slurAttackPattern.test(value) && !selfHarmPattern.test(value)) return "slur";
  return "none";
};

export const hasAbusiveContent = (text: string) => contentAbuseKind(text) !== "none";

export const isTrustedReporter = (actor: Actor, now: number) => {
  if (!actor.uid || actor.banned) return false;
  if (!actor.emailVerified) return false;
  if (isDisposableEmail(actor.email)) return false;
  if (actor.createdAt <= 0 || now - actor.createdAt < trustedReporterAgeMs) return false;
  if (actor.posts < trustedReporterPosts) return false;
  if (actor.reportsFiled >= reportSpamCount && actor.posts < trustedReporterPosts * 2)
    return false;
  return true;
};

export const shouldBanReporter = (actor: Actor) => {
  if (!actor.uid || actor.banned) return false;
  if (isDisposableEmail(actor.email)) return true;
  if (hasAbusiveName(actor.displayName)) return true;
  if (actor.posts < reportSpamMaxPosts && actor.reportsFiled >= reportSpamCount)
    return true;
  return false;
};

const findRoot = (parent: number[], index: number) => {
  let current = index;
  while (parent[current] !== current) current = parent[current];
  let walk = index;
  while (parent[walk] !== current) {
    const next = parent[walk];
    parent[walk] = current;
    walk = next;
  }
  return current;
};

const union = (parent: number[], a: number, b: number) => {
  const rootA = findRoot(parent, a);
  const rootB = findRoot(parent, b);
  if (rootA !== rootB) parent[rootB] = rootA;
};

const sharedTargetCount = (a: Set<string>, b: Set<string>) => {
  let count = 0;
  for (const value of a) if (b.has(value)) count += 1;
  return count;
};

export const independentTrustedReporterCount = (
  reporters: Actor[],
  targetsByReporter: Map<string, Set<string>>,
  now: number
) => {
  const trusted = reporters.filter((reporter) => isTrustedReporter(reporter, now));
  if (trusted.length === 0) return 0;
  const parent = trusted.map((_, index) => index);
  for (let i = 0; i < trusted.length; i++) {
    for (let j = i + 1; j < trusted.length; j++) {
      const a = trusted[i];
      const b = trusted[j];
      if (a.ip && b.ip && a.ip === b.ip) union(parent, i, j);
      const aTargets = targetsByReporter.get(a.uid) || new Set<string>();
      const bTargets = targetsByReporter.get(b.uid) || new Set<string>();
      const shared = sharedTargetCount(aTargets, bTargets);
      const minSize = Math.min(aTargets.size, bTargets.size);
      if (
        shared >= clusterMinSharedTargets &&
        minSize > 0 &&
        shared / minSize >= clusterTargetOverlap
      )
        union(parent, i, j);
    }
  }
  const roots = new Set<number>();
  for (let i = 0; i < trusted.length; i++) roots.add(findRoot(parent, i));
  return roots.size;
};

export const shouldBanReportedUser = (
  independentTrustedReporters: number,
  abusiveContent: boolean
) => abusiveContent || independentTrustedReporters >= trustedReportersToBan;

export const isTrollReporter = (
  reporter: Actor | undefined,
  reporterPosts: number
) => {
  if (!reporter) return reporterPosts === 0;
  if (reporter.banned) return true;
  if (isDisposableEmail(reporter.email)) return true;
  if (hasAbusiveName(reporter.displayName)) return true;
  if (reporter.posts < reportSpamMaxPosts && reporter.reportsFiled >= reportSpamCount)
    return true;
  if (
    isFarmEmail(reporter.email) &&
    (reporter.posts === 0 || reporter.reportsFiled >= 3)
  )
    return true;
  return false;
};

export const karmaToRestore = (
  events: ReportEvent[],
  reportedUserID: string,
  trollReporterIDs: Set<string>,
  reportedIsBanned: boolean
) => {
  if (reportedIsBanned) return 0;
  let count = 0;
  for (const event of events) {
    if (event.reportedUserID !== reportedUserID) continue;
    if (trollReporterIDs.has(event.reporterUserID)) count += 1;
  }
  return count * karmaPenaltyPerReport;
};

export const shouldBanFarmAccount = (actor: Actor) => {
  if (!actor.uid) return false;
  if (isDisposableEmail(actor.email)) return true;
  if (hasAbusiveName(actor.displayName)) return true;
  if (actor.posts < reportSpamMaxPosts && actor.reportsFiled >= reportSpamCount)
    return true;
  if (!isFarmEmail(actor.email)) return false;
  if (actor.posts === 0) return true;
  if (actor.reportsFiled >= 3) return true;
  return false;
};
