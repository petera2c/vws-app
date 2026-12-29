import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import loadable from "@loadable/component";
import { Space } from "antd";

import { faBaby } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faChampagneGlasses } from "@fortawesome/free-solid-svg-icons";
import { faLandmark } from "@fortawesome/free-solid-svg-icons";
import { faPersonPraying } from "@fortawesome/free-solid-svg-icons";
import { faSchool } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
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
  capitolizeFirstChar,
  getUserBasicInfo,
  useIsMounted,
  userSignUpProgress,
} from "../../util";

const MakeAvatar = loadable(() => import("../views/MakeAvatar"));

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
    <Link
      className="cursor-pointer border-4 border-transparent hover:border-accent hover:text-accent hover:[&_h3]:border-accent hover:[&_h3]:text-accent flex flex-col relative box-border min-w-[min(280px,100%)] w-[20vw] max-w-full overflow-hidden bg-surface rounded-lg p-4"
      to={"/profile?" + userID}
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
                <h6 className="font-normal">Age</h6>
                <h6 className="text-secondary fill-secondary font-normal">
                  {dayjs().year() - dayjs(userInfo.birth_date).year()}
                </h6>
              </Container>
            )}

            {userInfo.gender && (
              <Container className="flex-col">
                <h6 className="font-normal">Gender</h6>
                <h6 className="text-secondary fill-secondary font-normal">{userInfo.gender}</h6>
              </Container>
            )}
            {userInfo.pronouns && (
              <Container className="flex-col">
                <h6 className="font-normal">Pronouns</h6>
                <h6 className="text-secondary fill-secondary font-normal">{userInfo.pronouns}</h6>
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

        {showMessageUser && (
          <Container className="flex-col flex-1 justify-end gap-2">
            {(!user || (user && user.uid !== userID)) && (
              <button
                className="w-full flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent px-4 py-2 rounded-lg"
                onClick={(e) => {
                  e.preventDefault();

                  const userInteractionIssues = userSignUpProgress(user);

                  if (userInteractionIssues) {
                    if (userInteractionIssues === "NSI") setStarterModal(true);
                    return;
                  }

                  startConversation(navigate, user, userID);
                }}
              >
                <FontAwesomeIcon className="mr-2" icon={faComments} />
                <p className="!text-inherit truncate">
                  Message {capitolizeFirstChar(userInfo.displayName)}
                </p>
              </button>
            )}
            {lastOnline && (
              <p className="w-full leading-none">
                Last Seen: {dayjs(lastOnline).fromNow()}
              </p>
            )}
          </Container>
        )}
      </Container>
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Link>
  );
}

export default UserComponent;
