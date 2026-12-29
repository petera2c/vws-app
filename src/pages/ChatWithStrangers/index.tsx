import React, { useContext, useEffect, useState } from "react";

import { faHandshakeAngle } from "@fortawesome/free-solid-svg-icons";
import { faPersonWalkingArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";
import SubscribeColumn from "../../components/SubscribeColumn";

import { UserContext } from "../../context";

import {
  isUserInQueueListener,
  leaveQueue,
} from "../../components/Header/util";
import {
  getIsMobileOrTablet,
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import { joinQueue } from "./util";

function ChatWithStrangersPage() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>();
  const [isUserInQueue, setIsUserInQueue] = useState<boolean>();
  const [starterModal, setStarterModal] = useState<boolean | string>();

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    let isUserInQueueUnsubscribe: (() => void) | undefined;

    if (user)
      isUserInQueueUnsubscribe = isUserInQueueListener(
        isMounted,
        setIsUserInQueue,
        user.uid
      );

    return () => {
      if (isUserInQueueUnsubscribe) isUserInQueueUnsubscribe();
    };
  }, [isMounted, user]);

  return (
    <Page className="p-4">
      <Container className="">
        <Container className="flex-col flex-1 items-center justify-center gap-8">
          <Container className="relative min-w-[280px] w-[35vw] basis-auto flex-col items-center bg-surface rounded-lg p-8">
            <h1 className="text-center">Chat With Strangers</h1>
            <p className="text-center">
              This button will only connect you with someone you have no current
              conversations with :)
            </p>
          </Container>
          {isUserInQueue ? (
            <Container
              className="relative min-w-[280px] w-[35vw] basis-auto flex-col cursor-pointer border-4 border-transparent hover:border-accent hover:text-accent hover:[&_h3]:border-accent hover:[&_h3]:text-accent bg-surface rounded-lg"
              onClick={() => {
                const userInteractionIssues = userSignUpProgress(user);

                if (userInteractionIssues) {
                  if (userInteractionIssues === "NSI") setStarterModal(true);
                  return;
                }

                leaveQueue(user.uid);
              }}
            >
              <Container
                className={
                  "flex-col w-full flex-1 items-center justify-center " +
                  (isMobileOrTablet ? "py-8" : "py-16")
                }
              >
                <FontAwesomeIcon
                  className="!text-accent !fill-accent mb-2"
                  icon={faPersonWalkingArrowRight}
                  size="2x"
                />
                <h2 className="!text-inherit text-center">Leave Queue</h2>
              </Container>
            </Container>
          ) : (
            <Container
              className="relative min-w-[280px] w-[35vw] basis-auto flex-col cursor-pointer border-4 border-transparent hover:border-accent hover:text-accent hover:[&_h3]:border-accent hover:[&_h3]:text-accent bg-surface rounded-lg"
              onClick={() => {
                const userInteractionIssues = userSignUpProgress(user);

                if (userInteractionIssues) {
                  if (userInteractionIssues === "NSI") setStarterModal(true);
                  return;
                }

                joinQueue(user.uid);
              }}
            >
              <Container
                className={
                  "flex-col w-full flex-1 items-center justify-center " +
                  (isMobileOrTablet ? "py-8" : "py-16")
                }
              >
                <FontAwesomeIcon
                  className="!text-accent !fill-accent mb-2"
                  icon={faHandshakeAngle}
                  size="2x"
                />
                <h2 className="!text-inherit text-center">Start Chatting</h2>
              </Container>
            </Container>
          )}
        </Container>
        <SubscribeColumn slot="1591936277" />
      </Container>
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Page>
  );
}

export default ChatWithStrangersPage;
