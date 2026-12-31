import { apiBase } from "./config/apiBase";

export type User = {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  banned: boolean;
  metadata: { creationTime?: string };
  reload: () => Promise<void>;
  getIdToken: () => Promise<string>;
  delete: () => Promise<void>;
};

type PublicUser = {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  displayName: string | null;
  banned: boolean;
  metadata: { creationTime?: string };
};

type AuthListener = (user: User | null) => void;

const tokenKey = "vwsAuthToken";
const userKey = "vwsAuthUser";

let currentUser: User | null = null;
let currentToken = "";
let ready = false;
const listeners: AuthListener[] = [];

const readToken = () => {
  if (currentToken) return currentToken;
  return localStorage.getItem(tokenKey) || "";
};

const writeCachedUser = (user: PublicUser | null) => {
  if (user) localStorage.setItem(userKey, JSON.stringify(user));
  else localStorage.removeItem(userKey);
};

const readCachedUser = () => {
  try {
    const raw = localStorage.getItem(userKey);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    return readPublicUser(parsed);
  } catch {
    return;
  }
};

const writeToken = (token: string) => {
  currentToken = token;
  if (token) localStorage.setItem(tokenKey, token);
  else {
    localStorage.removeItem(tokenKey);
    writeCachedUser(null);
  }
};

const notify = () => {
  for (const listener of listeners) listener(currentUser);
};

const readField = (value: unknown, key: string) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  for (const [itemKey, item] of Object.entries(value)) {
    if (itemKey === key) return item;
  }
};

const readPublicUser = (value: unknown): PublicUser | undefined => {
  const uid = readField(value, "uid");
  if (typeof uid !== "string") return;
  const email = readField(value, "email");
  const displayName = readField(value, "displayName");
  const metadata = readField(value, "metadata");
  const creationTime = readField(metadata, "creationTime");
  return {
    uid,
    email: typeof email === "string" ? email : null,
    emailVerified: Boolean(readField(value, "emailVerified")),
    displayName: typeof displayName === "string" ? displayName : null,
    banned: Boolean(readField(value, "banned")),
    metadata: {
      creationTime: typeof creationTime === "string" ? creationTime : undefined,
    },
  };
};

const authPost = async (path: string, body: unknown, token = readToken()) => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  const data: unknown = await response.json();
  if (!response.ok) {
    const error = readField(data, "error");
    throw new Error(typeof error === "string" ? error : "Request failed");
  }
  return data;
};

const makeUser = (user: PublicUser): User => ({
  uid: user.uid,
  email: user.email,
  emailVerified: user.emailVerified,
  displayName: user.displayName,
  banned: user.banned,
  metadata: user.metadata || {},
  reload: async () => {
    await restoreSession();
  },
  getIdToken: async () => readToken(),
  delete: async () => {
    await authPost("/api/deleteAccount", {});
    writeToken("");
    currentUser = null;
    notify();
  },
});

const setSession = (token: string, user: PublicUser) => {
  writeToken(token);
  currentUser = makeUser(user);
  writeCachedUser(user);
  notify();
};

const restoreSession = async () => {
  const token = readToken();
  if (!token) {
    currentUser = null;
    writeCachedUser(null);
    return;
  }
  try {
    const response = await fetch(`${apiBase}/api/auth/me`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: "{}",
    });
    if (response.status === 401) {
      writeToken("");
      currentUser = null;
      return;
    }
    if (!response.ok) {
      return;
    }
    const data: unknown = await response.json();
    const user = readPublicUser(readField(data, "user"));
    if (!user) {
      writeToken("");
      currentUser = null;
      return;
    }
    currentUser = makeUser(user);
    writeCachedUser(user);
  } catch {}
};

const hydrateCachedSession = () => {
  const token = readToken();
  if (!token) {
    ready = true;
    return;
  }
  const cached = readCachedUser();
  if (!cached) return;
  currentUser = makeUser(cached);
  ready = true;
};

hydrateCachedSession();

const start = restoreSession().then(() => {
  ready = true;
  notify();
});

export const hasAuthToken = () => Boolean(readToken());

export const isAuthReady = () => ready;

export const getAuth = () => ({
  get currentUser() {
    return currentUser;
  },
  onAuthStateChanged: (callback: AuthListener) => {
    listeners.push(callback);
    if (ready) callback(currentUser);
    return () => {
      const index = listeners.indexOf(callback);
      if (index >= 0) listeners.splice(index, 1);
    };
  },
});

export const onAuthStateChanged = (
  _auth: ReturnType<typeof getAuth>,
  callback: AuthListener
) => getAuth().onAuthStateChanged(callback);

export const signInWithEmailAndPassword = async (
  _auth: ReturnType<typeof getAuth>,
  email: string,
  password: string
) => {
  await start;
  const data = await authPost("/api/auth/login", { email, password }, "");
  const user = readPublicUser(readField(data, "user"));
  const token = readField(data, "token");
  if (typeof token !== "string" || !user) throw new Error("Login failed");
  setSession(token, user);
  return { user: currentUser };
};

export const createUserWithEmailAndPassword = async (
  _auth: ReturnType<typeof getAuth>,
  email: string,
  password: string
) => {
  await start;
  const data = await authPost("/api/auth/signup", { email, password }, "");
  const user = readPublicUser(readField(data, "user"));
  const token = readField(data, "token");
  if (typeof token !== "string" || !user) throw new Error("Sign up failed");
  setSession(token, user);
  return { user: currentUser };
};

export const signOut = async (_auth?: ReturnType<typeof getAuth>) => {
  writeToken("");
  currentUser = null;
  notify();
};

export const sendEmailVerification = async (_user?: User | null) => {
  await authPost("/api/auth/sendVerification", {});
};

export const sendPasswordResetEmail = async (
  _auth: ReturnType<typeof getAuth>,
  email: string
) => {
  await authPost("/api/auth/sendPasswordReset", { email }, "");
};

export const requestUnban = async (
  email: string,
  password: string,
  message: string
) => {
  await authPost("/api/auth/unbanRequest", { email, password, message }, "");
};

export const applyActionCode = async (
  _auth: ReturnType<typeof getAuth>,
  oobCode: string
) => {
  await authPost("/api/auth/verifyEmail", { oobCode }, "");
  if (readToken()) await restoreSession();
  notify();
};

export const updateEmail = async (user: User, email: string) => {
  const data = await authPost("/api/auth/updateEmail", { email });
  const nextUser = readPublicUser(readField(data, "user"));
  if (!nextUser) throw new Error("Could not update email");
  currentUser = makeUser(nextUser);
  writeCachedUser(nextUser);
  notify();
  user.email = email;
};

export const updatePassword = async (_user: User, password: string) => {
  await authPost("/api/auth/updatePassword", { password });
};

export const updateProfile = async (
  _user: User,
  profile: { displayName?: string }
) => {
  const data = await authPost("/api/auth/updateProfile", {
    displayName: profile.displayName || "",
  });
  const nextUser = readPublicUser(readField(data, "user"));
  if (!nextUser) throw new Error("Could not update profile");
  currentUser = makeUser(nextUser);
  writeCachedUser(nextUser);
  notify();
};

export const resetPassword = async (oobCode: string, password: string) => {
  await authPost("/api/auth/resetPassword", { oobCode, password }, "");
};
