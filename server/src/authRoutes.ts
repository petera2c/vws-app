import { randomBytes } from "crypto";
import type { Express, Request, Response } from "express";
import { readAccountOrigin } from "./accountOrigin";
import { isIpBanned } from "./bans";
import { isDisposableEmail } from "./moderation";
import { publicUser, readAccount, readAccountIncludingBanned, signUserToken } from "./auth";
import {
  findAccountByEmail,
  findAccountById,
  findAccountByResetToken,
  findAccountByVerifyToken,
  insertAccount,
  newToken,
  updateAccount,
} from "./authUsers";
import { newId, setDocFields } from "./docs";
import { ensureUserSettings } from "./hooks";
import { sendAuthEmail } from "./mail";
import {
  hashPassword,
  verifyFirebasePassword,
  verifyLocalPassword,
} from "./passwords";

const readString = (value: unknown) => (typeof value === "string" ? value : "");

const appUrl = () => process.env.APP_URL || "http://localhost:3000";

const issueSession = async (uid: string) => {
  const account = await findAccountById(uid);
  if (!account) throw new Error("Account is missing");
  return { token: await signUserToken(uid), user: publicUser(account) };
};

const passwordMatches = async (
  password: string,
  account: {
    passwordHash?: string;
    firebasePasswordHash?: string;
    firebaseSalt?: string;
  }
) => {
  if (account.passwordHash)
    return verifyLocalPassword(password, account.passwordHash);
  if (account.firebasePasswordHash)
    return verifyFirebasePassword(
      password,
      account.firebasePasswordHash,
      account.firebaseSalt || ""
    );
  return false;
};

const sendVerifyEmail = async (uid: string, email: string) => {
  const verifyToken = newToken();
  await updateAccount(uid, { verifyToken });
  await sendAuthEmail(
    email,
    "Verify your email",
    `${appUrl()}/verified-email?oobCode=${verifyToken}`
  );
};

