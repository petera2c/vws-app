import React from "react";
import loadable from "@loadable/component";

import BuddyAvatar from "../../../avatar/Avatar";
import { capitolizeFirstChar } from "../../../util";
import type { UserBasicInfo } from "../../../types";
import {
  toAccessoriesType,
  toClotheType,
  toEyeType,
  toEyebrowType,
  toFacialHairType,
  toMouthType,
  toTopType,
} from "./avatarOption";
import { isBuddyAvatar } from "./avatarStyle";

const Avatar = loadable(() => import("@gamepark/avataaars"), {
  fallback: <div className="size-full" />,
});

type MakeAvatarProps = {
  className?: string;
  displayName?: string;
  size?: string;
  userBasicInfo?: UserBasicInfo;
};

const avatarLetter = (displayName?: string) => {
  const capitolizedDisplayName = capitolizeFirstChar(
    displayName ? displayName : "Anonymous"
  );
  if (capitolizedDisplayName) return capitolizedDisplayName[0];
  return "";
};

const avatarBoxClassName = (size?: string) => {
  if (size === "large")
    return "flex shrink-0 items-center justify-center overflow-hidden rounded-full !size-20 ";
  if (size === "small")
    return "flex shrink-0 items-center justify-center overflow-hidden rounded-full !min-w-8 !size-8 ";
  return "flex shrink-0 items-center justify-center overflow-hidden rounded-full !size-10 ";
};

const avatarLetterClassName = (size?: string) => {
  if (size === "large") return "text-3xl font-bold bg-accent text-on-accent fill-on-accent";
  if (size === "small") return "text-sm font-bold bg-accent text-on-accent fill-on-accent";
  return "text-base font-bold bg-accent text-on-accent fill-on-accent";
};

function MakeAvatar({
  className,
  displayName,
  size,
  userBasicInfo,
}: MakeAvatarProps) {
  const capitolizedDisplayName = avatarLetter(displayName);
  const boxClassName = avatarBoxClassName(size) + (className || "");

  if (userBasicInfo && userBasicInfo.avatar) {
    if (isBuddyAvatar(userBasicInfo.avatar)) {
      return (
        <div className={boxClassName}>
          <BuddyAvatar
            circle
            config={userBasicInfo.avatar}
            style={{ height: "100%", width: "100%" }}
          />
        </div>
      );
    }

    return (
      <div className={boxClassName}>
        <Avatar
          circle
          topType={toTopType(userBasicInfo.avatar.topType)}
          accessoriesType={toAccessoriesType(
            userBasicInfo.avatar.accessoriesType
          )}
          hairColor={userBasicInfo.avatar.hairColor}
          facialHairType={toFacialHairType(
            userBasicInfo.avatar.facialHairType
          )}
          clotheType={toClotheType(userBasicInfo.avatar.clotheType)}
          eyeType={toEyeType(userBasicInfo.avatar.eyeType)}
          eyebrowType={toEyebrowType(userBasicInfo.avatar.eyebrowType)}
          mouthType={toMouthType(userBasicInfo.avatar.mouthType)}
          skinColor={userBasicInfo.avatar.skinColor}
          style={{ height: "100%", width: "100%" }}
          viewBox="12 40 240 240"
        />
      </div>
    );
  }

  return (
    <p className={boxClassName + avatarLetterClassName(size)}>
      {capitolizedDisplayName}
    </p>
  );
}

export default MakeAvatar;
