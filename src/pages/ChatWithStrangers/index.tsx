import React, { useContext, useEffect, useRef, useState } from "react";
import { Alert, message } from "antd";

import { faHandshakeAngle } from "@fortawesome/free-solid-svg-icons";
import { faPersonWalkingArrowRight } from "@fortawesome/free-solid-svg-icons";
import { faForward } from "@fortawesome/free-solid-svg-icons";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";
import ReportModal from "../../components/modals/Report";
import StarterModal from "../../components/modals/Starter";
import SubscribeColumn from "../../components/SubscribeColumn";

import { UserContext } from "../../context";
import { getSocket } from "../../config/api";
import { trackEvent } from "../../analytics";
import {
  getIsMobileOrTablet,
  useIsMounted,
  userSignUpProgress,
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
  type VideoChatMessage,
} from "./util";

type CallStatus = "idle" | "waiting" | "inCall" | "partnerLeft" | "banned";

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
  const [starterModal, setStarterModal] = useState<boolean | string>();
  const [waitingCount, setWaitingCount] = useState(0);

  const closePeer = () => {
    peerRef.current?.close();
    peerRef.current = null;
    pendingCandidatesRef.current = [];
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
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
    const userInteractionIssues = userSignUpProgress(user);
    if (userInteractionIssues) {
      if (userInteractionIssues === "NSI") setStarterModal(true);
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
    const onMatched = async (payload: { isOfferer?: boolean }) => {
      if (!isMounted()) return;
      setChatMessages([]);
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
      if (!isMounted()) return;
      closePeer();
      pendingSignalsRef.current = [];
      setCallStatus("partnerLeft");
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
      message.success("Report successful :)");
      closePeer();
      pendingSignalsRef.current = [];
      setCallStatus("partnerLeft");
    };

    socket.on("video:waiting", onWaitingCount);
    socket.on("video:waitingForPartner", onWaitingForPartner);
    socket.on("video:matched", onMatched);
    socket.on("video:signal", onSignal);
    socket.on("video:chat", onChat);
    socket.on("video:partnerLeft", onPartnerLeft);
    socket.on("video:banned", onBanned);
    socket.on("video:error", onError);
    socket.on("video:reported", onReported);

    return () => {
      socket.off("video:waiting", onWaitingCount);
      socket.off("video:waitingForPartner", onWaitingForPartner);
      socket.off("video:matched", onMatched);
      socket.off("video:signal", onSignal);
      socket.off("video:chat", onChat);
      socket.off("video:partnerLeft", onPartnerLeft);
      socket.off("video:banned", onBanned);
      socket.off("video:error", onError);
      socket.off("video:reported", onReported);
      leaveVideoChat();
      closePeer();
      pendingSignalsRef.current = [];
      stopStream(localStreamRef.current);
      localStreamRef.current = null;
    };
  }, [isMounted]);

  let statusText = "Press start to meet a stranger";
  if (callStatus === "waiting") statusText = "Looking for a stranger";
  if (callStatus === "inCall") statusText = "You are chatting with a stranger";
  if (callStatus === "partnerLeft") statusText = "Stranger disconnected";
  if (callStatus === "banned") statusText = "This account is banned";
  if (waitingCount > 0 && callStatus === "idle")
    statusText = waitingCount + " waiting to video chat";

  const inSession = callStatus === "waiting" || callStatus === "inCall";

  return (
    <Page className="p-4">
      <Container className="w-full min-w-0">
        <Container className="flex-col flex-1 min-w-0 items-center justify-center gap-4">
          <Container className="relative w-full max-w-[960px] basis-auto flex-col items-center bg-surface rounded-lg p-4 gap-4">
            <h1 className="text-center">Talk With Strangers on Video</h1>
            <p className="text-center">
              18+ video chat for lonely people who want a conversation. This is
              not an adult site. Nudity and sexual behavior are banned.
            </p>
            {callStatus === "banned" && (
              <Alert title={statusText} showIcon type="error" />
            )}
            {callStatus === "partnerLeft" && (
              <Alert title={statusText} showIcon type="info" />
            )}
            {callStatus !== "banned" && callStatus !== "partnerLeft" && (
              <p className="text-center">{statusText}</p>
            )}
            <Container
              className={
                "w-full gap-4 " +
                (isMobileOrTablet ? "flex-col" : "flex-row")
              }
            >
              <video
                autoPlay
                className="w-full bg-page rounded-lg"
                muted
                playsInline
                ref={localVideoRef}
              />
              <video
                autoPlay
                className="w-full bg-page rounded-lg"
                playsInline
                ref={remoteVideoRef}
              />
            </Container>
            <Container className="w-full items-center justify-center gap-2 flex-wrap">
              {!inSession && callStatus !== "banned" && (
                <button
                  className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent py-2 px-8 rounded"
                  onClick={startCall}
                >
                  <FontAwesomeIcon className="mr-2" icon={faHandshakeAngle} />
                  Start
                </button>
              )}
              {inSession && (
                <button
                  className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent py-2 px-8 rounded"
                  onClick={() => {
                    closePeer();
                    pendingSignalsRef.current = [];
                    setChatMessages([]);
                    setCallStatus("waiting");
                    nextVideoChat();
                  }}
                >
                  <FontAwesomeIcon className="mr-2" icon={faForward} />
                  Next
                </button>
              )}
              {inSession && (
                <button
                  className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent py-2 px-8 rounded"
                  onClick={stopCall}
                >
                  <FontAwesomeIcon
                    className="mr-2"
                    icon={faPersonWalkingArrowRight}
                  />
                  Stop
                </button>
              )}
              {callStatus === "inCall" && (
                <button
                  className="flex items-center justify-center cursor-pointer text-danger border border-danger bg-surface hover:text-on-accent hover:bg-danger py-2 px-8 rounded"
                  onClick={() => setReportModal(true)}
                >
                  <FontAwesomeIcon
                    className="mr-2"
                    icon={faTriangleExclamation}
                  />
                  Report
                </button>
              )}
            </Container>
            {callStatus === "inCall" && (
              <Container className="w-full flex-col gap-2">
                <Container className="w-full flex-col bg-page rounded-lg p-3 min-h-[120px] max-h-[180px] overflow-auto">
                  {chatMessages.map((chatMessage, index) => (
                    <p
                      className={
                        chatMessage.fromSelf ? "text-accent" : "text-primary"
                      }
                      key={index}
                    >
                      {chatMessage.text}
                    </p>
                  ))}
                </Container>
                <Container className="w-full gap-2">
                  <input
                    className="flex-1 border border-line rounded-lg px-3 py-2 bg-surface text-primary"
                    onChange={(event) => setChatInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter") return;
                      const text = chatInput.trim();
                      if (!text) return;
                      sendVideoChat(text);
                      setChatMessages((messages) => [
                        ...messages,
                        { fromSelf: true, text },
                      ]);
                      setChatInput("");
                    }}
                    placeholder="Type a message"
                    value={chatInput}
                  />
                </Container>
              </Container>
            )}
          </Container>
        </Container>
        <SubscribeColumn slot="1591936277" />
      </Container>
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
    </Page>
  );
}

export default ChatWithStrangersPage;
