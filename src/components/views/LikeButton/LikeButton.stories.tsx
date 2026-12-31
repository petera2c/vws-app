import preview from "../../../../.storybook/preview";

import LikeButton from ".";

const meta = preview.meta({
  component: LikeButton,
});

export const Default = meta.story({
  args: {
    count: 1,
    liked: false,
  },
});

export const Liked = meta.story({
  args: {
    count: 1,
    liked: true,
  },
});
