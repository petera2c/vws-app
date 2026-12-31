import { Button } from "antd";

import preview from "../../../.storybook/preview";

import EmptyState from ".";

const meta = preview.meta({
  component: EmptyState,
});

export const Default = meta.story({
  args: {
    children: "No vents yet",
  },
});

export const WithAction = meta.story({
  args: {
    action: (
      <Button size="large" type="primary">
        Go Home
      </Button>
    ),
    children: "Page Not Found",
  },
});
