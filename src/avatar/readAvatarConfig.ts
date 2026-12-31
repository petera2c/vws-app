import { defaultAvatarConfig } from "./options";
import type {
  AvatarAccessory,
  AvatarBlush,
  AvatarBodyColor,
  AvatarConfig,
  AvatarEyes,
  AvatarMouth,
  AvatarShape,
  AvatarTop,
  AvatarTopColor,
  SavedAvatar,
} from "./types";

const readField = (value: object, key: string) => {
  for (const [itemKey, item] of Object.entries(value)) {
    if (itemKey === key) return item;
  }
};

const readString = (value: object, key: string) => {
  const field = readField(value, key);
  if (typeof field === "string") return field;
};

const isShape = (value: string): value is AvatarShape => {
  return (
    value === "round" ||
    value === "bean" ||
    value === "squircle" ||
    value === "cloud" ||
    value === "drop"
  );
};

const isBodyColor = (value: string): value is AvatarBodyColor => {
  return (
    value === "peach" ||
    value === "cream" ||
    value === "mint" ||
    value === "sky" ||
    value === "lilac" ||
    value === "coral" ||
    value === "butter" ||
    value === "cocoa" ||
    value === "berry" ||
    value === "slate"
  );
};

const isEyes = (value: string): value is AvatarEyes => {
  return (
    value === "dots" ||
    value === "oval" ||
    value === "happy" ||
    value === "sparkle" ||
    value === "sleepy" ||
    value === "wink" ||
    value === "wide"
  );
};

const isMouth = (value: string): value is AvatarMouth => {
  return (
    value === "smile" ||
    value === "grin" ||
    value === "small" ||
    value === "o" ||
    value === "cat" ||
    value === "frown" ||
    value === "tongue"
  );
};

const isBlush = (value: string): value is AvatarBlush => {
  return value === "none" || value === "soft" || value === "strong";
};

const isTop = (value: string): value is AvatarTop => {
  return (
    value === "none" ||
    value === "sprout" ||
    value === "tuft" ||
    value === "bangs" ||
    value === "puff" ||
    value === "bun" ||
    value === "beanie" ||
    value === "bow" ||
    value === "ears" ||
    value === "flop"
  );
};

const isTopColor = (value: string): value is AvatarTopColor => {
  return (
    value === "ink" ||
    value === "brown" ||
    value === "gold" ||
    value === "rust" ||
    value === "rose" ||
    value === "leaf" ||
    value === "navy" ||
    value === "silver"
  );
};

const isAccessory = (value: string): value is AvatarAccessory => {
  return (
    value === "none" ||
    value === "glasses" ||
    value === "sunglasses" ||
    value === "headphones" ||
    value === "bandaid" ||
    value === "star" ||
    value === "scarf"
  );
};

const hasNewAvatarFields = (value: object) => {
  return Boolean(
    readString(value, "shape") ||
      readString(value, "bodyColor") ||
      readString(value, "eyes") ||
      readString(value, "top")
  );
};

const mapSkinColor = (value?: string): AvatarBodyColor => {
  if (value === "Pale" || value === "Light") return "cream";
  if (value === "Yellow") return "butter";
  if (value === "Tanned") return "peach";
  if (value === "Brown") return "cocoa";
  if (value === "DarkBrown" || value === "Black") return "slate";
  return defaultAvatarConfig.bodyColor;
};

const mapEyes = (value?: string): AvatarEyes => {
  if (value === "Happy") return "happy";
  if (value === "Hearts") return "sparkle";
  if (value === "Close" || value === "Squint") return "sleepy";
  if (value === "Wink" || value === "WinkWacky") return "wink";
  if (value === "Surprised" || value === "Dizzy" || value === "EyeRoll")
    return "wide";
  if (value === "Cry") return "oval";
  return "dots";
};

const mapMouth = (value?: string): AvatarMouth => {
  if (value === "Smile" || value === "Twinkle") return "smile";
  if (value === "Tongue") return "tongue";
  if (value === "Sad" || value === "Concerned") return "frown";
  if (value === "ScreamOpen" || value === "Disbelief" || value === "Eating")
    return "o";
  if (value === "Grimace") return "cat";
  if (value === "Serious") return "small";
  return "smile";
};

const mapTop = (value?: string): AvatarTop => {
  if (!value || value === "NoHair") return "none";
  if (
    value === "Hat" ||
    value === "Hijab" ||
    value === "Turban" ||
    value === "WinterHat1" ||
    value === "WinterHat3" ||
    value === "WinterHat4"
  )
    return "beanie";
  if (value === "LongHairBun") return "bun";
  if (value === "LongHairFrida") return "bow";
  if (
    value === "LongHairBob" ||
    value === "LongHairStraight" ||
    value === "LongHairStraight2" ||
    value === "LongHairStraightStrand" ||
    value === "LongHairMiaWallace"
  )
    return "bangs";
  if (
    value === "LongHairBigHair" ||
    value === "LongHairCurly" ||
    value === "LongHairCurvy" ||
    value === "LongHairFro" ||
    value === "LongHairFroBand" ||
    value === "LongHairDreads"
  )
    return "puff";
  if (value === "Eyepatch") return "tuft";
  if (value?.startsWith("ShortHair") || value === "LongHairNotTooLong")
    return "tuft";
  if (value === "LongHairShavedSides") return "flop";
  return "tuft";
};

