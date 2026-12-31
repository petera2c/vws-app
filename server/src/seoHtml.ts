import { getRawDoc, queryDocs } from "./docs";
import { getDb } from "./mongo";
import {
  canonicalUrl,
  escapeHtml,
  getPageSeo,
  publicSitemapPaths,
  siteName,
  siteOrigin,
  type PageSeo,
} from "../../src/seo/pages";
import { notFoundSeo, renderIndexHtml } from "../../src/seo/html";
import { isIndexableVent, isTestVent } from "../../src/seo/quality";
import { homepageIntroHtml } from "../../src/seo/renderLanding";
import { parseVentPath, ventPath } from "../../src/seo/slug";

export { renderIndexHtml };

const FEED_LIMIT = 20;
const COMMENT_LIMIT = 50;
const TAG_VENT_LIMIT = 20;
const SITEMAP_VENT_PAGE_SIZE = 5000;

export type SeoResponse =
  | { kind: "html"; seo: PageSeo; status: number; pathname: string }
  | { kind: "redirect"; location: string; status: 301 };

type VentDoc = {
  comment_counter?: unknown;
  description?: unknown;
  id?: string;
  is_anonymous?: unknown;
  like_counter?: unknown;
  new_tags?: unknown;
  server_timestamp?: unknown;
  title?: unknown;
  userID?: unknown;
};

type CommentDoc = {
  id?: string;
  is_anonymous?: unknown;
  like_counter?: unknown;
  server_timestamp?: unknown;
  text?: unknown;
  userID?: unknown;
};

const asString = (value: unknown) => (typeof value === "string" ? value : "");
const asNumber = (value: unknown) => (typeof value === "number" ? value : 0);
const asTags = (value: unknown) =>
  Array.isArray(value)
    ? value.filter((tag): tag is string => typeof tag === "string")
    : [];

const isoDate = (value: unknown) => {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return new Date(value).toISOString();
};

const excerpt = (value: string, max = 280) => {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
};

const displayTag = (tag: string) =>
  tag
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const authorName = async (userID: unknown, anonymous: unknown) => {
  if (anonymous || typeof userID !== "string" || !userID) return "Anonymous";
  const profile = await getRawDoc("users_display_name", userID);
  const name = profile && typeof profile.displayName === "string" ? profile.displayName : "";
  return name || "Community member";
};

const ventHref = (vent: VentDoc) => ventPath(String(vent.id || ""), asString(vent.title));

const ventItemsHtml = (vents: VentDoc[]) => {
  const items = vents
    .filter((vent) => vent.id && !isTestVent(asString(vent.title), asString(vent.description)))
    .map((vent) => {
      const title = asString(vent.title) || "Vent";
      const description = asString(vent.description);
      const tags = asTags(vent.new_tags);
      const tagLinks = tags
        .map(
          (tag) =>
            '<a href="/tags/' +
            encodeURIComponent(tag) +
            '">' +
            escapeHtml(displayTag(tag)) +
            "</a>"
        )
        .join(", ");
      return (
        "<li><article><h2><a href=\"" +
        escapeHtml(ventHref(vent)) +
        '">' +
        escapeHtml(title) +
        "</a></h2>" +
        (description ? "<p>" + escapeHtml(excerpt(description)) + "</p>" : "") +
        (tagLinks ? "<p>Tags: " + tagLinks + "</p>" : "") +
        "</article></li>"
      );
    })
    .join("");
  return items ? "<ol>" + items + "</ol>" : "<p>No vents found.</p>";
};

const ventListHtml = (vents: VentDoc[], heading: string, intro: string) => {
  return (
    "<h1>" +
    escapeHtml(heading) +
    "</h1><p>" +
    escapeHtml(intro) +
    "</p>" +
    ventItemsHtml(vents)
  );
};

const collectionJsonLd = (
  seo: PageSeo,
  pathname: string,
  vents: VentDoc[]
): Record<string, unknown>[] => [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.title,
    description: seo.description,
    url: canonicalUrl(pathname),
    isPartOf: { "@type": "WebSite", name: siteName, url: siteOrigin + "/" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: vents
        .filter(
          (vent) =>
            vent.id &&
            isIndexableVent(
              asString(vent.title),
              asString(vent.description),
              vent.new_tags
            )
        )
        .map((vent, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: canonicalUrl(ventHref(vent)),
          name: asString(vent.title) || "Vent",
        })),
    },
  },
];

