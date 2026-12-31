import { getLanding, postVentFaqs } from "./landings";
import {
  canonicalUrl,
  crawlNavHtml,
  defaultImage,
  escapeHtml,
  normalizePath,
  siteName,
  siteOrigin,
  type PageSeo,
} from "./pages";
import {
  faqHtml,
  faqJsonLd,
  homepageIntroHtml,
  postVentIntroHtml,
  renderLandingHtml,
} from "./renderLanding";

const defaultMainHtml = (seo: PageSeo, pathname: string) => {
  const page = normalizePath(seo.canonicalPath || pathname);
  const landing = getLanding(page);
  if (landing) return renderLandingHtml(landing);
  if (page === "/") return homepageIntroHtml(seo.heading, seo.body);
  if (page === "/vent-to-strangers")
    return postVentIntroHtml(seo.heading, seo.body, seo.faqs || postVentFaqs);
  const paragraphs = seo.body
    .map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>")
    .join("");
  const faqs = seo.faqs && seo.faqs.length > 0 ? faqHtml(seo.faqs) : "";
  return "<h1>" + escapeHtml(seo.heading) + "</h1>" + paragraphs + faqs;
};

const seoArticle = (seo: PageSeo, pathname: string) => {
  const main = seo.contentHtml || defaultMainHtml(seo, pathname);
  return (
    '<div id="seo-content"><article>' +
    main +
    "</article>" +
    crawlNavHtml() +
    '<p><a href="' +
    escapeHtml(canonicalUrl(seo.canonicalPath || pathname)) +
    '">' +
    escapeHtml(siteName) +
    "</a></p></div>"
  );
};

const defaultJsonLd = (seo: PageSeo, pathname: string) => {
  const url = canonicalUrl(seo.canonicalPath || pathname);
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteName,
      url: siteOrigin + "/",
      description: seo.description,
      publisher: {
        "@type": "Organization",
        name: siteName,
        url: siteOrigin + "/",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: seo.title,
      description: seo.description,
      url,
      isPartOf: { "@type": "WebSite", name: siteName, url: siteOrigin + "/" },
    },
  ];
};

const jsonLdScripts = (seo: PageSeo, pathname: string) => {
  const blocks = [
    ...(seo.jsonLd && seo.jsonLd.length > 0
      ? seo.jsonLd
      : defaultJsonLd(seo, pathname)),
  ];
  if (seo.faqs && seo.faqs.length > 0) blocks.push(faqJsonLd(seo.faqs));
  return blocks
    .map(
      (block) =>
        '<script type="application/ld+json">' + JSON.stringify(block) + "</script>"
    )
    .join("");
};

const stripSeoTags = (html: string) => {
  let next = html.replace(/<title[^>]*>[\s\S]*?<\/title>/gi, "");
  next = next.replace(
    /<meta\b[^>]*(?:name|property)=["'](?:description|robots|title|keywords|twitter:[^"']+|og:[^"']+|image)["'][^>]*>/gi,
    ""
  );
  next = next.replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, "");
  next = next.replace(
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
    ""
  );
  next = next.replace(
    /<style>\s*#seo-fallback[\s\S]*?<\/style>/gi,
    ""
  );
  return next;
};

export const renderIndexHtml = (
  html: string,
  seo: PageSeo,
  pathname: string
) => {
  const canonical = canonicalUrl(seo.canonicalPath || pathname);
  const robots = seo.noindex ? "noindex,follow" : "index,follow";
  const ogType = seo.ogType || "website";
  let next = stripSeoTags(html);

  const extraHead =
    "<title>" +
    escapeHtml(seo.title) +
    "</title>" +
    '<meta name="description" content="' +
    escapeHtml(seo.description) +
    '" />' +
    '<link rel="canonical" href="' +
    escapeHtml(canonical) +
    '" />' +
    '<meta name="robots" content="' +
    robots +
    '" />' +
    '<meta property="og:title" content="' +
    escapeHtml(seo.title) +
    '" />' +
    '<meta property="og:description" content="' +
    escapeHtml(seo.description) +
    '" />' +
    '<meta property="og:url" content="' +
    escapeHtml(canonical) +
    '" />' +
    '<meta property="og:type" content="' +
    escapeHtml(ogType) +
    '" />' +
    '<meta property="og:site_name" content="' +
    escapeHtml(siteName) +
    '" />' +
    '<meta property="og:image" content="' +
    escapeHtml(defaultImage) +
    '" />' +
    '<meta name="twitter:card" content="summary_large_image" />' +
    '<meta name="twitter:title" content="' +
    escapeHtml(seo.title) +
    '" />' +
    '<meta name="twitter:description" content="' +
    escapeHtml(seo.description) +
    '" />' +
    jsonLdScripts(seo, pathname);

  next = next.replace("</head>", extraHead + "</head>");
  next = next.replace(
    /<div id="root"><\/div>/,
    '<div id="root">' + seoArticle(seo, pathname) + "</div>"
  );
  if (!next.includes('id="seo-content"')) {
    next = next.replace(
      /<div id="root">[\s\S]*?<\/div>/,
      '<div id="root">' + seoArticle(seo, pathname) + "</div>"
    );
  }
  return next;
};

export const notFoundSeo: PageSeo = {
  title: "Page Not Found | Vent With Strangers",
  description: "This page was not found on Vent With Strangers.",
  heading: "Page Not Found",
  body: ["The page you requested does not exist."],
  noindex: true,
};
