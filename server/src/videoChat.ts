import type { Server, Socket } from "socket.io";
import { cleanIp } from "./accountOrigin";
import { canUseVideoChat } from "./age";
import { verifyIdToken } from "./auth";
import {
  isAccountBanned,
  isIpBanned,
  recordUserReport,
  setOnUserBanned,
} from "./bans";
import { getRawDoc } from "./docs";
import { readPath } from "./rtdb";

type VideoPeer = {
  ip: string;
  partnerUid?: string;
  socketId: string;
  uid: string;
  waiting: boolean;
};

const peers = new Map<string, VideoPeer>();
const waiting: string[] = [];
const lastPartner = new Map<string, string>();

const readSocketIp = (socket: Socket) => {
  const forwarded = socket.handshake.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded)
    return cleanIp(forwarded.split(",")[0]?.trim() || "");
  return cleanIp(socket.handshake.address || "");
};

const emitWaitingCount = (io: Server) => {
  io.emit("video:waiting", waiting.length);
};

const removeWaiting = (uid: string) => {
  const index = waiting.indexOf(uid);
  if (index >= 0) waiting.splice(index, 1);
};

const blockedEachOther = async (uid: string, partnerUid: string) => {
  const blocked = await readPath(`block_check_new/${uid}/${partnerUid}`);
  const blockedBy = await readPath(`block_check_new/${partnerUid}/${uid}`);
  return Boolean(blocked || blockedBy);
};

const canMatch = async (
  uid: string,
  partnerUid: string,
  allowLastPartner: boolean
) => {
  if (uid === partnerUid) return false;
  if (!allowLastPartner && lastPartner.get(uid) === partnerUid) return false;
  if ((await isAccountBanned(uid)) || (await isAccountBanned(partnerUid)))
    return false;
  if (await blockedEachOther(uid, partnerUid)) return false;
  return true;
};

const emitToUid = (io: Server, uid: string, event: string, payload?: unknown) => {
  const peer = peers.get(uid);
  if (!peer) return;
  io.to(peer.socketId).emit(event, payload);
};

const endCall = (io: Server, uid: string, notifyPartner: boolean) => {
  const peer = peers.get(uid);
  if (!peer?.partnerUid) return;
  const partnerUid = peer.partnerUid;
  peer.partnerUid = undefined;
  const partner = peers.get(partnerUid);
  if (partner?.partnerUid === uid) partner.partnerUid = undefined;
  lastPartner.set(uid, partnerUid);
  lastPartner.set(partnerUid, uid);
  if (notifyPartner) emitToUid(io, partnerUid, "video:partnerLeft");
};

const leaveVideo = (io: Server, uid: string, notifyPartner: boolean) => {
  endCall(io, uid, notifyPartner);
  removeWaiting(uid);
  const peer = peers.get(uid);
  if (peer) peer.waiting = false;
  emitWaitingCount(io);
};

const matchWaiting = async (io: Server, uid: string) => {
  const peer = peers.get(uid);
  if (!peer) return;

  const tryMatch = async (allowLastPartner: boolean) => {
    for (let index = 0; index < waiting.length; index++) {
      const partnerUid = waiting[index];
      if (!(await canMatch(uid, partnerUid, allowLastPartner))) continue;
      const partner = peers.get(partnerUid);
      if (!partner) {
        waiting.splice(index, 1);
        index -= 1;
        continue;
      }

      waiting.splice(index, 1);
      removeWaiting(uid);
      peer.waiting = false;
      partner.waiting = false;
      peer.partnerUid = partnerUid;
      partner.partnerUid = uid;
      const partnerDisplayName = await readDisplayName(partnerUid);
      const displayName = await readDisplayName(uid);
      emitToUid(io, uid, "video:matched", {
        isOfferer: true,
        partnerUid,
        partnerDisplayName,
      });
      emitToUid(io, partnerUid, "video:matched", {
        isOfferer: false,
        partnerUid: uid,
        partnerDisplayName: displayName,
      });
      emitWaitingCount(io);
      return true;
    }
    return false;
  };

  if (await tryMatch(false)) return;
  if (await tryMatch(true)) return;

  if (!waiting.includes(uid)) waiting.push(uid);
  peer.waiting = true;
  emitToUid(io, uid, "video:waitingForPartner");
  emitWaitingCount(io);
};

const readDisplayName = async (uid: string) => {
  const info = await getRawDoc("users_display_name", uid);
  if (info && typeof info.displayName === "string" && info.displayName)
    return info.displayName;
  return "";
};

