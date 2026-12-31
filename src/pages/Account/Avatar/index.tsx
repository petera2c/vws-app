import React, { useContext, useEffect, useState } from "react";
import loadable from "@loadable/component";
import { Button } from "antd";

import { faScissors } from "@fortawesome/free-solid-svg-icons";
import { faEye } from "@fortawesome/free-solid-svg-icons";
import { faHatCowboy } from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";
import { faPalette } from "@fortawesome/free-solid-svg-icons";
import { faPencil } from "@fortawesome/free-solid-svg-icons";
import { faGlasses } from "@fortawesome/free-solid-svg-icons";
import { faUserTie } from "@fortawesome/free-solid-svg-icons";
import { faHeart } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import BuddyAvatar, {
  accessoryOptions,
  blushOptions,
  bodyColorOptions,
  eyesOptions,
  mouthOptions,
  shapeOptions,
  topColorOptions,
  topOptions,
} from "../../../avatar";
import { readAvatarConfig } from "../../../avatar/readAvatarConfig";
import Container from "../../../components/containers/Container";
import SaveStatus, { useSaveStatus } from "../../../components/SaveStatus";
import LoadingHeart from "../../../components/views/loaders/Heart";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";
import { isBuddyAvatar } from "../../../components/views/MakeAvatar/avatarStyle";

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
  getBuddySection,
  hairColorArray,
  mouthArray,
  saveAvatar,
  skinArray,
  topArray,
} from "./util";

const Avatar = loadable(() => import("@gamepark/avataaars"), {
  fallback: <div className="size-20" />,
});

