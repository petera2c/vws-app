import preview from "../../../.storybook/preview";

import SeoFaq from ".";

const meta = preview.meta({
  component: SeoFaq,
});

export const Default = meta.story({
  args: {
    faqs: [
      {
        answer:
          "You can read vents and comments without an account. Posting requires a verified email.",
        question: "Can I read without posting?",
      },
      {
        answer: "Video chat is a separate 18+ option for adults who want to talk live.",
        question: "Is the vent chat only video?",
      },
    ],
  },
});
