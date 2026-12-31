import preview from "../../../../.storybook/preview";

import KarmaBadge from ".";

const meta = preview.meta({
  component: KarmaBadge,
});

export const Shield = meta.story({
  args: {
    noOnClick: true,
    userBasicInfo: { displayName: "alex", karma: 80 },
  },
});

export const Moderator = meta.story({
  args: {
    noOnClick: true,
    userBasicInfo: { displayName: "mod", is_admin: true, karma: 1200 },
  },
});
