import type {
  AvatarAccessory,
  AvatarBlush,
  AvatarBodyColor,
  AvatarConfig,
  AvatarEyes,
  AvatarMouth,
  AvatarOption,
  AvatarShape,
  AvatarTop,
  AvatarTopColor,
} from "./types";

export const defaultAvatarConfig: AvatarConfig = {
  shape: "round",
  bodyColor: "peach",
  eyes: "dots",
  mouth: "smile",
  blush: "soft",
  top: "sprout",
  topColor: "leaf",
  accessory: "none",
};

export const shapeOptions: AvatarOption<AvatarShape>[] = [
  { value: "round", name: "Round" },
  { value: "bean", name: "Bean" },
  { value: "squircle", name: "Soft square" },
  { value: "cloud", name: "Cloud" },
  { value: "drop", name: "Drop" },
];

export const bodyColorOptions: AvatarOption<AvatarBodyColor>[] = [
  { value: "peach", name: "Peach" },
  { value: "cream", name: "Cream" },
  { value: "mint", name: "Mint" },
  { value: "sky", name: "Sky" },
  { value: "lilac", name: "Lilac" },
  { value: "coral", name: "Coral" },
  { value: "butter", name: "Butter" },
  { value: "cocoa", name: "Cocoa" },
  { value: "berry", name: "Berry" },
  { value: "slate", name: "Slate" },
];

export const eyesOptions: AvatarOption<AvatarEyes>[] = [
  { value: "dots", name: "Dots" },
  { value: "oval", name: "Oval" },
  { value: "happy", name: "Happy" },
  { value: "sparkle", name: "Sparkle" },
  { value: "sleepy", name: "Sleepy" },
  { value: "wink", name: "Wink" },
  { value: "wide", name: "Wide" },
];

export const mouthOptions: AvatarOption<AvatarMouth>[] = [
  { value: "smile", name: "Smile" },
  { value: "grin", name: "Grin" },
  { value: "small", name: "Small" },
  { value: "o", name: "Oh" },
  { value: "cat", name: "Cat" },
  { value: "frown", name: "Frown" },
  { value: "tongue", name: "Tongue" },
];

export const blushOptions: AvatarOption<AvatarBlush>[] = [
  { value: "none", name: "None" },
  { value: "soft", name: "Soft" },
  { value: "strong", name: "Strong" },
];

export const topOptions: AvatarOption<AvatarTop>[] = [
  { value: "none", name: "None" },
  { value: "sprout", name: "Sprout" },
  { value: "tuft", name: "Tuft" },
  { value: "bangs", name: "Bangs" },
  { value: "puff", name: "Puff" },
  { value: "bun", name: "Bun" },
  { value: "beanie", name: "Beanie" },
  { value: "bow", name: "Bow" },
  { value: "ears", name: "Ears" },
  { value: "flop", name: "Flop" },
];

export const topColorOptions: AvatarOption<AvatarTopColor>[] = [
  { value: "ink", name: "Ink" },
  { value: "brown", name: "Brown" },
  { value: "gold", name: "Gold" },
  { value: "rust", name: "Rust" },
  { value: "rose", name: "Rose" },
  { value: "leaf", name: "Leaf" },
  { value: "navy", name: "Navy" },
  { value: "silver", name: "Silver" },
];

export const accessoryOptions: AvatarOption<AvatarAccessory>[] = [
  { value: "none", name: "None" },
  { value: "glasses", name: "Glasses" },
  { value: "sunglasses", name: "Sunglasses" },
  { value: "headphones", name: "Headphones" },
  { value: "bandaid", name: "Bandaid" },
  { value: "star", name: "Star" },
  { value: "scarf", name: "Scarf" },
];
