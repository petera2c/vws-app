import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Button } from "antd";

import { faComments } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import MakeAvatar from "../views/MakeAvatar";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type { UserBasicInfo } from "../../types";

import { startConversation } from "../../components/Vent/util";
import {
  calculateKarma,
  getUserBasicInfo,
  profileHref,
  useIsMounted,
  userSignUpProgress,
} from "../../util";

dayjs.extend(relativeTime);

type UserComponentProps = {
  displayName?: string;
  isUserOnline?: boolean;
  lastOnline?: number;
  showMessageUser?: boolean;
  userBasicInfo?: UserBasicInfo;
  userID?: string;
};

function UserComponent({
  displayName,
  isUserOnline,
  lastOnline,
  showMessageUser,
  userBasicInfo,
  userID,
}: UserComponentProps) {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState<UserBasicInfo>({ displayName });
  const [starterModal, setStarterModal] = useState(false);

  const [karmaPoints, setKarmaPoints] = useState(0);

  useEffect(() => {
    if (userBasicInfo) {
      if (isMounted) {
        setUserInfo(userBasicInfo);
        setKarmaPoints(calculateKarma(userBasicInfo));
      }
      return;
    }
    getUserBasicInfo((newUserInfo) => {
      if (isMounted) {
        setUserInfo(newUserInfo);
        setKarmaPoints(calculateKarma(newUserInfo));
      }
    }, userID);
  }, [isMounted, userBasicInfo, userID]);

  return (
    <Container className="flex flex-col relative box-border min-w-[min(280px,100%)] w-[280px] max-w-full overflow-hidden bg-surface rounded-lg p-4 gap-4">
      <Link
        className="flex flex-col w-full"
        to={profileHref(userID || "")}
      >
      <Container className="flex-col w-full items-center gap-3">
        <Container className="w-full items-center justify-center">
          <MakeAvatar
            displayName={userInfo.displayName}
            size="large"
            userBasicInfo={userInfo}
          />
        </Container>

        <Container className="w-full items-center flex-col gap-2">
          <Container className="w-full items-center flex shrink-0 flex-wrap gap-2">
            <DisplayName
              big
              displayName={userInfo.displayName}
              isLink={false}
              isUserOnline={isUserOnline}
              noAvatar
              noBadgeOnClick
              userBasicInfo={userInfo}
            />
          </Container>
          <p className="w-full leading-none text-center">{karmaPoints} Karma Points</p>
        </Container>
        {(userInfo.birth_date || userInfo.gender || userInfo.pronouns) && (
          <Container className="w-full justify-center gap-2">
            {Boolean(
              dayjs().year() - dayjs(userInfo.birth_date).year()
            ) && (
              <Container className="flex-col items-center">
                <p className="font-normal">Age</p>
                <p className="text-secondary fill-secondary font-normal">
                  {dayjs().year() - dayjs(userInfo.birth_date).year()}
                </p>
              </Container>
            )}

            {userInfo.gender && (
              <Container className="flex-col items-center">
                <p className="font-normal">Gender</p>
                <p className="text-secondary fill-secondary font-normal">{userInfo.gender}</p>
              </Container>
            )}
            {userInfo.pronouns && (
              <Container className="flex-col items-center">
                <p className="font-normal">Pronouns</p>
                <p className="text-secondary fill-secondary font-normal">{userInfo.pronouns}</p>
              </Container>
            )}
          </Container>
        )}
      </Container>
      </Link>

        {showMessageUser && (
          <Container className="flex-col w-full mt-auto gap-3">
            {(!user || (user && user.uid !== userID)) && (
              <Button
                className="w-full"
                onClick={() => {
                  const userInteractionIssues = userSignUpProgress(user);

                  if (userInteractionIssues) {
                    if (userInteractionIssues === "NSI") setStarterModal(true);
                    return;
                  }

                  startConversation(navigate, user, userID);
                }}
              >
                <FontAwesomeIcon className="mr-2" icon={faComments} />
                Message
              </Button>
            )}
            {lastOnline && (
              <p className="w-full leading-none truncate text-center">
                Last Seen: {dayjs(lastOnline).fromNow()}
              </p>
            )}
          </Container>
        )}
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Container>
  );
}

export default UserComponent;
