import {
  canonicalUrl,
  defaultImage,
  escapeHtml,
  siteName,
  siteOrigin,
  type PageSeo,
} from "./pages";
import { faqJsonLd } from "./renderLanding";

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
  const image = seo.image || defaultImage;
  const ogUrl = seo.ogUrl || canonical;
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
    escapeHtml(ogUrl) +
    '" />' +
    '<meta property="og:type" content="' +
    escapeHtml(ogType) +
    '" />' +
    '<meta property="og:site_name" content="' +
    escapeHtml(siteName) +
    '" />' +
    '<meta property="og:image" content="' +
    escapeHtml(image) +
    '" />' +
    '<meta name="twitter:card" content="summary_large_image" />' +
    '<meta name="twitter:title" content="' +
    escapeHtml(seo.title) +
    '" />' +
    '<meta name="twitter:description" content="' +
    escapeHtml(seo.description) +
    '" />' +
    '<meta name="twitter:image" content="' +
    escapeHtml(image) +
    '" />' +
    jsonLdScripts(seo, pathname);

  return next.replace("</head>", extraHead + "</head>");
};

export const notFoundSeo: PageSeo = {
  title: "Page Not Found | Vent With Strangers",
  description: "This page was not found on Vent With Strangers.",
  heading: "Page Not Found",
  body: ["The page you requested does not exist."],
  noindex: true,
};
