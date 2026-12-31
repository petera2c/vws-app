import type { Server } from "socket.io";
import { sanitizeClientDoc } from "./anonymous";
import { attachProfile } from "./attachProfiles";
import { queryDocs, getDoc } from "./docs";
import type { QueryRequest } from "./types";

let io: Server | undefined;

export const setIo = (server: Server) => {
  io = server;
};

export const emitDoc = async (collection: string, id: string) => {
  if (!io) return;
  const doc = await getDoc(collection, id);
  const sockets = await io.in(`doc:${collection}:${id}`).fetchSockets();
  for (const socket of sockets) {
    const uid = typeof socket.data.uid === "string" ? socket.data.uid : undefined;
    const user = uid ? { uid } : undefined;
    socket.emit("doc", {
      collection,
      id,
      doc: await attachProfile(
        collection,
        await sanitizeClientDoc(collection, doc, user),
        user
      ),
    });
  }
  io.to(`col:${collection}`).emit("col", { collection });
};

export const emitCollection = (collection: string) => {
  if (!io) return;
  io.to(`col:${collection}`).emit("col", { collection });
};

export const emitPath = async (path: string, value: unknown) => {
  if (!io) return;
  io.to(`path:${path}`).emit("path", { path, value });
  const parts = path.split("/").filter(Boolean);
  for (let i = parts.length - 1; i > 0; i--) {
    const parent = parts.slice(0, i).join("/");
    io.to(`path:${parent}`).emit("path", { path, value });
  }
};

export const loadQuery = async (request: QueryRequest) => {
  return queryDocs(request);
};
