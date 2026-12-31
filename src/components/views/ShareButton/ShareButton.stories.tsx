import preview from "../../../../.storybook/preview";

import ShareButton from ".";

const meta = preview.meta({
  component: ShareButton,
});

export const Default = meta.story({
  args: {
    path: "/vent/example",
  },
});
