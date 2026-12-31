import {
  getLanding,
  landingPages,
  postVentFaqs,
  type FaqItem,
} from "./landings";

export const siteOrigin = "https://www.ventwithstrangers.com";
export const siteName = "Vent With Strangers";
export const ventPreviewImage = siteOrigin + "/vent-preview.jpg";
export const chatPreviewImage = siteOrigin + "/chat-preview.jpg";
export const friendsPreviewImage = siteOrigin + "/friends-preview.jpg";
export const quotesPreviewImage = siteOrigin + "/quotes-preview.jpg";
export const askPreviewImage = siteOrigin + "/ask-preview.jpg";
export const defaultImage = ventPreviewImage;

export type PageSeo = {
  body: string[];
  canonicalPath?: string;
  description: string;
  faqs?: FaqItem[];
  heading: string;
  image?: string;
  jsonLd?: unknown[];
  noindex?: boolean;
  ogType?: string;
  ogUrl?: string;
  title: string;
};

const landingImage = (path: string) => {
  if (path === "/omegle-alternative") return chatPreviewImage;
  return ventPreviewImage;
};

const landingSeo = Object.fromEntries(
  landingPages.map((landing) => [
    landing.path,
    {
      title: landing.title,
      description: landing.description,
      heading: landing.heading,
      body: landing.intro,
      faqs: landing.faqs,
      image: landingImage(landing.path),
    } satisfies PageSeo,
  ])
);

const pageSeoByPath: Record<string, PageSeo> = {
  "/": {
    title: "Vent to Strangers Online | Vent With Strangers",
    description:
      "Vent to strangers online, read other people's vents, and get supportive comments. Vent With Strangers is a community for people who need someone to listen.",
    heading: "Vent With Strangers",
    body: [],
  },
  "/chat-with-strangers": {
    title: "Talk With Strangers on Video | 18+ Conversation Chat",
    description:
      "18+ video chat for lonely people who want to talk. Meet a stranger, have a conversation, and tap Next if you want someone new. Nudity and sexual behavior are banned.",
    heading: "Talk With Strangers on Video",
    image: chatPreviewImage,
    body: [
      "This video chat is for adults 18 and older who want a real conversation. People come here because they feel lonely, bored, or just want to talk to someone new.",
      "Sign in, add your birthday, and press Start. You will be matched with another adult for a video conversation. You can type as well as talk. Press Next to meet someone else, or Stop to leave.",
      "This is not an adult site and not a place for sexual content. Nudity, masturbation, and sexual behavior are banned. Use Report if someone breaks the rules.",
    ],
  },
  "/make-friends": {
    title: "Make Friends Online | Vent With Strangers",
    description:
      "Make friends online after filling out your profile. Vent With Strangers matches you with people who share your interests.",
    heading: "Make Friends Online",
    image: friendsPreviewImage,
    body: [
      "Making friends online can help when you feel lonely. Fill out your profile and Vent With Strangers can match you with people who share your interests.",
    ],
  },
  "/people-online": {
    title: "People Online Now | Meet Someone to Talk To",
    description:
      "See who is online right now on Vent With Strangers. Start a conversation, send a message, or meet someone new.",
    heading: "People Online",
    image: friendsPreviewImage,
    body: [
      "These are people online right now on Vent With Strangers. Start a conversation with someone who is here to listen.",
    ],
  },
  "/rules": {
    title: "Rules | Vent With Strangers",
    description:
      "Vent With Strangers rules: be kind, no harassment, and no sexual content. Video chat is 18+ and for conversation only.",
    heading: "VWS Rules",
    body: [
      "Be kind. No harassment, hate, or creepy behavior. Video chat is 18+ and for conversation. Nudity and sexual behavior are banned.",
    ],
  },
  "/site-info": {
    title: "About Vent With Strangers",
    description:
      "Vent With Strangers is an anonymous venting community with 18+ video chat for people who want to talk.",
    heading: "Vent Online With People Who Care",
    body: [
      "This is a website for people who want to be heard and people who want to listen. You can vent anonymously, comment with support, and talk with strangers.",
    ],
  },
  "/vent-to-strangers": {
    title: "Post a Vent | Vent With Strangers",
    description:
      "Write a vent and share it with people who are here to listen. Post anonymously if you want, then come back for supportive comments.",
    heading: "Post a Vent",
    faqs: postVentFaqs,
    body: [],
  },
  "/privacy-policy": {
    title: "Privacy Policy | Vent With Strangers",
    description:
      "Privacy policy for Vent With Strangers, including what we collect and how we use it.",
    heading: "Privacy Policy for Vent With Strangers",
    body: [
      "This privacy policy explains what information Vent With Strangers collects and how it is used.",
    ],
  },
  "/feel-good-quotes-month": {
    title: "Feel Good Quotes | Vent With Strangers",
    description:
      "Read feel good quotes from contest winners, collected to make your day a little better.",
    heading: "Feel Good Quotes",
    image: quotesPreviewImage,
    body: [
      "Quotes from contest winners on Vent With Strangers, collected to make your day a little better.",
    ],
  },
  "/quote-contest": {
    title: "Feel Good Quote Contest | Vent With Strangers",
    description:
      "Submit a feel good quote. Each month the community votes, and the winner is featured on the site.",
    heading: "Feel Good Quote Contest",
    image: quotesPreviewImage,
    body: [
      "Submit a feel good quote. Each month the community votes, and the winner is featured on the site.",
    ],
  },
  "/recent": {
    title: "Recent Vents | Vent With Strangers",
    description: "Read the most recent anonymous vents on Vent With Strangers.",
    heading: "Recent Vents",
    body: ["The newest anonymous vents from the Vent With Strangers community."],
  },
  "/tags": {
    title: "Vent Tags | Vent With Strangers",
    description:
      "Browse vents by tag, including anxiety, bullying, depression, family, and school.",
    heading: "Vent Tags",
    body: [
      "Read vents by topic. Vent With Strangers is a place to talk about hard things and get support.",
    ],
  },
  "/co-founder": {
    title: "Peter Young, Co-founder | Vent With Strangers",
    description: "Peter Young is a co-founder of Vent With Strangers.",
    heading: "Co-founder",
    body: ["Peter Young is a co-founder of Vent With Strangers."],
  },
  "/login": {
    title: "Sign In | Vent With Strangers",
    description: "Sign in to post a vent, comment, or talk with someone on Vent With Strangers.",
    heading: "Sign In",
    body: [],
    noindex: true,
  },
  "/signup": {
    title: "Create an Account | Vent With Strangers",
    description:
      "Create an account to post vents, leave supportive comments, and talk with people on Vent With Strangers.",
    heading: "Create an Account",
    body: [],
    noindex: true,
  },
  "/forgot-password": {
    title: "Password Reset | Vent With Strangers",
    description: "Reset your Vent With Strangers password.",
    heading: "Password Reset",
    body: [],
    noindex: true,
  },
  ...landingSeo,
};

