export type AvatarShape = "round" | "bean" | "squircle" | "cloud" | "drop";

export type AvatarBodyColor =
  | "peach"
  | "cream"
  | "mint"
  | "sky"
  | "lilac"
  | "coral"
  | "butter"
  | "cocoa"
  | "berry"
  | "slate";

export type AvatarEyes =
  | "dots"
  | "oval"
  | "happy"
  | "sparkle"
  | "sleepy"
  | "wink"
  | "wide";

export type AvatarMouth =
  | "smile"
  | "grin"
  | "small"
  | "o"
  | "cat"
  | "frown"
  | "tongue";

export type AvatarBlush = "none" | "soft" | "strong";

export type AvatarTop =
  | "none"
  | "sprout"
  | "tuft"
  | "bangs"
  | "puff"
  | "bun"
  | "beanie"
  | "bow"
  | "ears"
  | "flop";

export type AvatarTopColor =
  | "ink"
  | "brown"
  | "gold"
  | "rust"
  | "rose"
  | "leaf"
  | "navy"
  | "silver";

export type AvatarAccessory =
  | "none"
  | "glasses"
  | "sunglasses"
  | "headphones"
  | "bandaid"
  | "star"
  | "scarf";

export type AvatarConfig = {
  shape: AvatarShape;
  bodyColor: AvatarBodyColor;
  eyes: AvatarEyes;
  mouth: AvatarMouth;
  blush: AvatarBlush;
  top: AvatarTop;
  topColor: AvatarTopColor;
  accessory: AvatarAccessory;
};

export type SavedAvatar = {
  style?: string;
  shape?: string;
  bodyColor?: string;
  eyes?: string;
  mouth?: string;
  blush?: string;
  top?: string;
  topColor?: string;
  accessory?: string;
  accessoriesType?: string;
  clotheType?: string;
  eyeType?: string;
  eyebrowType?: string;
  facialHairType?: string;
  hairColor?: string;
  mouthType?: string;
  skinColor?: string;
  topType?: string;
};

export type AvatarOption<Value extends string> = {
  name: string;
  value: Value;
};