const mapTopColor = (value?: string): AvatarTopColor => {
  if (value === "Black") return "ink";
  if (value === "Brown" || value === "BrownDark" || value === "Auburn")
    return "brown";
  if (value === "Blonde" || value === "BlondeGolden") return "gold";
  if (value === "Red") return "rust";
  if (value === "PastelPink") return "rose";
  if (value === "Blue") return "navy";
  if (value === "Platinum" || value === "SilverGray") return "silver";
  return defaultAvatarConfig.topColor;
};

const mapAccessory = (
  accessoriesType?: string,
  topType?: string
): AvatarAccessory => {
  if (topType === "Eyepatch") return "bandaid";
  if (
    accessoriesType === "Kurt" ||
    accessoriesType === "Sunglasses" ||
    accessoriesType === "Wayfarers"
  )
    return "sunglasses";
  if (
    accessoriesType === "Prescription01" ||
    accessoriesType === "Prescription02" ||
    accessoriesType === "Round"
  )
    return "glasses";
  return "none";
};

const readNewAvatarConfig = (value: object): AvatarConfig => {
  const shape = readString(value, "shape");
  const bodyColor = readString(value, "bodyColor");
  const eyes = readString(value, "eyes");
  const mouth = readString(value, "mouth");
  const blush = readString(value, "blush");
  const top = readString(value, "top");
  const topColor = readString(value, "topColor");
  const accessory = readString(value, "accessory");

  const config: AvatarConfig = { ...defaultAvatarConfig };
  if (shape && isShape(shape)) config.shape = shape;
  if (bodyColor && isBodyColor(bodyColor)) config.bodyColor = bodyColor;
  if (eyes && isEyes(eyes)) config.eyes = eyes;
  if (mouth && isMouth(mouth)) config.mouth = mouth;
  if (blush && isBlush(blush)) config.blush = blush;
  if (top && isTop(top)) config.top = top;
  if (topColor && isTopColor(topColor)) config.topColor = topColor;
  if (accessory && isAccessory(accessory)) config.accessory = accessory;
  return config;
};

const readLegacyAvatarConfig = (value: object): AvatarConfig => {
  return {
    shape: defaultAvatarConfig.shape,
    bodyColor: mapSkinColor(readString(value, "skinColor")),
    eyes: mapEyes(readString(value, "eyeType")),
    mouth: mapMouth(readString(value, "mouthType")),
    blush: "soft",
    top: mapTop(readString(value, "topType")),
    topColor: mapTopColor(readString(value, "hairColor")),
    accessory: mapAccessory(
      readString(value, "accessoriesType"),
      readString(value, "topType")
    ),
  };
};

export const readAvatarConfig = (value: unknown): AvatarConfig => {
  if (!value || typeof value !== "object" || Array.isArray(value))
    return { ...defaultAvatarConfig };
  if (hasNewAvatarFields(value)) return readNewAvatarConfig(value);
  return readLegacyAvatarConfig(value);
};

export const readSavedAvatar = (value: unknown): SavedAvatar | undefined => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const avatar: SavedAvatar = {};
  const keys = [
    "style",
    "shape",
    "bodyColor",
    "eyes",
    "mouth",
    "blush",
    "top",
    "topColor",
    "accessory",
    "accessoriesType",
    "clotheType",
    "eyeType",
    "eyebrowType",
    "facialHairType",
    "hairColor",
    "mouthType",
    "skinColor",
    "topType",
  ];
  for (const key of keys) {
    const field = readString(value, key);
    if (!field) continue;
    if (key === "style") avatar.style = field;
    else if (key === "shape") avatar.shape = field;
    else if (key === "bodyColor") avatar.bodyColor = field;
    else if (key === "eyes") avatar.eyes = field;
    else if (key === "mouth") avatar.mouth = field;
    else if (key === "blush") avatar.blush = field;
    else if (key === "top") avatar.top = field;
    else if (key === "topColor") avatar.topColor = field;
    else if (key === "accessory") avatar.accessory = field;
    else if (key === "accessoriesType") avatar.accessoriesType = field;
    else if (key === "clotheType") avatar.clotheType = field;
    else if (key === "eyeType") avatar.eyeType = field;
    else if (key === "eyebrowType") avatar.eyebrowType = field;
    else if (key === "facialHairType") avatar.facialHairType = field;
    else if (key === "hairColor") avatar.hairColor = field;
    else if (key === "mouthType") avatar.mouthType = field;
    else if (key === "skinColor") avatar.skinColor = field;
    else if (key === "topType") avatar.topType = field;
  }
  return avatar;
};
