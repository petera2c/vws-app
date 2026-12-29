import { getAuth } from "../auth";
import { io, type Socket } from "socket.io-client";
import { apiBase } from "./apiBase";

let socket: Socket | undefined;

type DocRoom = { collection: string; id: string; count: number };
type ColRoom = { collection: string; count: number };
type PathRoom = { path: string; count: number };

const docRooms = new Map<string, DocRoom>();
const colRooms = new Map<string, ColRoom>();
const pathRooms = new Map<string, PathRoom>();

const docRoomKey = (collection: string, id: string) => collection + "\0" + id;

const resubscribeRooms = (next: Socket) => {
  for (const room of docRooms.values()) {
    if (room.count > 0)
      next.emit("subscribeDoc", { collection: room.collection, id: room.id });
  }
  for (const room of colRooms.values()) {
    if (room.count > 0) next.emit("subscribeCol", { collection: room.collection });
  }
  for (const room of pathRooms.values()) {
    if (room.count > 0) next.emit("subscribePath", { path: room.path });
  }
};

const authHeader = async () => {
  const user = getAuth().currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
};

export const apiPost = async <T>(path: string, body: unknown): Promise<T> => {
  const headers = {
    "Content-Type": "application/json",
    ...(await authHeader()),
  };
  const response = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = new Error(`Request failed: ${response.status}`);
    throw error;
  }
  return response.json();
};

export const getSocket = () => {
  if (!socket) {
    if (apiBase) socket = io(apiBase, { path: "/socket.io" });
    else socket = io({ path: "/socket.io" });
    socket.on("connect", async () => {
      if (!socket) return;
      resubscribeRooms(socket);
      const user = getAuth().currentUser;
      if (!user) {
        socket.emit("auth", "");
        return;
      }
      socket.emit("auth", await user.getIdToken());
    });
    getAuth().onAuthStateChanged(async (user) => {
      if (!socket) return;
      if (!user) {
        socket.emit("auth", "");
        return;
      }
      socket.emit("auth", await user.getIdToken());
    });
  }
  return socket;
};

export const subscribeDocRoom = (collection: string, id: string) => {
  const key = docRoomKey(collection, id);
  const room = docRooms.get(key);
  if (room) {
    room.count += 1;
    return;
  }
  docRooms.set(key, { collection, id, count: 1 });
  getSocket().emit("subscribeDoc", { collection, id });
};

export const unsubscribeDocRoom = (collection: string, id: string) => {
  const key = docRoomKey(collection, id);
  const room = docRooms.get(key);
  if (!room) return;
  room.count -= 1;
  if (room.count > 0) return;
  docRooms.delete(key);
  getSocket().emit("unsubscribeDoc", { collection, id });
};

export const subscribeColRoom = (collection: string) => {
  const room = colRooms.get(collection);
  if (room) {
    room.count += 1;
    return;
  }
  colRooms.set(collection, { collection, count: 1 });
  getSocket().emit("subscribeCol", { collection });
};

export const unsubscribeColRoom = (collection: string) => {
  const room = colRooms.get(collection);
  if (!room) return;
  room.count -= 1;
  if (room.count > 0) return;
  colRooms.delete(collection);
  getSocket().emit("unsubscribeCol", { collection });
};

export const subscribePathRoom = (path: string) => {
  const room = pathRooms.get(path);
  if (room) {
    room.count += 1;
    return;
  }
  pathRooms.set(path, { path, count: 1 });
  getSocket().emit("subscribePath", { path });
};

export const unsubscribePathRoom = (path: string) => {
  const room = pathRooms.get(path);
  if (!room) return;
  room.count -= 1;
  if (room.count > 0) return;
  pathRooms.delete(path);
  getSocket().emit("unsubscribePath", { path });
};