const privatePaths = new Set([
  "/account",
  "/admin",
  "/avatar",
  "/birthday-post",
  "/chat",
  "/my-feed",
  "/notifications",
  "/profile",
  "/reset-password",
  "/unban-request",
  "/rewards",
  "/search",
  "/settings",
  "/subscribe",
  "/subscription-successful",
  "/verified-email",
]);

const privateSeo = (title: string, description: string): PageSeo => ({
  title: title + " | Vent With Strangers",
  description,
  heading: title,
  body: [],
  noindex: true,
});

export const normalizePath = (pathname: string) => {
  if (!pathname) return "/";
  const withoutQuery = pathname.split("?")[0] || "/";
  if (withoutQuery.length > 1 && withoutQuery.endsWith("/"))
    return withoutQuery.slice(0, -1);
  return withoutQuery;
};

export const getPageSeo = (pathname: string): PageSeo | null => {
  const page = normalizePath(pathname);
  const known = pageSeoByPath[page];
  if (known) return known;

  if (page.startsWith("/tags/") && page.length > 6) {
    const tagID = decodeURIComponent(page.slice(6));
    return {
      title: tagID + " Vents | Vent With Strangers",
      description:
        "Read anonymous vents tagged " +
        tagID +
        " on Vent With Strangers and leave supportive comments.",
      heading: tagID + " vents",
      body: [
        "Anonymous vents tagged " +
          tagID +
          ". People here come to listen and offer support.",
      ],
      image: ventPreviewImage,
    };
  }

  if (page.startsWith("/vent-to-strangers"))
    return pageSeoByPath["/vent-to-strangers"];
  if (getLanding(page)) return pageSeoByPath[page];
  if (page.startsWith("/chat/"))
    return privateSeo("Chat", "Chat with someone on Vent With Strangers.");
  if (privatePaths.has(page)) {
    if (page === "/unban-request")
      return privateSeo(
        "Request an Unban",
        "Request an unban on Vent With Strangers."
      );
    if (page === "/account")
      return privateSeo("Account", "Manage your Vent With Strangers account.");
    if (page === "/admin")
      return privateSeo("Review", "Review reports on Vent With Strangers.");
    if (page === "/avatar")
      return privateSeo("Avatar", "Choose your Vent With Strangers avatar.");
    if (page === "/settings")
      return privateSeo(
        "Notification Settings",
        "Choose which Vent With Strangers notifications you get."
      );
    if (page === "/chat")
      return privateSeo("Chat", "Chat with someone on Vent With Strangers.");
    if (page === "/rewards")
      return privateSeo("Your Rewards", "See your Vent With Strangers rewards.");
    if (page === "/search")
      return privateSeo(
        "Search",
        "Search vents and people on Vent With Strangers."
      );
    if (page === "/profile")
      return privateSeo(
        "Profile",
        "See this person's profile on Vent With Strangers."
      );
    if (page === "/my-feed")
      return privateSeo("My Feed", "See vents from people you follow.");
    if (page === "/notifications")
      return privateSeo(
        "Notifications",
        "See your Vent With Strangers notifications."
      );
    if (page === "/subscribe")
      return privateSeo("Subscribe", "Subscribe to Vent With Strangers.");
    if (page === "/subscription-successful")
      return privateSeo(
        "Subscription Successful",
        "Your Vent With Strangers subscription is active."
      );
    if (page === "/verified-email")
      return privateSeo("Email Verified", "Your Vent With Strangers email is verified.");
    if (page === "/reset-password")
      return privateSeo("Reset Password", "Reset your Vent With Strangers password.");
    if (page === "/birthday-post")
      return privateSeo("Happy Birthday", "A birthday note from Vent With Strangers.");
    return privateSeo(
      "Vent With Strangers",
      "Vent to strangers online and get supportive comments."
    );
  }

  return null;
};

export const publicSitemapPaths = [
  "/",
  "/chat-with-strangers",
  "/omegle-alternative",
  "/make-friends",
  "/people-online",
  "/rules",
  "/site-info",
  "/vent-to-strangers",
  "/vent-chat",
  "/vent-anonymously",
  "/venting-websites",
  "/feel-good-quotes-month",
  "/quote-contest",
  "/privacy-policy",
  "/recent",
  "/tags",
];

export const canonicalUrl = (pathname: string) => {
  const page = normalizePath(pathname);
  if (page === "/") return siteOrigin + "/";
  return siteOrigin + page;
};

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
