import preview from "../../.storybook/preview";

import Avatar from "./Avatar";
import { defaultAvatarConfig } from "./options";

const meta = preview.meta({
  component: Avatar,
});

export const Default = meta.story({
  args: {
    circle: true,
    config: defaultAvatarConfig,
  },
  render: (args) => (
    <div className="size-20">
      <Avatar {...args} />
    </div>
  ),
});

export const Gallery = meta.story({
  render: () => (
    <div className="flex flex-wrap gap-3">
      <div className="size-16">
        <Avatar circle config={defaultAvatarConfig} />
      </div>
      <div className="size-16">
        <Avatar
          circle
          config={{
            ...defaultAvatarConfig,
            bodyColor: "mint",
            eyes: "happy",
            top: "ears",
            topColor: "ink",
            accessory: "glasses",
          }}
        />
      </div>
      <div className="size-16">
        <Avatar
          circle
          config={{
            ...defaultAvatarConfig,
            shape: "bean",
            bodyColor: "lilac",
            eyes: "sparkle",
            mouth: "grin",
            top: "bow",
            topColor: "rose",
          }}
        />
      </div>
      <div className="size-16">
        <Avatar
          circle
          config={{
            ...defaultAvatarConfig,
            shape: "cloud",
            bodyColor: "sky",
            eyes: "sleepy",
            mouth: "small",
            top: "beanie",
            topColor: "navy",
            accessory: "headphones",
          }}
        />
      </div>
      <div className="size-16">
        <Avatar
          circle
          config={{
            ...defaultAvatarConfig,
            shape: "drop",
            bodyColor: "coral",
            eyes: "wink",
            mouth: "tongue",
            top: "puff",
            topColor: "rust",
            accessory: "star",
          }}
        />
      </div>
      <div className="size-16">
        <Avatar
          circle
          config={{
            ...defaultAvatarConfig,
            shape: "squircle",
            bodyColor: "cocoa",
            blush: "strong",
            top: "bun",
            topColor: "brown",
            accessory: "scarf",
          }}
        />
      </div>
    </div>
  ),
});

export const MappedFromOldAvatar = meta.story({
  args: {
    circle: true,
    config: {
      accessoriesType: "Round",
      eyeType: "Happy",
      hairColor: "PastelPink",
      mouthType: "Smile",
      skinColor: "Brown",
      topType: "LongHairBun",
    },
  },
  render: (args) => (
    <div className="size-20">
      <Avatar {...args} />
    </div>
  ),
});
