export const crisisNote =
  "If you or someone you know is in danger, call your local emergency services. In the US and Canada, call or text 988.";

export type FaqItem = {
  answer: string;
  question: string;
};

export type LandingLink = {
  href: string;
  label: string;
};

export type LandingSection = {
  bullets?: string[];
  heading?: string;
  paragraphs: string[];
};

export type LandingContent = {
  ctas: LandingLink[];
  description: string;
  faqs: FaqItem[];
  heading: string;
  intro: string[];
  path: string;
  related: LandingLink[];
  sections: LandingSection[];
  title: string;
};

export const ventChatLanding: LandingContent = {
  path: "/vent-chat",
  title: "Vent Chat Online With Strangers | Vent With Strangers",
  description:
    "Join a vent chat online: post what you are carrying, read supportive comments, and, if you are 18 or older, talk on video. Vent With Strangers is not an adult site.",
  heading: "Vent Chat Online",
  intro: [
    "A vent chat is a place to say the thing you have been holding in, then hear back from people who came to listen. On Vent With Strangers, that starts with writing. You post a vent, other people read it, and they leave supportive comments.",
    "If you want a live conversation after that, adults 18 and older can start a video chat. The video room is for talking, not for adult content. Most people use the written vent chat first, because it is easier to be honest when you can take your time.",
  ],
  sections: [
    {
      heading: "How the written vent chat works",
      paragraphs: [
        "You do not need an account to read vents. Open the home feed, look through recent posts, and read what other people are going through. If a story sits with you, you can come back later and leave a kind comment.",
        "To post or comment, create an account and verify your email. Write a title if you want one, add the details you are comfortable sharing, and choose up to three tags. People can reply with support. Comments here are meant to be kind, even when someone disagrees with the situation.",
        "If you would rather not show your username, turn on Anonymous in the header before you post. Other people will see the vent without your name. You can still edit or delete your own post later.",
      ],
    },
    {
      heading: "When a live conversation helps",
      paragraphs: [
        "Sometimes writing is not enough, and you want to hear another person's voice. Adults 18 and older can use the video chat to talk with a stranger. You need an account, a verified email, and a birthday on your account that shows you are 18 or older. The browser will ask for camera and microphone access.",
        "Press Start to meet someone, talk or type, then press Next if you want a new conversation or Stop to leave. This is not an adult site. Nudity, sexual behavior, and asking for social media are banned. Use Report if someone breaks the rules.",
      ],
    },
    {
      heading: "Vent online chat with strangers, without the pressure",
      paragraphs: [
        "People look for a vent chat online with strangers because friends and family can feel too close to the problem. A stranger does not need the whole backstory of your life. They can just listen.",
        "You can lurk, read, and leave when you want. You can post once and wait for comments. You can come back another day. The point is to get it out, not to perform.",
      ],
    },
  ],
  faqs: [
    {
      question: "Is the vent chat only video?",
      answer:
        "No. The main vent chat is written: you post a vent and people leave supportive comments. Video chat is a separate 18+ option for adults who want to talk live.",
    },
    {
      question: "Can I join a vent chat online with strangers without posting?",
      answer:
        "Yes. You can read vents and comments without an account. Posting, commenting, and video chat require an account with a verified email. Video chat also requires you to be 18 or older.",
    },
    {
      question: "Is Vent With Strangers an adult chat site?",
      answer:
        "No. This is a venting community. Video chat is 18+ and for conversation. Nudity and sexual behavior are banned.",
    },
    {
      question: "What if I am in crisis?",
      answer:
        "Vent With Strangers is not an emergency service. If you or someone you know is in danger, call your local emergency services. In the US and Canada, call or text 988.",
    },
  ],
  ctas: [
    { href: "/vent-to-strangers", label: "Post a vent" },
    { href: "/", label: "Read vents" },
    { href: "/chat-with-strangers", label: "Talk on video if you are 18+" },
  ],
  related: [
    { href: "/", label: "Vent to strangers" },
    { href: "/vent-anonymously", label: "Vent anonymously" },
    { href: "/venting-websites", label: "Venting websites guide" },
    { href: "/rules", label: "Rules" },
  ],
};

