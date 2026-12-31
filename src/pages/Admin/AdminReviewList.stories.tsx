import preview from "../../../.storybook/preview";

import AdminReviewList from "./AdminReviewList";

const meta = preview.meta({
  component: AdminReviewList,
});

export const Empty = meta.story({
  args: {
    onBan: () => undefined,
    onDismiss: () => undefined,
    reviews: [],
  },
});

export const Flagged = meta.story({
  args: {
    onBan: () => undefined,
    onDismiss: () => undefined,
    reviews: [
      {
        id: "1",
        userID: "reporter",
        displayName: "BusyReporter",
        kind: "reporter",
        posts: 12,
        reportsFiled: 40,
      },
      {
        id: "2",
        userID: "reported",
        displayName: "ReportedUser",
        kind: "reported",
        posts: 30,
        reportsFiled: 2,
        trustedReporters: 3,
      },
    ],
  },
});
