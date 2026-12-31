import { SignJWT, jwtVerify } from "jose";
import type { Request } from "express";
import { findAccountById, type AuthAccount } from "./authUsers";
import type { AuthUser } from "./types";

const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is missing");
  return new TextEncoder().encode(value);
};

export const publicUser = (account: AuthAccount) => ({
  uid: account._id,
  email: account.email,
  emailVerified: account.emailVerified,
  displayName: account.displayName || null,
  banned: Boolean(account.banned),
  metadata: {
    creationTime: new Date(account.createdAt).toISOString(),
  },
});

export const signUserToken = async (uid: string) => {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(uid)
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secret());
};

const accountFromToken = async (token: string, allowBanned: boolean) => {
  const { payload } = await jwtVerify(token, secret());
  if (!payload.sub) throw new Error("Token is missing a user id");
  const account = await findAccountById(payload.sub);
  if (!account) throw new Error("Account is missing");
  if (account.banned && !allowBanned) throw new Error("Account is banned");
  return account;
};

export const verifyIdToken = async (token: string): Promise<AuthUser> => {
  const account = await accountFromToken(token, false);
  return { uid: account._id };
};

export const readAuthUser = async (req: Request): Promise<AuthUser | undefined> => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return;
  try {
    return await verifyIdToken(header.slice(7));
  } catch {
    return;
  }
};

export const readAccount = async (req: Request) => {
  const user = await readAuthUser(req);
  if (!user) return;
  return findAccountById(user.uid);
};

export const readAccountIncludingBanned = async (req: Request) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return;
  try {
    return await accountFromToken(header.slice(7), true);
  } catch {
    return;
  }
};