export const ventAnonymouslyLanding: LandingContent = {
  path: "/vent-anonymously",
  title: "Vent Anonymously | Anonymous Venting Website",
  description:
    "Vent anonymously on Vent With Strangers. Learn what other people can see, how the Anonymous switch works, and how to edit or delete a post.",
  heading: "Vent Anonymously",
  intro: [
    "Sometimes you need to say something true without putting your name on it. Vent With Strangers is an anonymous venting website where you can post what is going on, read other people's vents, and get supportive comments.",
    "Anonymity here is a setting you control, not a promise that nothing is stored. This page explains what is public, how the Anonymous switch works, and how to delete a post if you change your mind.",
  ],
  sections: [
    {
      heading: "What other people can see",
      paragraphs: [
        "Vents are public. Anyone can open the site and read them, including people who are not signed in. Search engines can also find public vent pages. If you would not want a stranger to read a detail, leave that detail out.",
        "When Anonymous is off, your vent or comment can show your username, avatar, and a link to your public profile. When Anonymous is on, other people see the post as Anonymous. Your username is hidden from them, and the post does not appear on your public profile for other people to browse.",
      ],
      bullets: [
        "The words you write in a vent or comment are public.",
        "Tags you add are public, so people can find the post by topic.",
        "Your email address is not shown on vents.",
        "Anonymous hides your username from other members. It does not make the post private.",
      ],
    },
    {
      heading: "How anonymity works on this site",
      paragraphs: [
        "You need an account to post. That account is how the site knows a vent is yours, so you can edit it, delete it, and see it as your own. After you sign in, use the Anonymous switch in the header. The setting applies to new vents, comments, quotes, and profile questions.",
        "Turning Anonymous on does not rewrite older posts. If you posted with your username showing, that older post still shows your username unless you delete it. Video chat is different: it uses your camera and microphone, so it is not an anonymous text space.",
      ],
    },
    {
      heading: "How to edit or delete a vent",
      paragraphs: [
        "Open your vent, use the menu on the post, and choose Edit or Delete. You can only edit or delete posts that belong to your account. After you delete a vent, it is removed from the site.",
        "If you want your vents, comments, and account gone together, go to Account and choose Delete Account and All Data. That removes your vents and comments along with the account. Deleting a single vent is enough if you only want that one post taken down.",
      ],
    },
    {
      heading: "A website to vent anonymously, with a few honest limits",
      paragraphs: [
        "Anonymous posting can make it easier to be honest. It does not make a public website a diary. Other people can still read, quote, or remember what you wrote. Keep names, addresses, workplaces, and other identifying details out of the post if you want to stay hard to recognize.",
        "The community rules still apply when you are anonymous. Supportive comments only. No harassment, and no asking people for social media or contact details.",
      ],
    },
  ],
  faqs: [
    {
      question: "Can I vent anonymously without an account?",
      answer:
        "You can read vents without an account. To post or comment, you need an account with a verified email. After you sign in, turn on Anonymous if you do not want your username shown.",
    },
    {
      question: "Does Anonymous hide my vent from search engines?",
      answer:
        "No. Anonymous hides your username from other people. The vent itself is still public, and public vent pages can be indexed.",
    },
    {
      question: "Can I delete a vent after I post it?",
      answer:
        "Yes. Open the vent, use the post menu, and choose Delete. You can also edit a vent you posted. Deleting your account removes your vents and comments as well.",
    },
    {
      question: "What if I am in danger?",
      answer:
        "This site cannot send help to your location. If you or someone you know is in danger, call your local emergency services. In the US and Canada, call or text 988.",
    },
  ],
  ctas: [
    { href: "/vent-to-strangers", label: "Post a vent" },
    { href: "/", label: "Read vents" },
    { href: "/signup", label: "Create an account" },
  ],
  related: [
    { href: "/", label: "Vent to strangers" },
    { href: "/vent-chat", label: "Vent chat online" },
    { href: "/venting-websites", label: "Venting websites guide" },
    { href: "/privacy-policy", label: "Privacy policy" },
  ],
};

