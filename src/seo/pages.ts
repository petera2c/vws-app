export const siteOrigin = "https://www.ventwithstrangers.com";
export const siteName = "Vent With Strangers";
export const defaultImage =
  "https://res.cloudinary.com/dnc1t9z9o/image/upload/v1580431332/VENT.jpg";

export type PageSeo = {
  body: string[];
  canonicalPath?: string;
  contentHtml?: string;
  description: string;
  heading: string;
  jsonLd?: unknown[];
  noindex?: boolean;
  ogType?: string;
  title: string;
};

const pageSeoByPath: Record<string, PageSeo> = {
  "/": {
    title: "Vent to Strangers | Anonymous Vent Chat",
    description:
      "Vent to strangers anonymously, get support, and join an anonymous vent chat. Vent With Strangers is a community for people who need someone to listen.",
    heading: "Vent to Strangers",
    body: [
      "Vent With Strangers is an anonymous venting community. Post what you are going through, read other people's vents, and get supportive comments.",
      "If you feel lonely and want to talk, adults 18 and older can start an anonymous vent chat on video. This is not an adult site. Nudity and sexual behavior are banned.",
    ],
  },
  "/chat-with-strangers": {
    title: "Talk With Strangers on Video | 18+ Conversation Chat",
    description:
      "18+ video chat for lonely people who want to talk. Meet a stranger, have a conversation, and tap Next if you want someone new. Nudity and sexual behavior are banned.",
    heading: "Talk With Strangers on Video",
    body: [
      "This video chat is for adults 18 and older who want a real conversation. People come here because they feel lonely, bored, or just want to talk to someone new.",
      "Sign in, add your birthday, and press Start. You will be matched with another adult for a video conversation. You can type as well as talk. Press Next to meet someone else, or Stop to leave.",
      "This is not an adult site and not a place for sexual content. Nudity, masturbation, and sexual behavior are banned. Use Report if someone breaks the rules.",
    ],
  },
  "/omegle-alternative": {
    title: "Omegle Alternative for Conversation | Vent With Strangers",
    description:
      "Looking for sites like Omegle? Vent With Strangers is an 18+ video chat for conversation, plus anonymous venting. Not an adult site. Nudity is banned.",
    heading: "An Omegle Alternative for Conversation",
    body: [
      "People search for an Omegle alternative when they want to talk to someone new. Vent With Strangers is a venting community with 18+ video chat for lonely people who want a conversation.",
      "Unlike adult cam sites, the goal here is to talk. You can vent anonymously, read other people's stories, or start a video chat and have a conversation.",
      "Video chat requires an account, a verified email, and a birthday showing you are 18 or older. Nudity, sexual behavior, harassment, and asking for social media are banned.",
    ],
  },
  "/make-friends": {
    title: "Make Friends Online | Vent With Strangers",
    description:
      "Make friends online after filling out your profile. Vent With Strangers matches you with people who share your interests.",
    heading: "Make Friends Online",
    body: [
      "Making friends online can help when you feel lonely. Fill out your profile and Vent With Strangers can match you with people who share your interests.",
    ],
  },
  "/people-online": {
    title: "People Online | Vent With Strangers",
    description:
      "See people online right now on Vent With Strangers and start a conversation.",
    heading: "People Online",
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
    title: "Vent To Strangers | Vent With Strangers",
    description:
      "Post an anonymous vent. People on Vent With Strangers are here to listen and leave supportive comments.",
    heading: "Vent To Strangers",
    body: [
      "If you are feeling down, post an anonymous vent. There is a community of people who want to listen and help.",
    ],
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
      "Feel good quotes from contest winners on Vent With Strangers.",
    heading: "Feel Good Quotes",
    body: [
      "Quotes from contest winners on Vent With Strangers, collected to make your day a little better.",
    ],
  },
  "/quote-contest": {
    title: "Feel Good Quote Contest | Vent With Strangers",
    description:
      "Monthly contest for the best feel good quote on Vent With Strangers.",
    heading: "Feel Good Quote Contest",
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
  "/trending": {
    title: "Trending Vents | Vent With Strangers",
    description: "Daily trending vents on Vent With Strangers.",
    heading: "Trending Vents",
    body: ["Vents that people are reading and supporting today."],
  },
  "/trending/this-week": {
    title: "Trending This Week | Vent With Strangers",
    description: "Weekly trending vents on Vent With Strangers.",
    heading: "Trending This Week",
    body: ["Vents that people are reading and supporting this week."],
  },
  "/trending/this-month": {
    title: "Trending This Month | Vent With Strangers",
    description: "Monthly trending vents on Vent With Strangers.",
    heading: "Trending This Month",
    body: ["Vents that people are reading and supporting this month."],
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
    title: "Co-founder | Vent With Strangers",
    description: "Co-founder of Vent With Strangers.",
    heading: "Co-founder",
    body: ["Co-founder of Vent With Strangers."],
  },
};

const privatePaths = new Set([
  "/account",
  "/avatar",
  "/birthday-post",
  "/chat",
  "/my-feed",
  "/notifications",
  "/profile",
  "/reset-password",
  "/rewards",
  "/search",
  "/settings",
  "/subscribe",
  "/subscription-successful",
  "/verified-email",
]);

const privateSeo = (title: string): PageSeo => ({
  title,
  description: "Vent With Strangers account page.",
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
    };
  }

  if (page.startsWith("/vent-to-strangers")) return pageSeoByPath["/vent-to-strangers"];
  if (page.startsWith("/chat/")) return privateSeo("Chat");
  if (privatePaths.has(page)) {
    if (page === "/account") return privateSeo("Account");
    if (page === "/avatar") return privateSeo("Avatar");
    if (page === "/settings") return privateSeo("Notification Settings");
    if (page === "/chat") return privateSeo("Chat");
    if (page === "/rewards") return privateSeo("Your Rewards");
    if (page === "/search") return privateSeo("Search");
    if (page === "/profile") return privateSeo("Profile");
    if (page === "/my-feed") return privateSeo("My Feed");
    return privateSeo("Vent With Strangers");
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
  "/feel-good-quotes-month",
  "/quote-contest",
  "/privacy-policy",
  "/recent",
  "/trending",
  "/trending/this-week",
  "/trending/this-month",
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

export const crawlNavHtml = () =>
  '<nav aria-label="Site"><ul>' +
  [
    ["/", "Home"],
    ["/recent", "Recent vents"],
    ["/trending", "Trending vents"],
    ["/trending/this-week", "Trending this week"],
    ["/trending/this-month", "Trending this month"],
    ["/tags", "Vent tags"],
    ["/vent-to-strangers", "Vent to strangers"],
    ["/chat-with-strangers", "Talk with strangers on video"],
    ["/omegle-alternative", "Omegle alternative for conversation"],
    ["/rules", "Rules"],
    ["/site-info", "About"],
    ["/privacy-policy", "Privacy policy"],
  ]
    .map(
      ([href, label]) =>
        '<li><a href="' + href + '">' + escapeHtml(label) + "</a></li>"
    )
    .join("") +
  "</ul></nav>";
