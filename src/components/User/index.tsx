import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Button, Space } from "antd";

import { faBaby } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faChampagneGlasses } from "@fortawesome/free-solid-svg-icons";
import { faLandmark } from "@fortawesome/free-solid-svg-icons";
import { faPersonPraying } from "@fortawesome/free-solid-svg-icons";
import { faSchool } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import MakeAvatar from "../views/MakeAvatar";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type { UserBasicInfo } from "../../types";

import { startConversation } from "../../components/Vent/util";
import {
  educationList,
  kidsList,
  partyingList,
  politicalBeliefsList,
} from "../../PersonalOptions";
import {
  calculateKarma,
  getUserBasicInfo,
  profileHref,
  useIsMounted,
  userSignUpProgress,
} from "../../util";

dayjs.extend(relativeTime);

const listLabel = (list: string[], value: string | number) => {
  if (typeof value === "number") return list[value];
  return value;
};

type UserComponentProps = {
  additionalUserInfo?: UserBasicInfo;
  displayName?: string;
  isUserOnline?: boolean;
  lastOnline?: number;
  showAdditionaluserInformation?: boolean;
  showMessageUser?: boolean;
  userID?: string;
};

function UserComponent({
  additionalUserInfo,
  displayName,
  isUserOnline,
  lastOnline,
  showAdditionaluserInformation,
  showMessageUser,
  userID,
}: UserComponentProps) {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [userInfo, setUserInfo] = useState<UserBasicInfo>({ displayName });
  const [starterModal, setStarterModal] = useState(false);

  const [karmaPoints, setKarmaPoints] = useState(0);

  useEffect(() => {
    getUserBasicInfo((newUserInfo) => {
      if (isMounted) {
        setUserInfo(newUserInfo);
        setKarmaPoints(calculateKarma(newUserInfo));
      }
    }, userID);
  }, [isMounted, userID]);

  return (
    <Container className="flex flex-col relative box-border min-w-[min(280px,100%)] w-[280px] max-w-full overflow-hidden bg-surface rounded-lg p-4">
      <Link
        className="flex flex-col"
        to={profileHref(userID || "")}
      >
      <Container className="flex-col w-full flex-1 gap-2">
        <Container className="w-full items-center justify-center">
          <MakeAvatar
            displayName={userInfo.displayName}
            size="large"
            userBasicInfo={userInfo}
          />
        </Container>

        <Container className="flex-1 justify-end flex-col gap-1">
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
          <p className="leading-none">{karmaPoints} Karma Points</p>
        </Container>
        {(userInfo.birth_date || userInfo.gender || userInfo.pronouns) && (
          <Container className="gap-2">
            {Boolean(
              dayjs().year() - dayjs(userInfo.birth_date).year()
            ) && (
              <Container className="flex-col">
                <p className="font-normal">Age</p>
                <p className="text-secondary fill-secondary font-normal">
                  {dayjs().year() - dayjs(userInfo.birth_date).year()}
                </p>
              </Container>
            )}

            {userInfo.gender && (
              <Container className="flex-col">
                <p className="font-normal">Gender</p>
                <p className="text-secondary fill-secondary font-normal">{userInfo.gender}</p>
              </Container>
            )}
            {userInfo.pronouns && (
              <Container className="flex-col">
                <p className="font-normal">Pronouns</p>
                <p className="text-secondary fill-secondary font-normal">{userInfo.pronouns}</p>
              </Container>
            )}
          </Container>
        )}

        {showAdditionaluserInformation && (
          <Space wrap>
            {additionalUserInfo.education !== undefined && (
              <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                <p>
                  <FontAwesomeIcon className="mr-2" icon={faSchool} />
                  {listLabel(educationList, additionalUserInfo.education)}
                </p>
              </Container>
            )}
            {additionalUserInfo.kids !== undefined && (
              <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                <p>
                  <FontAwesomeIcon className="mr-2" icon={faBaby} />
                  {listLabel(kidsList, additionalUserInfo.kids)}
                </p>
              </Container>
            )}
            {additionalUserInfo.partying !== undefined && (
              <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                <p>
                  <FontAwesomeIcon className="mr-2" icon={faChampagneGlasses} />
                  {listLabel(partyingList, additionalUserInfo.partying)}
                </p>
              </Container>
            )}
            {additionalUserInfo.politics !== undefined && (
              <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                <p>
                  <FontAwesomeIcon className="mr-2" icon={faLandmark} />
                  {listLabel(politicalBeliefsList, additionalUserInfo.politics)}
                </p>
              </Container>
            )}
            {additionalUserInfo.religion !== undefined && (
              <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                <p>
                  <FontAwesomeIcon className="mr-2" icon={faPersonPraying} />
                  {additionalUserInfo.religion}
                </p>
              </Container>
            )}
          </Space>
        )}
      </Container>
      </Link>

        {showMessageUser && (
          <Container className="flex-col flex-1 justify-end gap-2">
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
              <p className="w-full leading-none truncate">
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