export const ventingWebsitesLanding: LandingContent = {
  path: "/venting-websites",
  title: "Venting Websites and Ways to Vent Online | Guide",
  description:
    "A practical guide to venting websites and ways to vent online, including Vent With Strangers, Reddit, 7 Cups, TalkLife, and journaling, and when each one fits.",
  heading: "Venting Websites: Ways to Vent Online",
  intro: [
    "If you searched for a vent site, you probably want one of two things: a place to write it down, or a person who will listen. Those are different needs, and no single website is the right fit for every night.",
    "This guide walks through common ways to vent online, including Vent With Strangers, Reddit communities, listening services, peer support apps, and private journaling. The notes below are meant to help you choose, not to rank anyone as the winner.",
  ],
  sections: [
    {
      heading: "Vent With Strangers",
      paragraphs: [
        "Vent With Strangers is a public venting community. You can read vents without an account. To post or comment, you create an account and verify your email. You can turn on Anonymous so other people do not see your username. Comments are supposed to be supportive.",
        "This fits when you want strangers to read what you wrote and maybe reply. It is less useful if you need a private diary, a therapist, or a live conversation with a friend who already knows you. Adults 18 and older can also use the video chat for conversation. That video chat is not an adult site.",
      ],
    },
    {
      heading: "Reddit: r/Vent and r/offmychest",
      paragraphs: [
        "Reddit has large communities built around venting. r/Vent is a place people use to let frustration out. r/offmychest is often used when someone wants to say something they have been carrying. Posts are public, and replies come from whoever is reading.",
        "Reddit fits when you want a big audience and you are comfortable with a username, even a throwaway. Community rules and moderation vary by subreddit, and replies are not always gentle. Read the rules of the community before you post, and leave out details that could identify you.",
      ],
    },
    {
      heading: "7 Cups",
      paragraphs: [
        "7 Cups is built more around listening than around a public vent feed. People can talk with trained listeners, and the service also has community spaces. Some features are free and some are paid, so check what is available before you start.",
        "This fits when you want a back-and-forth conversation with someone whose role is to listen. It is a different experience from posting a vent and waiting for comments on a public page.",
      ],
    },
    {
      heading: "TalkLife",
      paragraphs: [
        "TalkLife is a peer support community where people share what they are going through and respond to each other. It feels closer to a social app than to a one-off vent board, with profiles and ongoing interaction.",
        "This fits when you want peer support over time and you are willing to have a presence in that community. If you want a single anonymous post with no profile attached, a different kind of vent site may feel easier.",
      ],
    },
    {
      heading: "Journaling, notes, and talking to someone you know",
      paragraphs: [
        "A private journal, notes app, or voice memo is still one of the most reliable ways to vent online or offline. Nobody else reads it unless you choose to share it. That makes it a good first step when the thought is too raw for a public page.",
        "If you do have a person you trust, telling them can help more than any website. Online spaces are useful when that person is unavailable, or when you need to say something without watching their face change.",
      ],
    },
    {
      heading: "How to choose a vent website",
      paragraphs: [
        "Pick based on what you need tonight, not on which site has the loudest homepage.",
      ],
      bullets: [
        "If you want strangers to read and reply, use a public venting community.",
        "If you want someone to listen live, look for a listening service or a conversation chat you are old enough to use.",
        "If you want privacy, write it down and keep it to yourself.",
        "If you are in danger, skip the websites and contact emergency services or a crisis line.",
      ],
    },
  ],
  faqs: [
    {
      question: "What is a vent website?",
      answer:
        "A vent website is a place to get something off your chest, usually by writing it down. Some sites publish the post so other people can reply. Others focus on private journaling or live listening.",
    },
    {
      question: "Where can I vent online for free?",
      answer:
        "You can read and, with an account, post on Vent With Strangers. Reddit communities such as r/Vent and r/offmychest are also free to use. Some listening services offer free options and paid extras.",
    },
    {
      question: "Is it better to vent publicly or privately?",
      answer:
        "Public venting can bring replies and the feeling of being heard. Private journaling is better when you do not want anyone else to read the details. Many people do both.",
    },
    {
      question: "What should I do if I need urgent help?",
      answer:
        "A vent site is not a substitute for emergency care. If you or someone you know is in danger, call your local emergency services. In the US and Canada, call or text 988.",
    },
  ],
  ctas: [
    { href: "/vent-to-strangers", label: "Post a vent" },
    { href: "/", label: "Read vents" },
    { href: "/vent-anonymously", label: "How anonymous venting works" },
  ],
  related: [
    { href: "/", label: "Vent to strangers" },
    { href: "/vent-chat", label: "Vent chat online" },
    { href: "/rules", label: "Rules" },
    { href: "/site-info", label: "About" },
  ],
};