export const addAuthRoutes = (app: Express) => {
  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    const email = readString(req.body.email).trim().toLowerCase();
    const password = readString(req.body.password);
    const displayName = readString(req.body.displayName);
    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required" });
    if (isDisposableEmail(email))
      return res.status(400).json({ error: "Email is not allowed" });
    if (await findAccountByEmail(email))
      return res.status(400).json({ error: "Email already in use" });

    const uid = randomBytes(14).toString("hex");
    const origin = await readAccountOrigin(req);
    if (await isIpBanned(origin.ip))
      return res.status(403).json({ error: "This account is banned" });
    await insertAccount({
      _id: uid,
      email,
      emailVerified: false,
      displayName,
      passwordHash: await hashPassword(password),
      createdAt: Date.now(),
      ip: origin.ip,
      country: origin.country,
    });
    await sendVerifyEmail(uid, email);
    res.json(await issueSession(uid));
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const email = readString(req.body.email).trim().toLowerCase();
    const password = readString(req.body.password);
    const account = await findAccountByEmail(email);
    if (!account || !(await passwordMatches(password, account)))
      return res.status(400).json({ error: "Invalid email or password" });
    const origin = await readAccountOrigin(req);
    if (!account.banned && (await isIpBanned(origin.ip)))
      return res.status(403).json({ error: "This account is banned" });

    if (!account.passwordHash) {
      await updateAccount(account._id, {
        passwordHash: await hashPassword(password),
        firebasePasswordHash: "",
        firebaseSalt: "",
      });
    }
    if (!account.ip) {
      await updateAccount(account._id, {
        ip: origin.ip,
        country: origin.country,
      });
    }
    res.json(await issueSession(account._id));
  });

  app.post("/api/auth/unbanRequest", async (req: Request, res: Response) => {
    const email = readString(req.body.email).trim().toLowerCase();
    const password = readString(req.body.password);
    const message = readString(req.body.message).trim();
    if (!email || !password)
      return res.status(400).json({ error: "Email and password are required" });
    if (!message)
      return res.status(400).json({ error: "Please explain why you should be unbanned" });
    if (message.length > 2000)
      return res.status(400).json({ error: "Message is too long" });

    const account = await findAccountByEmail(email);
    if (!account || !(await passwordMatches(password, account)))
      return res.status(400).json({ error: "Invalid email or password" });
    if (!account.banned)
      return res.status(400).json({ error: "This account is not banned" });

    const server_timestamp = Date.now();
    await setDocFields("unban_requests", account._id, {
      userID: account._id,
      email: account.email,
      displayName: account.displayName || "",
      message,
      status: "pending",
      server_timestamp,
    });
    await setDocFields("admin_notifications", newId(), {
      type: "unban_request",
      userID: account._id,
      email: account.email,
      displayName: account.displayName || "",
      message,
      server_timestamp,
    });
    res.json({ ok: true });
  });

  app.post("/api/auth/me", async (req: Request, res: Response) => {
    const account = await readAccountIncludingBanned(req);
    if (!account) return res.status(401).json({ error: "unauthorized" });
    await ensureUserSettings(account._id);
    res.json({ user: publicUser(account) });
  });

  app.post("/api/auth/sendVerification", async (req: Request, res: Response) => {
    const account = await readAccount(req);
    if (!account) return res.status(401).json({ error: "unauthorized" });
    await sendVerifyEmail(account._id, account.email);
    res.json({ ok: true });
  });

  app.post("/api/auth/verifyEmail", async (req: Request, res: Response) => {
    const token = readString(req.body.oobCode);
    const account = await findAccountByVerifyToken(token);
    if (!account) return res.status(400).json({ error: "Invalid verification link" });
    await updateAccount(account._id, { emailVerified: true, verifyToken: "" });
    res.json({ ok: true });
  });

  app.post("/api/auth/sendPasswordReset", async (req: Request, res: Response) => {
    const email = readString(req.body.email).trim().toLowerCase();
    const account = await findAccountByEmail(email);
    if (account) {
      const resetToken = newToken();
      await updateAccount(account._id, {
        resetToken,
        resetExpires: Date.now() + 60 * 60 * 1000,
      });
      await sendAuthEmail(
        account.email,
        "Reset your password",
        `${appUrl()}/reset-password?oobCode=${resetToken}`
      );
    }
    res.json({ ok: true });
  });

  app.post("/api/auth/resetPassword", async (req: Request, res: Response) => {
    const token = readString(req.body.oobCode);
    const password = readString(req.body.password);
    const account = await findAccountByResetToken(token);
    if (!account || !account.resetExpires || account.resetExpires < Date.now())
      return res.status(400).json({ error: "Invalid reset link" });
    if (!password) return res.status(400).json({ error: "Password is required" });
    await updateAccount(account._id, {
      passwordHash: await hashPassword(password),
      firebasePasswordHash: "",
      firebaseSalt: "",
      resetToken: "",
      resetExpires: 0,
    });
    res.json({ ok: true });
  });

  app.post("/api/auth/updateEmail", async (req: Request, res: Response) => {
    const account = await readAccount(req);
    if (!account) return res.status(401).json({ error: "unauthorized" });
    const email = readString(req.body.email).trim().toLowerCase();
    if (!email) return res.status(400).json({ error: "Email is required" });
    const taken = await findAccountByEmail(email);
    if (taken && taken._id !== account._id)
      return res.status(400).json({ error: "Email already in use" });
    await updateAccount(account._id, { email, emailVerified: false });
    await sendVerifyEmail(account._id, email);
    res.json({ user: publicUser({ ...account, email, emailVerified: false }) });
  });

  app.post("/api/auth/updatePassword", async (req: Request, res: Response) => {
    const account = await readAccount(req);
    if (!account) return res.status(401).json({ error: "unauthorized" });
    const password = readString(req.body.password);
    if (!password) return res.status(400).json({ error: "Password is required" });
    await updateAccount(account._id, {
      passwordHash: await hashPassword(password),
      firebasePasswordHash: "",
      firebaseSalt: "",
    });
    res.json({ ok: true });
  });

  app.post("/api/auth/updateProfile", async (req: Request, res: Response) => {
    const account = await readAccount(req);
    if (!account) return res.status(401).json({ error: "unauthorized" });
    const displayName = readString(req.body.displayName);
    await updateAccount(account._id, { displayName });
    res.json({ user: publicUser({ ...account, displayName }) });
  });
};
