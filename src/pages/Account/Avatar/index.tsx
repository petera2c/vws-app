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

const Avatar = loadable(() => import("@gamepark/avataaars"));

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
    <Page className="pa16">
      <Container className="x-fill flex-fill">
        <Container className="column flex-fill">
          <Container
            className="ov-hidden gap16"
            style={{ maxHeight: "calc(70vh - 80px)" }}
          >
            <Container className="column bg-surface ov-auto pa16 br8">
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 0 ? "blue" : "")
                }
                onClick={() => setActiveSection(0)}
              >
                <FontAwesomeIcon icon={faHatCowboy} />
                Hair
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 1 ? "blue" : "")
                }
                onClick={() => setActiveSection(1)}
              >
                <FontAwesomeIcon icon={faGlasses} />
                Accessories
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 2 ? "blue" : "")
                }
                onClick={() => setActiveSection(2)}
              >
                <FontAwesomeIcon icon={faPalette} />
                Hair Color
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 3 ? "blue" : "")
                }
                onClick={() => setActiveSection(3)}
              >
                <FontAwesomeIcon icon={faScissors} />
                Facial Hair
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 4 ? "blue" : "")
                }
                onClick={() => setActiveSection(4)}
              >
                <FontAwesomeIcon icon={faUserTie} />
                Clothes
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 5 ? "blue" : "")
                }
                onClick={() => setActiveSection(5)}
              >
                <FontAwesomeIcon icon={faEye} />
                Eyes
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 6 ? "blue" : "")
                }
                onClick={() => setActiveSection(6)}
              >
                <FontAwesomeIcon icon={faPencil} />
                Eyebrows
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 mb16 " +
                  (activeSection === 7 ? "blue" : "")
                }
                onClick={() => setActiveSection(7)}
              >
                <FontAwesomeIcon icon={faFaceSmile} />
                Mouth
              </button>
              <button
                className={
                  "flex align-center grey-1 gap8 " +
                  (activeSection === 8 ? "blue" : "")
                }
                onClick={() => setActiveSection(8)}
              >
                <FontAwesomeIcon icon={faPalette} />
                Skin
              </button>
            </Container>
            <Container className="flex-fill column ov-auto bg-surface br8">
              {sectionsArray[activeSection].map((obj, index) => (
                <Container key={index}>
                  <button
                    className={
                      "flex-fill grey-1 py16 px16 " +
                      (index !== sectionsArray[activeSection].length - 1
                        ? "border-bottom "
                        : " ") +
                      (obj.value ===
                      avatar[getActiveSection(activeSection) || "topType"]
                        ? "blue"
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
          <Container className="align-center justify-between mt16">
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
              className="button-2 px16 py8 br4"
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