function AvatarSection() {
  const isMounted = useIsMounted();
  const { setUserBasicInfo, user, userBasicInfo } = useContext(UserContext);

  const [activeSection, setActiveSection] = useState(0);
  const [avatar, setAvatar] = useState<AvatarInfo>({});
  const [avatarLoaded, setAvatarLoaded] = useState(false);
  const { finishSave, startSave, status } = useSaveStatus();
  const buddyAvatar = isBuddyAvatar(avatar);
  const classicSections = [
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
  const buddySections = [
    shapeOptions,
    bodyColorOptions,
    eyesOptions,
    mouthOptions,
    topOptions,
    topColorOptions,
    accessoryOptions,
    blushOptions,
  ];
  const sectionsArray = buddyAvatar ? buddySections : classicSections;

  useEffect(() => {
    if (userBasicInfo.avatar) {
      setAvatar(userBasicInfo.avatar);
      setAvatarLoaded(true);
    }
    getUserBasicInfo((userInfo) => {
      if (!isMounted()) return;
      if (userInfo && userInfo.avatar) setAvatar(userInfo.avatar);
      setAvatarLoaded(true);
    }, user?.uid);
  }, [isMounted, setAvatar, user, userBasicInfo.avatar]);

  const saveNextAvatar = async (nextAvatar: AvatarInfo) => {
    setAvatar(nextAvatar);
    if (!user?.uid) return;
    startSave();
    await saveAvatar(nextAvatar, setUserBasicInfo, user.uid);
    if (isMounted()) finishSave();
  };

  const optionIsSelected = (value: string) => {
    if (buddyAvatar) {
      const field = getBuddySection(activeSection);
      if (!field) return false;
      return readAvatarConfig(avatar)[field] === value;
    }
    const field = getActiveSection(activeSection);
    if (!field) return false;
    return avatar[field] === value;
  };

  return (
    <Page className="p-4">
      {!avatarLoaded && <LoadingHeart />}
      {avatarLoaded && (
      <Container className="w-full flex-1">
        <Container className="flex-col flex-1">
          <Container className="flex-row flex-wrap items-center gap-2 mb-4">
            <Button
              onClick={async () => {
                if (buddyAvatar) return;
                setActiveSection(0);
                await saveNextAvatar({
                  ...avatar,
                  ...readAvatarConfig(avatar),
                  style: "buddy",
                });
              }}
              type={buddyAvatar ? "primary" : "text"}
            >
              Cute
            </Button>
            <Button
              onClick={async () => {
                if (!buddyAvatar) return;
                setActiveSection(0);
                await saveNextAvatar({ ...avatar, style: "avataaars" });
              }}
              type={!buddyAvatar ? "primary" : "text"}
            >
              Human
            </Button>
            <SaveStatus status={status} />
          </Container>
          <Container className="overflow-hidden gap-4 flex-col min-[940px]:flex-row min-[940px]:max-h-[calc(70vh-80px)]">
            <Container className="flex-row flex-wrap bg-surface overflow-auto p-4 rounded-lg gap-2 min-[940px]:flex-col min-[940px]:flex-nowrap min-[940px]:gap-0">
              {!buddyAvatar && (
                <>
              <Button
                onClick={() => setActiveSection(0)}
                type={activeSection === 0 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faHatCowboy} />
                Hair
              </Button>
              <Button
                onClick={() => setActiveSection(1)}
                type={activeSection === 1 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faGlasses} />
                Accessories
              </Button>
              <Button
                onClick={() => setActiveSection(2)}
                type={activeSection === 2 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faPalette} />
                Hair Color
              </Button>
              <Button
                onClick={() => setActiveSection(3)}
                type={activeSection === 3 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faScissors} />
                Facial Hair
              </Button>
              <Button
                onClick={() => setActiveSection(4)}
                type={activeSection === 4 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faUserTie} />
                Clothes
              </Button>
              <Button
                onClick={() => setActiveSection(5)}
                type={activeSection === 5 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faEye} />
                Eyes
              </Button>
              <Button
                onClick={() => setActiveSection(6)}
                type={activeSection === 6 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faPencil} />
                Eyebrows
              </Button>
              <Button
                onClick={() => setActiveSection(7)}
                type={activeSection === 7 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faFaceSmile} />
                Mouth
              </Button>
              <Button
                onClick={() => setActiveSection(8)}
                type={activeSection === 8 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faPalette} />
                Skin
              </Button>
                </>
              )}
              {buddyAvatar && (
                <>
              <Button
                onClick={() => setActiveSection(0)}
                type={activeSection === 0 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faFaceSmile} />
                Shape
              </Button>
              <Button
                onClick={() => setActiveSection(1)}
                type={activeSection === 1 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faPalette} />
                Color
              </Button>
              <Button
                onClick={() => setActiveSection(2)}
                type={activeSection === 2 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faEye} />
                Eyes
              </Button>
              <Button
                onClick={() => setActiveSection(3)}
                type={activeSection === 3 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faFaceSmile} />
                Mouth
              </Button>
              <Button
                onClick={() => setActiveSection(4)}
                type={activeSection === 4 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faHatCowboy} />
                Top
              </Button>
              <Button
                onClick={() => setActiveSection(5)}
                type={activeSection === 5 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faPalette} />
                Top Color
              </Button>
              <Button
                onClick={() => setActiveSection(6)}
                type={activeSection === 6 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faGlasses} />
                Accessory
              </Button>
              <Button
                onClick={() => setActiveSection(7)}
                type={activeSection === 7 ? "primary" : "text"}
              >
                <FontAwesomeIcon icon={faHeart} />
                Blush
              </Button>
                </>
              )}
            </Container>
            <Container className="flex-1 flex-col overflow-auto bg-surface rounded-lg">
              {sectionsArray[activeSection].map((obj, index) => (
                <Container key={index}>
                  <Button
                    block
                    onClick={async () => {
                      if (buddyAvatar) {
                        const field = getBuddySection(activeSection);
                        if (!field) return;
                        const current = readAvatarConfig(avatar);
                        if (current[field] === obj.value) return;
                        const nextConfig = readAvatarConfig({
                          ...current,
                          [field]: obj.value,
                        });
                        await saveNextAvatar({
                          ...avatar,
                          ...nextConfig,
                          style: "buddy",
                        });
                        return;
                      }
                      const field = getActiveSection(activeSection);
                      if (!field) return;
                      if (avatar[field] === obj.value) return;
                      await saveNextAvatar({
                        ...avatar,
                        [field]: obj.value,
                        style: "avataaars",
                      });
                    }}
                    type={optionIsSelected(obj.value) ? "primary" : "text"}
                  >
                    {obj.name}
                  </Button>
                </Container>
              ))}
            </Container>
          </Container>
          <Container className="items-center justify-between mt-4">
            {!buddyAvatar && (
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
              className="size-20"
              viewBox="12 40 240 240"
            />
            )}
            {buddyAvatar && (
              <BuddyAvatar
                circle
                config={avatar}
                className="size-20"
              />
            )}
          </Container>
        </Container>
        <SubscribeColumn />
      </Container>
      )}
    </Page>
  );
}

export default AvatarSection;
