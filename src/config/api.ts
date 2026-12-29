import { getAuth } from "../auth";
import { io, type Socket } from "socket.io-client";
import { apiBase } from "./apiBase";

let socket: Socket | undefined;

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
