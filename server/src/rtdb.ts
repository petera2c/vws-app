import { getDb } from "./mongo";
import { deleteDoc, getDoc, getRawDoc, setDocFields } from "./docs";
import type { DocData } from "./types";

const splitPath = (path: string) => path.split("/").filter(Boolean);

const ONLINE_WINDOW_MS = 8 * 60 * 60 * 1000;

export const readPath = async (path: string): Promise<unknown> => {
  const parts = splitPath(path);
  if (parts.length === 0) return null;
  const [root, ...rest] = parts;

  if (root === "status") {
    if (rest.length === 0) {
      const docs = await getDb()
        .collection("status")
        .find({
          state: "online",
          index: { $gte: Date.now() - ONLINE_WINDOW_MS },
        })
        .toArray();
      const value: Record<string, unknown> = {};
      for (const doc of docs) {
        const { _id, ...data } = doc;
        value[String(_id)] = data;
      }
      return value;
    }
    return getDoc("status", rest[0]);
  }

  if (root === "following_total") {
    const doc = await getRawDoc("following_total", rest[0]);
    return doc?.value ?? 0;
  }

  if (root === "following") {
    if (rest.length === 1) {
      const docs = await getDb()
        .collection("following")
        .find({ userID: rest[0] })
        .toArray();
      const value: Record<string, unknown> = {};
      for (const doc of docs) value[String(doc.followingUserID)] = true;
      return value;
    }
    const doc = await getRawDoc("following", `${rest[0]}|||${rest[1]}`);
    return doc ? true : null;
  }

  if (root === "followers") {
    const docs = await getDb()
      .collection("followers")
      .find({ userID: rest[0] })
      .toArray();
    const value: Record<string, unknown> = {};
    for (const doc of docs) value[String(doc.followerUserID)] = true;
    return value;
  }

  if (root === "feed") {
    const docs = await getDb()
      .collection("feed")
      .find({ feedUserID: rest[0] })
      .toArray();
    const value: Record<string, unknown> = {};
    for (const doc of docs) {
      value[String(doc.ventID)] = {
        server_timestamp: doc.server_timestamp,
        userID: doc.userID,
      };
    }
    return value;
  }

  if (root === "block_check_new") {
    if (rest.length === 1) {
      const docs = await getDb()
        .collection("block_check_new")
        .find({ userID: rest[0] })
        .sort({ blockedUserID: 1 })
        .toArray();
      const value: Record<string, unknown> = {};
      for (const doc of docs) value[String(doc.blockedUserID)] = true;
      return value;
    }
    const doc = await getRawDoc("block_check_new", `${rest[0]}|||${rest[1]}`);
    return doc ? true : null;
  }

  if (root === "is_typing") {
    if (rest.length === 1) {
      const docs = await getDb()
        .collection("is_typing")
        .find({ conversationID: rest[0] })
        .toArray();
      const value: Record<string, unknown> = {};
      for (const doc of docs) value[String(doc.userID)] = doc.value;
      return value;
    }
    const doc = await getRawDoc("is_typing", `${rest[0]}|||${rest[1]}`);
    return doc?.value ?? null;
  }

  if (root === "muted") {
    const doc = await getRawDoc("muted", `${rest[0]}|||${rest[1]}`);
    return doc?.value ?? null;
  }

  return null;
};

export const writePath = async (path: string, value: unknown) => {
  const parts = splitPath(path);
  const [root, ...rest] = parts;

  if (root === "status" && rest[0]) {
    if (value == null) {
      await deleteDoc("status", rest[0]);
      return;
    }
    await setDocFields("status", rest[0], value as DocData);
    return;
  }

  if (root === "following" && rest[0] && rest[1]) {
    const id = `${rest[0]}|||${rest[1]}`;
    if (!value) {
      await deleteDoc("following", id);
      return;
    }
    await setDocFields("following", id, {
      userID: rest[0],
      followingUserID: rest[1],
    });
    return;
  }

  if (root === "followers" && rest[0] && rest[1]) {
    const id = `${rest[0]}|||${rest[1]}`;
    if (!value) {
      await deleteDoc("followers", id);
      return;
    }
    await setDocFields("followers", id, {
      userID: rest[0],
      followerUserID: rest[1],
    });
    return;
  }

  if (root === "following_total" && rest[0]) {
    await setDocFields("following_total", rest[0], { value });
    return;
  }

  if (root === "feed" && rest[0] && rest[1]) {
    const id = `${rest[0]}|||${rest[1]}`;
    if (!value) {
      await deleteDoc("feed", id);
      return;
    }
    await setDocFields("feed", id, {
      ...(value as DocData),
      feedUserID: rest[0],
      ventID: rest[1],
    });
    return;
  }

  if (root === "block_check_new" && rest[0] && rest[1]) {
    const id = `${rest[0]}|||${rest[1]}`;
    if (!value) {
      await deleteDoc("block_check_new", id);
      return;
    }
    await setDocFields("block_check_new", id, {
      userID: rest[0],
      blockedUserID: rest[1],
    });
    return;
  }

  if (root === "is_typing" && rest[0]) {
    if (rest[1]) {
      const id = `${rest[0]}|||${rest[1]}`;
      if (value == null) {
        await deleteDoc("is_typing", id);
        return;
      }
      await setDocFields("is_typing", id, {
        conversationID: rest[0],
        userID: rest[1],
        value,
      });
      return;
    }
    if (value && typeof value === "object") {
      for (const [userID, typingValue] of Object.entries(value as DocData)) {
        await writePath(`is_typing/${rest[0]}/${userID}`, typingValue);
      }
    }
    return;
  }

  if (root === "muted" && rest[0] && rest[1]) {
    const id = `${rest[0]}|||${rest[1]}`;
    if (value == null) {
      await deleteDoc("muted", id);
      return;
    }
    await setDocFields("muted", id, {
      conversationID: rest[0],
      userID: rest[1],
      value,
    });
  }
};

export const updatePath = async (path: string, value: DocData) => {
  const current = await readPath(path);
  const next =
    current && typeof current === "object"
      ? { ...(current as DocData), ...value }
      : value;
  if (splitPath(path)[0] === "is_typing") {
    for (const [userID, typingValue] of Object.entries(value)) {
      await writePath(`${path}/${userID}`, typingValue);
    }
    return;
  }
  await writePath(path, next);
};
