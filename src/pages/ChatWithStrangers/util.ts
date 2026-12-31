import { apiPost, getSocket } from "../../config/api";
import { getAuth } from "../../auth";
import { db } from "../../config/db_init";
import { doc, getDoc } from "../../db/firestore";
import { trackEvent } from "../../analytics";
import { getAgeFromBirthDate, selectPlaceholder } from "../../util";

export type VideoChatMessage = {
  fromSelf: boolean;
  system?: boolean;
  text: string;
};

type IceServer = {
  credential?: string;
  urls: string;
  username?: string;
};

const defaultIceServers: IceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

export const loadIceServers = async () => {
  try {
    const result = await apiPost<{ iceServers?: IceServer[] }>("/api/video/ice", {});
    if (result.iceServers?.length) return result.iceServers;
  } catch {
    return defaultIceServers;
  }
  return defaultIceServers;
};

export const startLocalStream = async () => {
  return navigator.mediaDevices.getUserMedia({
    audio: true,
    video: true,
  });
};

export const stopStream = (stream?: MediaStream | null) => {
  if (!stream) return;
  for (const track of stream.getTracks()) track.stop();
};

export const getVideoChatBirthDateError = async (userID: string) => {
  const userInfoDoc = await getDoc(doc(db, "users_info", userID));
  const birthDate = userInfoDoc.data()?.birth_date;
  if (typeof birthDate !== "number")
    return "Add your birthday on your account to video chat";
  if (getAgeFromBirthDate(birthDate) < 18)
    return "You must be 18 or older to video chat";
  return "";
};

export const joinVideoChat = async () => {
  const user = getAuth().currentUser;
  if (!user) return;
  getSocket().emit("video:join", { token: await user.getIdToken() });
  trackEvent("video_chat_join");
};

export const leaveVideoChat = () => {
  getSocket().emit("video:leave");
};

export const nextVideoChat = () => {
  getSocket().emit("video:next");
  trackEvent("video_chat_next");
};

export const sendVideoSignal = (payload: unknown) => {
  getSocket().emit("video:signal", payload);
};

export const sendVideoChat = (text: string) => {
  getSocket().emit("video:chat", { text });
  trackEvent("video_chat_message");
};

export const reportVideoPartner = () => {
  getSocket().emit("video:report");
  trackEvent("report_video");
};

export const videoWaitingListener = (callback: (count: number) => void) => {
  const socket = getSocket();
  const requestWaitingCount = () => {
    socket.emit("video:waiting");
  };
  socket.on("video:waiting", callback);
  socket.on("connect", requestWaitingCount);
  requestWaitingCount();
  return () => {
    socket.off("video:waiting", callback);
    socket.off("connect", requestWaitingCount);
  };
};

export const selectVideoChatPlaceholder = () => {
  const videoChatPlaceholdersArray = [
    "Type a message",
    "Say hello",
    "Ask how they are doing",
    "Start with something kind",
  ];

  return selectPlaceholder(videoChatPlaceholdersArray);
};
