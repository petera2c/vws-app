import { randomBytes } from "crypto";
import { getDb } from "./mongo";

export type AuthAccount = {
  _id: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  passwordHash?: string;
  firebasePasswordHash?: string;
  firebaseSalt?: string;
  createdAt: number;
  verifyToken?: string;
  resetToken?: string;
  resetExpires?: number;
  ip?: string;
  country?: string;
  banned?: boolean;
};

const accounts = () => getDb().collection<AuthAccount>("auth_users");

export const newToken = () => randomBytes(24).toString("hex");

export const findAccountById = (uid: string) => accounts().findOne({ _id: uid });

export const findAccountByEmail = (email: string) =>
  accounts().findOne({ email: email.trim().toLowerCase() });

export const findAccountByVerifyToken = (token: string) =>
  accounts().findOne({ verifyToken: token });

export const findAccountByResetToken = (token: string) =>
  accounts().findOne({ resetToken: token });

export const insertAccount = (account: AuthAccount) => accounts().insertOne(account);

export const updateAccount = (uid: string, data: Partial<AuthAccount>) =>
  accounts().updateOne({ _id: uid }, { $set: data });

export const deleteAccount = (uid: string) => accounts().deleteOne({ _id: uid });

export const ensureAuthIndexes = async () => {
  await accounts().createIndex({ email: 1 }, { unique: true });
  await accounts().createIndex({ verifyToken: 1 });
  await accounts().createIndex({ resetToken: 1 });
};