const loadRecentVents = async (limit: number) =>
  (await queryDocs({
    collection: "vents",
    orderBy: [{ field: "server_timestamp", direction: "desc" }],
    limit,
  })) as VentDoc[];

const trendingWindowMs = (pathname: string) => {
  if (pathname === "/trending/this-week") return 7 * 24 * 60 * 60 * 1000;
  if (pathname === "/trending/this-month") return 30 * 24 * 60 * 60 * 1000;
  return 24 * 60 * 60 * 1000;
};

const loadTrendingVents = async (pathname: string) => {
  const vents = (await queryDocs({
    collection: "vents",
    filters: [
      {
        field: "server_timestamp",
        op: ">=",
        value: Date.now() - trendingWindowMs(pathname),
      },
    ],
    orderBy: [{ field: "server_timestamp", direction: "desc" }],
    limit: 30,
  })) as VentDoc[];
  return vents
    .sort((a, b) => {
      const score =
        asNumber(b.like_counter) +
        asNumber(b.comment_counter) -
        (asNumber(a.like_counter) + asNumber(a.comment_counter));
      if (score !== 0) return score;
      return asNumber(b.server_timestamp) - asNumber(a.server_timestamp);
    })
    .slice(0, 10);
};

const loadTagVents = async (tagID: string) =>
  (await queryDocs({
    collection: "vents",
    filters: [{ field: "new_tags", op: "array-contains", value: tagID }],
    orderBy: [{ field: "server_timestamp", direction: "desc" }],
    limit: TAG_VENT_LIMIT,
  })) as VentDoc[];

const tagExists = async (tagID: string) => {
  const tag = await getRawDoc("vent_tags", tagID);
  if (tag) return tag;
  const vents = await queryDocs({
    collection: "vents",
    filters: [{ field: "new_tags", op: "array-contains", value: tagID }],
    limit: 1,
  });
  return vents[0] || null;
};

const loadComments = async (ventID: string) =>
  (await queryDocs({
    collection: "comments",
    filters: [{ field: "ventID", op: "==", value: ventID }],
    orderBy: [{ field: "server_timestamp", direction: "asc" }],
    limit: COMMENT_LIMIT,
  })) as CommentDoc[];

const feedSeo = async (pathname: string, base: PageSeo): Promise<PageSeo> => {
  const vents =
    pathname === "/" || pathname === "/recent"
      ? await loadRecentVents(FEED_LIMIT)
      : await loadTrendingVents(pathname);
  const jsonLd = collectionJsonLd(base, pathname, vents);
  if (pathname === "/") {
    jsonLd.unshift({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteName,
      url: siteOrigin + "/",
      description: base.description,
      publisher: {
        "@type": "Organization",
        name: siteName,
        url: siteOrigin + "/",
      },
    });
  }
  const listHtml = ventItemsHtml(vents);
  const contentHtml =
    pathname === "/"
      ? homepageIntroHtml(base.heading, base.body) +
        "<h2>Recent vents</h2>" +
        listHtml
      : ventListHtml(vents, base.heading, base.body[0] || base.description);
  return {
    ...base,
    contentHtml,
    jsonLd,
  };
};

const tagsIndexSeo = async (base: PageSeo): Promise<PageSeo> => {
  const tags = await queryDocs({
    collection: "vent_tags",
    orderBy: [{ field: "display", direction: "asc" }],
    limit: 500,
  });
  const items = tags
    .filter((tag) => tag.id)
    .map((tag) => {
      const id = String(tag.id);
      const label =
        typeof tag.display === "string" && tag.display ? tag.display : displayTag(id);
      return (
        '<li><a href="/tags/' +
        encodeURIComponent(id) +
        '">' +
        escapeHtml(label) +
        "</a></li>"
      );
    })
    .join("");
  return {
    ...base,
    contentHtml:
      "<h1>" +
      escapeHtml(base.heading) +
      "</h1><p>" +
      escapeHtml(base.body[0] || base.description) +
      "</p>" +
      (items ? "<ul>" + items + "</ul>" : "<p>No tags found.</p>"),
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: base.title,
        description: base.description,
        url: canonicalUrl("/tags"),
      },
    ],
  };
};

