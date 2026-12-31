import { getDb } from "./mongo";

const reportMatch = (field: "ventID" | "commentID" | "quoteID", id: string) => {
  if (/^\d+$/.test(id)) return { [field]: { $in: [id, Number(id)] } };
  return { [field]: id };
};

const resolveReports = async (
  collection: "vent_reports" | "comment_reports" | "quote_reports",
  field: "ventID" | "commentID" | "quoteID",
  id: string
) => {
  if (!id) return;
  await getDb()
    .collection(collection)
    .updateMany(reportMatch(field, id), { $set: { resolved: true } });
};

export const resolveVentReports = async (ventID: string) => {
  await resolveReports("vent_reports", "ventID", ventID);
};

export const resolveCommentReports = async (commentID: string) => {
  await resolveReports("comment_reports", "commentID", commentID);
};

export const resolveQuoteReports = async (quoteID: string) => {
  await resolveReports("quote_reports", "quoteID", quoteID);
};

export const resolveAuthorReports = async (uid: string) => {
  if (!uid) return;
  const db = getDb();
  const [vents, comments, quotes] = await Promise.all([
    db.collection("vents").find({ userID: uid }).project({ _id: 1 }).toArray(),
    db.collection("comments").find({ userID: uid }).project({ _id: 1 }).toArray(),
    db.collection("quotes").find({ userID: uid }).project({ _id: 1 }).toArray(),
  ]);
  for (const vent of vents) await resolveVentReports(String(vent._id));
  for (const comment of comments) await resolveCommentReports(String(comment._id));
  for (const quote of quotes) await resolveQuoteReports(String(quote._id));
};
