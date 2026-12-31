import { banUser, loadActor } from "./bans";
import { getRawDoc, queryDocs, setDocFields } from "./docs";
import { emitDoc } from "./realtime";
import type { DocData } from "./types";

export const adminUserID = "5e33869b7c945900156e75e2";

export const isAdminUser = (uid?: string) => uid === adminUserID;

export const ensureOnlyAdmin = async () => {
  const admins = await queryDocs({
    collection: "users_display_name",
    filters: [{ field: "is_admin", op: "==", value: true }],
  });
  for (const admin of admins) {
    if (admin.id !== adminUserID)
      await setDocFields("users_display_name", admin.id, { is_admin: false });
  }
  await setDocFields("users_display_name", adminUserID, { is_admin: true });
  await emitDoc("users_display_name", adminUserID);
};

export type AdminReview = {
  id: string;
  userID: string;
  displayName: string;
  kind: "reporter" | "reported";
  posts: number;
  reportsFiled: number;
  trustedReporters?: number;
};

const reviewUserID = (doc: DocData) => {
  if (typeof doc.user_that_reported === "string" && doc.user_that_reported)
    return { userID: doc.user_that_reported, kind: "reporter" as const };
  if (typeof doc.user_that_got_reported === "string" && doc.user_that_got_reported)
    return { userID: doc.user_that_got_reported, kind: "reported" as const };
};

const resolveReview = async (id: string) => {
  await setDocFields("admin_notifications", id, {
    investigate: false,
    resolved: true,
  });
};

export const listAdminReviews = async (): Promise<AdminReview[]> => {
  const docs = await queryDocs({
    collection: "admin_notifications",
    filters: [{ field: "investigate", op: "==", value: true }],
  });
  const reviews: AdminReview[] = [];
  for (const doc of docs) {
    if (doc.resolved) continue;
    const target = reviewUserID(doc);
    if (!target) continue;
    const actor = await loadActor(target.userID);
    if (actor.banned) {
      await resolveReview(doc.id);
      continue;
    }
    const review: AdminReview = {
      id: doc.id,
      userID: target.userID,
      displayName: actor.displayName,
      kind: target.kind,
      posts: actor.posts,
      reportsFiled: actor.reportsFiled,
    };
    if (typeof doc.trusted_reporters === "number")
      review.trustedReporters = doc.trusted_reporters;
    reviews.push(review);
  }
  return reviews;
};

export const dismissAdminReview = async (id: string) => {
  const doc = await getRawDoc("admin_notifications", id);
  if (!doc?.investigate) return;
  await resolveReview(id);
};

export const banAdminReview = async (id: string) => {
  const doc = await getRawDoc("admin_notifications", id);
  if (!doc?.investigate) return;
  const target = reviewUserID(doc);
  if (!target || target.userID === adminUserID) return;
  await banUser(target.userID);
  const reporterFlags = await queryDocs({
    collection: "admin_notifications",
    filters: [
      { field: "investigate", op: "==", value: true },
      { field: "user_that_reported", op: "==", value: target.userID },
    ],
  });
  const reportedFlags = await queryDocs({
    collection: "admin_notifications",
    filters: [
      { field: "investigate", op: "==", value: true },
      { field: "user_that_got_reported", op: "==", value: target.userID },
    ],
  });
  for (const review of [...reporterFlags, ...reportedFlags])
    await resolveReview(review.id);
};
