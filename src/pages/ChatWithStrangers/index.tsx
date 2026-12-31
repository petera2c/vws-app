import React, { useContext, useEffect, useRef, useState } from "react";
import { message } from "../../antdMessage";

import ChatWithStrangersLayout from "./ChatWithStrangersLayout";
import ReportModal from "../../components/modals/Report";
import StarterModal from "../../components/modals/Starter";

import type { CallStatus } from "./ChatWithStrangersLayout";

import { UserContext } from "../../context";
import { getSocket } from "../../config/api";
import { trackEvent } from "../../analytics";
import {
  getIsMobileOrTablet,
  useIsMounted,
  userSignUpProgressFunction,
} from "../../util";
import {
  getVideoChatBirthDateError,
  joinVideoChat,
  leaveVideoChat,
  loadIceServers,
  nextVideoChat,
  reportVideoPartner,
  sendVideoChat,
  sendVideoSignal,
  startLocalStream,
  stopStream,
  videoWaitingListener,
  type VideoChatMessage,
} from "./util";

function ChatWithStrangersPage() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const pendingSignalsRef = useRef<
    Array<{
      candidate?: RTCIceCandidateInit;
      sdp?: RTCSessionDescriptionInit;
    }>
  >([]);

  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<VideoChatMessage[]>([]);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [reportModal, setReportModal] = useState(false);
  const [starterModal, setStarterModal] = useState<boolean | string>(false);
  const signUpProgressFunction = userSignUpProgressFunction(
    setStarterModal,
    user
  );
  const [waitingCount, setWaitingCount] = useState(0);
  const callStatusRef = useRef(callStatus);
  callStatusRef.current = callStatus;

  const closePeer = () => {
    const peer = peerRef.current;
    peerRef.current = null;
    peer?.close();
    pendingCandidatesRef.current = [];
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  };

  const handlePartnerLeft = () => {
    if (!isMounted()) return;
    if (callStatusRef.current !== "inCall") return;
    closePeer();
    pendingSignalsRef.current = [];
    setCallStatus("partnerLeft");
  };

  const attachLocalStream = (stream: MediaStream) => {
    localStreamRef.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;
  };

  const createPeer = async (isOfferer: boolean) => {
    closePeer();
    const iceServers = await loadIceServers();
    const peer = new RTCPeerConnection({ iceServers });
    peerRef.current = peer;

    const localStream = localStreamRef.current;
    if (localStream) {
      for (const track of localStream.getTracks()) peer.addTrack(track, localStream);
    }

    peer.onicecandidate = (event) => {
      if (event.candidate) sendVideoSignal({ candidate: event.candidate });
    };
    peer.ontrack = (event) => {
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = event.streams[0];
    };
    peer.onconnectionstatechange = () => {
      if (peerRef.current !== peer) return;
      if (peer.connectionState === "failed") handlePartnerLeft();
    };

    if (isOfferer) {
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      if (peer.localDescription) sendVideoSignal({ sdp: peer.localDescription });
    }

    const pendingSignals = pendingSignalsRef.current;
    pendingSignalsRef.current = [];
    for (const signal of pendingSignals) await applySignal(signal);
  };

  const applySignal = async (payload: {
    candidate?: RTCIceCandidateInit;
    sdp?: RTCSessionDescriptionInit;
  }) => {
    const peer = peerRef.current;
    if (!peer) {
      pendingSignalsRef.current.push(payload);
      return;
    }

    if (payload.sdp) {
      await peer.setRemoteDescription(payload.sdp);
      for (const candidate of pendingCandidatesRef.current) {
        await peer.addIceCandidate(candidate);
      }
      pendingCandidatesRef.current = [];
      if (payload.sdp.type === "offer") {
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        if (peer.localDescription)
          sendVideoSignal({ sdp: peer.localDescription });
      }
      return;
    }

    if (!payload.candidate) return;
    if (!peer.remoteDescription) {
      pendingCandidatesRef.current.push(payload.candidate);
      return;
    }
    await peer.addIceCandidate(payload.candidate);
  };

  const startCall = async () => {
    if (signUpProgressFunction) {
      signUpProgressFunction();
      return;
    }

    if (!user) return;

    try {
      const birthDateError = await getVideoChatBirthDateError(user.uid);
      if (birthDateError) {
        message.error(birthDateError);
        return;
      }
    } catch {
      message.error("Could not check your birthday");
      return;
    }

    try {
      if (!localStreamRef.current) attachLocalStream(await startLocalStream());
      setChatMessages([]);
      setCallStatus("waiting");
      await joinVideoChat();
    } catch {
      message.error("Camera and microphone access is required");
    }
  };

  const stopCall = () => {
    trackEvent("video_chat_leave");
    leaveVideoChat();
    closePeer();
    pendingSignalsRef.current = [];
    stopStream(localStreamRef.current);
    localStreamRef.current = null;
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    setChatMessages([]);
    setCallStatus("idle");
  };

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());
  }, []);

  useEffect(() => {
    const socket = getSocket();

    const onWaitingCount = (count: number) => {
      if (isMounted()) setWaitingCount(count);
    };
    const onWaitingForPartner = () => {
      if (!isMounted()) return;
      closePeer();
      pendingSignalsRef.current = [];
      setChatMessages([]);
      setCallStatus("waiting");
    };
    const onMatched = async (payload: {
      isOfferer?: boolean;
      partnerDisplayName?: string;
    }) => {
      if (!isMounted()) return;
      let connectedText = "You are connected with a stranger";
      if (payload?.partnerDisplayName)
        connectedText = "You are connected with " + payload.partnerDisplayName;
      setChatMessages([{ fromSelf: false, system: true, text: connectedText }]);
      setCallStatus("inCall");
      await createPeer(Boolean(payload?.isOfferer));
    };
    const onSignal = async (payload: {
      candidate?: RTCIceCandidateInit;
      sdp?: RTCSessionDescriptionInit;
    }) => {
      await applySignal(payload || {});
    };
    const onChat = (payload: { text?: string }) => {
      if (!isMounted() || !payload?.text) return;
      setChatMessages((messages) => [
        ...messages,
        { fromSelf: false, text: payload.text || "" },
      ]);
    };
    const onPartnerLeft = () => {
      handlePartnerLeft();
    };
    const onDisconnect = () => {
      if (!isMounted()) return;
      if (
        callStatusRef.current !== "waiting" &&
        callStatusRef.current !== "inCall"
      )
        return;
      stopCall();
    };
    const onBanned = () => {
      if (!isMounted()) return;
      stopCall();
      setCallStatus("banned");
    };
    const onError = (error: string) => {
      if (!isMounted()) return;
      message.error(error);
      stopCall();
    };
    const onReported = () => {
      if (!isMounted()) return;
      message.success("Report successful");
      closePeer();
      pendingSignalsRef.current = [];
      setCallStatus("partnerLeft");
    };

    const unsubscribeWaiting = videoWaitingListener(onWaitingCount);
    socket.on("video:waitingForPartner", onWaitingForPartner);
    socket.on("video:matched", onMatched);
    socket.on("video:signal", onSignal);
    socket.on("video:chat", onChat);
    socket.on("video:partnerLeft", onPartnerLeft);
    socket.on("video:banned", onBanned);
    socket.on("video:error", onError);
    socket.on("video:reported", onReported);
    socket.on("disconnect", onDisconnect);

    return () => {
      unsubscribeWaiting();
      socket.off("video:waitingForPartner", onWaitingForPartner);
      socket.off("video:matched", onMatched);
      socket.off("video:signal", onSignal);
      socket.off("video:chat", onChat);
      socket.off("video:partnerLeft", onPartnerLeft);
      socket.off("video:banned", onBanned);
      socket.off("video:error", onError);
      socket.off("video:reported", onReported);
      socket.off("disconnect", onDisconnect);
      leaveVideoChat();
      closePeer();
      pendingSignalsRef.current = [];
      stopStream(localStreamRef.current);
      localStreamRef.current = null;
    };
  }, [isMounted]);

  const sendChat = () => {
    const text = chatInput.trim();
    if (!text) return;
    sendVideoChat(text);
    setChatMessages((messages) => [...messages, { fromSelf: true, text }]);
    setChatInput("");
  };

  return (
    <>
      <ChatWithStrangersLayout
        callStatus={callStatus}
        chatInput={chatInput}
        chatMessages={chatMessages}
        isMobileOrTablet={isMobileOrTablet}
        localVideoRef={localVideoRef}
        onChatInput={setChatInput}
        onNext={() => {
          closePeer();
          pendingSignalsRef.current = [];
          setChatMessages([]);
          setCallStatus("waiting");
          nextVideoChat();
        }}
        onReport={() => setReportModal(true)}
        onSendChat={sendChat}
        onStart={startCall}
        onStop={stopCall}
        remoteVideoRef={remoteVideoRef}
        waitingCount={waitingCount}
      />
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
      {reportModal && (
        <ReportModal
          close={() => setReportModal(false)}
          submit={() => {
            reportVideoPartner();
          }}
        />
      )}
    </>
  );
}

export default ChatWithStrangersPage;