const readVideoChatAgeError = async (uid: string) => {
  const userInfo = await getRawDoc("users_info", uid);
  const birthDate = userInfo?.birth_date;
  if (typeof birthDate !== "number")
    return "Add your birthday on your account to video chat";
  if (!canUseVideoChat(birthDate))
    return "You must be 18 or older to video chat";
  return "";
};

const readUid = async (socket: Socket, token: unknown) => {
  if (typeof token === "string" && token) {
    const user = await verifyIdToken(token);
    socket.data.uid = user.uid;
    return user.uid;
  }
  if (typeof socket.data.uid === "string") return socket.data.uid;
  return "";
};

export const attachVideoChat = (io: Server) => {
  setOnUserBanned((uid) => {
    leaveVideo(io, uid, true);
    emitToUid(io, uid, "video:banned");
    peers.delete(uid);
  });

  io.on("connection", (socket) => {
    socket.on("video:waiting", () => {
      socket.emit("video:waiting", waiting.length);
    });

    socket.on("video:join", async (payload: { token?: string }) => {
      try {
        const uid = await readUid(socket, payload?.token);
        if (!uid) {
          socket.emit("video:error", "Sign in to video chat");
          return;
        }
        const ip = readSocketIp(socket);
        if ((await isAccountBanned(uid)) || (await isIpBanned(ip))) {
          socket.emit("video:banned");
          return;
        }
        const info = await getRawDoc("users_display_name", uid);
        if (info && typeof info.karma === "number" && info.karma <= -50) {
          socket.emit("video:error", "Your karma is too low to video chat");
          return;
        }
        const ageError = await readVideoChatAgeError(uid);
        if (ageError) {
          socket.emit("video:error", ageError);
          return;
        }

        const previous = peers.get(uid);
        if (previous && previous.socketId !== socket.id)
          leaveVideo(io, uid, true);

        peers.set(uid, {
          ip,
          socketId: socket.id,
          uid,
          waiting: false,
        });
        socket.data.uid = uid;
        await matchWaiting(io, uid);
      } catch {
        socket.emit("video:error", "Could not join video chat");
      }
    });

    socket.on("video:next", async () => {
      const uid = typeof socket.data.uid === "string" ? socket.data.uid : "";
      if (!uid || !peers.has(uid)) return;
      const ageError = await readVideoChatAgeError(uid);
      if (ageError) {
        leaveVideo(io, uid, true);
        peers.delete(uid);
        socket.emit("video:error", ageError);
        return;
      }
      leaveVideo(io, uid, true);
      await matchWaiting(io, uid);
    });

    socket.on("video:leave", () => {
      const uid = typeof socket.data.uid === "string" ? socket.data.uid : "";
      if (!uid) return;
      leaveVideo(io, uid, true);
      peers.delete(uid);
    });

    socket.on("video:signal", (payload: unknown) => {
      const uid = typeof socket.data.uid === "string" ? socket.data.uid : "";
      const peer = peers.get(uid);
      if (!peer?.partnerUid) return;
      emitToUid(io, peer.partnerUid, "video:signal", payload);
    });

    socket.on("video:chat", (payload: { text?: string }) => {
      const uid = typeof socket.data.uid === "string" ? socket.data.uid : "";
      const peer = peers.get(uid);
      const text = typeof payload?.text === "string" ? payload.text.trim() : "";
      if (!peer?.partnerUid || !text) return;
      emitToUid(io, peer.partnerUid, "video:chat", { text: text.slice(0, 500) });
    });

    socket.on("video:report", async () => {
      const uid = typeof socket.data.uid === "string" ? socket.data.uid : "";
      const peer = peers.get(uid);
      if (!uid || !peer?.partnerUid) return;
      const reportedUserID = peer.partnerUid;
      const reportedIp = peers.get(reportedUserID)?.ip;
      await recordUserReport(uid, reportedUserID, "video", reportedIp);
      leaveVideo(io, uid, true);
      socket.emit("video:reported");
    });

    socket.on("disconnect", () => {
      const uid = typeof socket.data.uid === "string" ? socket.data.uid : "";
      const peer = peers.get(uid);
      if (!uid || !peer || peer.socketId !== socket.id) return;
      leaveVideo(io, uid, true);
      peers.delete(uid);
    });
  });
};

export const readIceServers = () => {
  const iceServers: Array<{
    urls: string;
    username?: string;
    credential?: string;
  }> = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ];
  const turnUrl = process.env.TURN_URL;
  if (turnUrl) {
    iceServers.push({
      urls: turnUrl,
      username: process.env.TURN_USERNAME,
      credential: process.env.TURN_CREDENTIAL,
    });
  }
  return iceServers;
};
