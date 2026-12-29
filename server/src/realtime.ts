import type { Server } from "socket.io";
import { queryDocs, getDoc } from "./docs";
import type { QueryRequest } from "./types";

let io: Server | undefined;

export const setIo = (server: Server) => {
  io = server;
};

export const emitDoc = async (collection: string, id: string) => {
  if (!io) return;
  const doc = await getDoc(collection, id);
  io.to(`doc:${collection}:${id}`).emit("doc", { collection, id, doc });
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
    io.to(`path:${parent}`).emit("path", { path: parent });
  }
};

export const loadQuery = async (request: QueryRequest) => {
  return queryDocs(request);
};
