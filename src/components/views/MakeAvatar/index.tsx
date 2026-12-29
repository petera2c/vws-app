import React from "react";
import loadable from "@loadable/component";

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
    return "flex shrink-0 items-center justify-center rounded-full !size-[148px] ";
  if (size === "small")
    return "flex shrink-0 items-center justify-center rounded-full !min-w-12 !size-12 ";
  return "flex shrink-0 items-center justify-center rounded-full !size-[60px] ";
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
          style={{ height: "100%" }}
        />
      </div>
    );
  }

  if (size === "large")
    return (
      <p
        className={
          boxClassName +
          "font-bold bg-accent text-on-accent fill-on-accent"
        }
        style={{ fontSize: "48px" }}
      >
        {capitolizedDisplayName}
      </p>
    );

  return (
    <p
      className={
        boxClassName +
        "text-xl font-bold bg-accent text-on-accent fill-on-accent"
      }
    >
      {capitolizedDisplayName}
    </p>
  );
}

export default MakeAvatar;