export const omegleAlternativeLanding: LandingContent = {
  path: "/omegle-alternative",
  title: "Omegle Alternative for Conversation | Vent With Strangers",
  description:
    "Looking for sites like Omegle? Vent With Strangers is an 18+ video chat for conversation, plus anonymous venting. Not an adult site. Nudity is banned.",
  heading: "An Omegle Alternative for Conversation",
  intro: [
    "People look for sites like Omegle when they want to talk to someone new. Vent With Strangers is a venting community with 18+ video chat for lonely people who want a conversation.",
    "The goal of video chat here is to talk. You can share how you feel, listen to someone else, or just have a normal conversation with a stranger. This is not an adult site. Nudity, masturbation, and sexual behavior are banned.",
  ],
  sections: [
    {
      heading: "How video chat works",
      paragraphs: [
        "Create an account, verify your email, and add your birthday. Video chat is only for people 18 and older. Press Start to meet another adult, talk or type, then press Next if you want a new conversation.",
      ],
    },
    {
      heading: "Venting is still the heart of the site",
      paragraphs: [
        "You can also post an anonymous vent and get supportive comments. Many people use both: they vent when they need to be heard, and they video chat when they want to talk live.",
      ],
    },
  ],
  faqs: [
    {
      question: "Is Vent With Strangers an Omegle alternative?",
      answer:
        "Yes, for conversation. Adults 18 and older can video chat with a stranger. The site is also a venting community, and it is not an adult site.",
    },
    {
      question: "Do I need an account to video chat?",
      answer:
        "Yes. Video chat requires an account, a verified email, and a birthday showing you are 18 or older.",
    },
    {
      question: "Is this an adult chat site?",
      answer:
        "No. Video chat is 18+ and for conversation. Nudity, masturbation, and sexual behavior are banned.",
    },
    {
      question: "What should I do if I need urgent help?",
      answer:
        "A vent site is not a substitute for emergency care. If you or someone you know is in danger, call your local emergency services. In the US and Canada, call or text 988.",
    },
  ],
  ctas: [
    { href: "/chat-with-strangers", label: "Talk with strangers on video" },
    { href: "/vent-to-strangers", label: "Post a vent" },
  ],
  related: [
    { href: "/chat-with-strangers", label: "Talk with strangers on video" },
    { href: "/vent-to-strangers", label: "Post a vent" },
    { href: "/vent-chat", label: "Vent chat online" },
    { href: "/rules", label: "Read the rules" },
  ],
};

export const landingPages: LandingContent[] = [
  ventChatLanding,
  ventAnonymouslyLanding,
  ventingWebsitesLanding,
  omegleAlternativeLanding,
];

export const landingByPath: Record<string, LandingContent> = Object.fromEntries(
  landingPages.map((landing) => [landing.path, landing])
);

export const getLanding = (pathname: string) => landingByPath[pathname] || null;

export const postVentFaqs: FaqItem[] = [
  {
    question: "How do I post a vent?",
    answer:
      "Sign in with a verified email, write what you want to say, add a title if you like, and choose up to three tags. Then submit. People can read it and leave supportive comments.",
  },
  {
    question: "Can I edit or delete my vent later?",
    answer:
      "Yes. Open the vent, use the post menu, and choose Edit or Delete. You can only change posts that belong to your account.",
  },
  {
    question: "Why do I have to wait between vents?",
    answer:
      "To keep the feed from filling with spam, people can post once every few hours. Karma Points can shorten that wait.",
  },
];
