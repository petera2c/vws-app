import React, { useEffect, useState } from "react";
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

const Avatar = loadable(() => import("@gamepark/avataaars"));

type MakeAvatarProps = {
  className?: string;
  displayName?: string;
  size?: string;
  userBasicInfo?: UserBasicInfo;
};

function MakeAvatar({
  className,
  displayName,
  size,
  userBasicInfo,
}: MakeAvatarProps) {
  const [capitolizedDisplayName, setCapitolizedDisplayName] = useState("");

  useEffect(() => {
    setCapitolizedDisplayName(
      capitolizeFirstChar(displayName ? displayName : "Anonymous")[0]
    );
  }, [displayName]);

  if (userBasicInfo && userBasicInfo.avatar) {
    if (size === "large")
      return (
        <div className={"avatar large " + className}>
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
    else if (size === "small")
      return (
        <div className={"avatar small " + className}>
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
    else
      return (
        <div className={"avatar " + className}>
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
  } else {
    if (size === "large")
      return (
        <p
          className={"avatar semi-large bold bg-blue white " + className}
          style={{ fontSize: "48px" }}
        >
          {capitolizedDisplayName}
        </p>
      );
    else if (size === "small")
      return (
        <p
          className={"avatar very-small fs-20 bold bg-blue white " + className}
        >
          {capitolizedDisplayName}
        </p>
      );
    else
      return (
        <p className={"avatar small fs-20 bold bg-blue white " + className}>
          {capitolizedDisplayName}
        </p>
      );
  }
}

export default MakeAvatar;
