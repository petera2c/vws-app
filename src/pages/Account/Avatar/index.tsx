import React, { useContext, useEffect, useState } from "react";
import loadable from "@loadable/component";

import { faScissors } from "@fortawesome/free-solid-svg-icons";
import { faEye } from "@fortawesome/free-solid-svg-icons";
import { faHatCowboy } from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";
import { faPalette } from "@fortawesome/free-solid-svg-icons";
import { faPencil } from "@fortawesome/free-solid-svg-icons";
import { faGlasses } from "@fortawesome/free-solid-svg-icons";
import { faUserTie } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../../components/containers/Container";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";

import { UserContext } from "../../../context";
import type { Avatar as AvatarInfo } from "../../../types";
import {
  toAccessoriesType,
  toClotheType,
  toEyeType,
  toEyebrowType,
  toFacialHairType,
  toMouthType,
  toTopType,
} from "../../../components/views/MakeAvatar/avatarOption";

import { getUserBasicInfo, useIsMounted } from "../../../util";
import {
  accessoriesArray,
  clothesArray,
  eyebrowArray,
  eyesArray,
  facialHairArray,
  getActiveSection,
  hairColorArray,
  mouthArray,
  saveAvatar,
  skinArray,
  topArray,
} from "./util";

const Avatar = loadable(() => import("@gamepark/avataaars"), {
  fallback: <div style={{ width: "100px", height: "100px" }} />,
});

function AvatarSection() {
  const isMounted = useIsMounted();
  const { setUserBasicInfo, user } = useContext(UserContext);

  const [activeSection, setActiveSection] = useState(0);
  const [avatar, setAvatar] = useState<AvatarInfo>({});
  const sectionsArray = [
    topArray,
    accessoriesArray,
    hairColorArray,
    facialHairArray,
    clothesArray,
    eyesArray,
    eyebrowArray,
    mouthArray,
    skinArray,
  ];

  useEffect(() => {
    getUserBasicInfo((userInfo) => {
      if (userInfo && userInfo.avatar && isMounted())
        setAvatar(userInfo.avatar);
    }, user?.uid);
  }, [isMounted, setAvatar, user]);

  return (
    <Page className="p-4">
      <Container className="w-full flex-1">
        <Container className="flex-col flex-1">
          <Container
            className="overflow-hidden gap-4"
            style={{ maxHeight: "calc(70vh - 80px)" }}
          >
            <Container className="flex-col bg-surface overflow-auto p-4 rounded-lg">
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 0 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(0)}
              >
                <FontAwesomeIcon icon={faHatCowboy} />
                Hair
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 1 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(1)}
              >
                <FontAwesomeIcon icon={faGlasses} />
                Accessories
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 2 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(2)}
              >
                <FontAwesomeIcon icon={faPalette} />
                Hair Color
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 3 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(3)}
              >
                <FontAwesomeIcon icon={faScissors} />
                Facial Hair
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 4 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(4)}
              >
                <FontAwesomeIcon icon={faUserTie} />
                Clothes
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 5 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(5)}
              >
                <FontAwesomeIcon icon={faEye} />
                Eyes
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 6 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(6)}
              >
                <FontAwesomeIcon icon={faPencil} />
                Eyebrows
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 mb-4 " +
                  (activeSection === 7 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(7)}
              >
                <FontAwesomeIcon icon={faFaceSmile} />
                Mouth
              </button>
              <button
                className={
                  "flex items-center text-secondary fill-secondary gap-2 " +
                  (activeSection === 8 ? "!text-accent !fill-accent" : "")
                }
                onClick={() => setActiveSection(8)}
              >
                <FontAwesomeIcon icon={faPalette} />
                Skin
              </button>
            </Container>
            <Container className="flex-1 flex-col overflow-auto bg-surface rounded-lg">
              {sectionsArray[activeSection].map((obj, index) => (
                <Container key={index}>
                  <button
                    className={
                      "flex-1 text-secondary fill-secondary py-4 px-4 " +
                      (index !== sectionsArray[activeSection].length - 1
                        ? "border-b border-line [&.active]:border-accent "
                        : " ") +
                      (obj.value ===
                      avatar[getActiveSection(activeSection) || "topType"]
                        ? "!text-accent !fill-accent"
                        : "")
                    }
                    onClick={() => {
                      const field = getActiveSection(activeSection);
                      if (!field) return;
                      setAvatar({ ...avatar, [field]: obj.value });
                    }}
                  >
                    {obj.name}
                  </button>
                </Container>
              ))}
            </Container>
          </Container>
          <Container className="items-center justify-between mt-4">
            <Avatar
              circle
              topType={toTopType(avatar.topType)}
              accessoriesType={toAccessoriesType(avatar.accessoriesType)}
              hairColor={avatar.hairColor}
              facialHairType={toFacialHairType(avatar.facialHairType)}
              clotheType={toClotheType(avatar.clotheType)}
              eyeType={toEyeType(avatar.eyeType)}
              eyebrowType={toEyebrowType(avatar.eyebrowType)}
              mouthType={toMouthType(avatar.mouthType)}
              skinColor={avatar.skinColor}
              style={{ width: "100px", height: "100px" }}
            />
            <button
              className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent px-4 py-2 rounded"
              onClick={() => saveAvatar(avatar, setUserBasicInfo, user?.uid)}
            >
              Save Avatar
            </button>
          </Container>
        </Container>
        <SubscribeColumn slot="9793400477" />
      </Container>
    </Page>
  );
}

export default AvatarSection;