const tagPageSeo = async (pathname: string): Promise<SeoResponse> => {
  const tagID = decodeURIComponent(pathname.slice(6));
  if (!tagID) return { kind: "html", seo: notFoundSeo, status: 404, pathname };
  const tag = await tagExists(tagID);
  if (!tag) return { kind: "html", seo: notFoundSeo, status: 404, pathname };
  const tagRecord = tag as { display?: unknown };
  const vents = await loadTagVents(tagID);
  const label =
    typeof tagRecord.display === "string" && tagRecord.display
      ? tagRecord.display
      : displayTag(tagID);
  const seo: PageSeo = {
    title: "Vents About " + label + " | Vent With Strangers",
    description:
      "Read anonymous vents tagged " +
      label +
      " on Vent With Strangers and leave supportive comments.",
    heading: "Recent Vents About " + label,
    body: [
      "Anonymous vents tagged " +
        label +
        ". People here come to listen and offer support.",
    ],
    canonicalPath: "/tags/" + tagID,
    contentHtml: ventListHtml(
      vents,
      "Recent Vents About " + label,
      "Anonymous vents tagged " + label + ". People here come to listen and offer support."
    ),
  };
  seo.jsonLd = collectionJsonLd(seo, "/tags/" + tagID, vents);
  return { kind: "html", seo, status: 200, pathname: "/tags/" + tagID };
};

const ventPageSeo = async (pathname: string): Promise<SeoResponse> => {
  const parsed = parseVentPath(pathname);
  if (!parsed?.id)
    return { kind: "html", seo: notFoundSeo, status: 404, pathname };
  const rawVent = await getRawDoc("vents", parsed.id);
  if (!rawVent) return { kind: "html", seo: notFoundSeo, status: 404, pathname };
  const vent = { id: String(rawVent._id), ...rawVent } as VentDoc;

  const title = asString(vent.title) || "Vent";
  const description = asString(vent.description);
  const canonicalPath = ventPath(parsed.id, title);
  if (pathname !== canonicalPath) {
    return { kind: "redirect", location: canonicalPath, status: 301 };
  }

  const tags = asTags(vent.new_tags);
  const comments = await loadComments(parsed.id);
  const author = await authorName(vent.userID, vent.is_anonymous);
  const published = isoDate(vent.server_timestamp);
  const indexable = isIndexableVent(title, description, tags);
  const commentHtml = [];
  const commentLd = [];
  for (const comment of comments) {
    const text = asString(comment.text);
    if (!text) continue;
    const commentAuthor = await authorName(comment.userID, comment.is_anonymous);
    commentHtml.push(
      "<li><article><p>" +
        escapeHtml(text) +
        "</p><p>Comment by " +
        escapeHtml(commentAuthor) +
        "</p></article></li>"
    );
    commentLd.push({
      "@type": "Comment",
      text,
      datePublished: isoDate(comment.server_timestamp),
      author: { "@type": "Person", name: commentAuthor },
    });
  }

  const tagLinks = tags
    .map(
      (tag) =>
        '<a href="/tags/' +
        encodeURIComponent(tag) +
        '">' +
        escapeHtml(displayTag(tag)) +
        "</a>"
    )
    .join(", ");

  const seo: PageSeo = {
    title: title + " | Vent With Strangers",
    description: description
      ? excerpt(description, 155)
      : "Read this anonymous vent on Vent With Strangers.",
    heading: title,
    body: description ? [description] : [],
    canonicalPath,
    noindex: !indexable,
    ogType: "article",
    contentHtml:
      "<article><h1>" +
      escapeHtml(title) +
      "</h1><p>Posted by " +
      escapeHtml(author) +
      (published ? " on " + escapeHtml(published) : "") +
      "</p>" +
      (description
        ? description
            .split(/\n+/)
            .map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>")
            .join("")
        : "") +
      (tagLinks ? "<p>Tags: " + tagLinks + "</p>" : "") +
      "<h2>Comments</h2>" +
      (commentHtml.length > 0
        ? "<ol>" + commentHtml.join("") + "</ol>"
        : "<p>No comments yet.</p>") +
      '<p><a href="/recent">More recent vents</a> · <a href="/tags">Browse tags</a></p></article>',
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "DiscussionForumPosting",
        headline: title,
        articleBody: description,
        datePublished: published,
        url: canonicalUrl(canonicalPath),
        author: { "@type": "Person", name: author },
        commentCount: comments.length,
        comment: commentLd,
        interactionStatistic: [
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/LikeAction",
            userInteractionCount: asNumber(vent.like_counter),
          },
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/CommentAction",
            userInteractionCount: asNumber(vent.comment_counter) || comments.length,
          },
        ],
        isPartOf: { "@type": "WebSite", name: siteName, url: siteOrigin + "/" },
      },
    ],
  };
  return { kind: "html", seo, status: 200, pathname: canonicalPath };
};

