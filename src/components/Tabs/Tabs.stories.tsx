import preview from "../../../.storybook/preview";

import Tabs from ".";

const meta = preview.meta({
  component: Tabs,
});

export const Default = meta.story({
  args: {
    items: [
      { children: "Recent vents", key: "recent", label: "Recent" },
      { children: "Top vents", key: "top", label: "Top" },
    ],
  },
});
