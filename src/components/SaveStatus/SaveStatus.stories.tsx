import preview from "../../../.storybook/preview";

import SaveStatus from ".";

const meta = preview.meta({
  component: SaveStatus,
});

export const Idle = meta.story({
  args: {
    status: "idle",
  },
});

export const Saving = meta.story({
  args: {
    status: "saving",
  },
});

export const Saved = meta.story({
  args: {
    status: "saved",
  },
});