export const readRequestSeo = async (pathname: string): Promise<SeoResponse> => {
  if (pathname.startsWith("/vent/")) return ventPageSeo(pathname);
  if (pathname.startsWith("/tags/") && pathname.length > 6)
    return tagPageSeo(pathname);

  const seo = getPageSeo(pathname);
  if (!seo) return { kind: "html", seo: notFoundSeo, status: 404, pathname };

  if (pathname === "/" || pathname === "/recent" || pathname.startsWith("/trending")) {
    return { kind: "html", seo: await feedSeo(pathname, seo), status: 200, pathname };
  }
  if (pathname === "/tags") {
    return { kind: "html", seo: await tagsIndexSeo(seo), status: 200, pathname };
  }

  const landingLd =
    pathname === "/"
      ? undefined
      : [
          {
            "@context": "https://schema.org",
            "@type": pathname === "/site-info" ? "AboutPage" : "WebPage",
            name: seo.title,
            description: seo.description,
            url: canonicalUrl(pathname),
            isPartOf: { "@type": "WebSite", name: siteName, url: siteOrigin + "/" },
          },
        ];

  return {
    kind: "html",
    seo: landingLd ? { ...seo, jsonLd: landingLd } : seo,
    status: 200,
    pathname,
  };
};

const xmlEscape = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const sitemapUrl = (path: string, lastmod?: string) => {
  const loc = path === "/" ? siteOrigin + "/" : siteOrigin + path;
  const lastmodTag = lastmod ? "<lastmod>" + xmlEscape(lastmod) + "</lastmod>" : "";
  return "<url><loc>" + xmlEscape(loc) + "</loc>" + lastmodTag + "</url>";
};

const urlset = (urls: string[]) =>
  '<?xml version="1.0" encoding="UTF-8"?>' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  urls.join("") +
  "</urlset>";

const sitemapIndex = (locs: string[]) =>
  '<?xml version="1.0" encoding="UTF-8"?>' +
  '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  locs
    .map((loc) => "<sitemap><loc>" + xmlEscape(loc) + "</loc></sitemap>")
    .join("") +
  "</sitemapindex>";

const loadIndexableVents = async () => {
  const vents: VentDoc[] = [];
  const cursor = getDb()
    .collection("vents")
    .find({})
    .project({
      title: 1,
      description: 1,
      new_tags: 1,
      server_timestamp: 1,
    })
    .sort({ server_timestamp: -1, _id: -1 });
  for await (const doc of cursor) {
    const vent = { id: String(doc._id), ...doc } as VentDoc;
    if (
      vent.id &&
      isIndexableVent(asString(vent.title), asString(vent.description), vent.new_tags)
    )
      vents.push(vent);
  }
  return vents;
};

export const renderSitemapIndexXml = async () => {
  const vents = await loadIndexableVents();
  const pages = Math.max(1, Math.ceil(vents.length / SITEMAP_VENT_PAGE_SIZE));
  const locs = [
    siteOrigin + "/sitemaps/static.xml",
    siteOrigin + "/sitemaps/tags.xml",
  ];
  for (let page = 1; page <= pages; page++)
    locs.push(siteOrigin + "/sitemaps/vents-" + page + ".xml");
  return sitemapIndex(locs);
};

export const renderStaticSitemapXml = async () =>
  urlset(publicSitemapPaths.map((path) => sitemapUrl(path)));

export const renderTagsSitemapXml = async () => {
  const tags = await getDb().collection("vent_tags").find({}).toArray();
  const urls = tags
    .map((tag) => String(tag._id))
    .filter(Boolean)
    .sort()
    .map((id) => sitemapUrl("/tags/" + encodeURIComponent(id)));
  return urlset(urls);
};

export const renderVentsSitemapXml = async (page: number) => {
  if (!Number.isInteger(page) || page < 1) throw new Error("Invalid sitemap page");
  const vents = await loadIndexableVents();
  const start = (page - 1) * SITEMAP_VENT_PAGE_SIZE;
  const slice = vents.slice(start, start + SITEMAP_VENT_PAGE_SIZE);
  if (page > 1 && slice.length === 0) throw new Error("Sitemap page not found");
  return urlset(
    slice.map((vent) =>
      sitemapUrl(ventHref(vent), isoDate(vent.server_timestamp))
    )
  );
};

export const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /api/",
  "Sitemap: " + siteOrigin + "/sitemap.xml",
  "",
].join("\n");
