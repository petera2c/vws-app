import {
  canonicalUrl,
  defaultImage,
  escapeHtml,
  siteName,
  siteOrigin,
  type PageSeo,
} from "./pages";

const seoArticle = (seo: PageSeo, pathname: string) => {
  const paragraphs = seo.body
    .map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>")
    .join("");
  const links =
    '<p><a href="/">Vent With Strangers</a> · <a href="/chat-with-strangers">Talk with strangers on video</a> · <a href="/omegle-alternative">Omegle alternative for conversation</a> · <a href="/rules">Rules</a></p>';
  return (
    '<article id="seo-fallback"><h1>' +
    escapeHtml(seo.heading) +
    "</h1>" +
    paragraphs +
    links +
    '<p><a href="' +
    escapeHtml(canonicalUrl(pathname)) +
    '">' +
    escapeHtml(siteName) +
    "</a></p></article>"
  );
};

const jsonLd = (seo: PageSeo, pathname: string) => {
  const data = {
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
  };
  const pageData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: seo.title,
    description: seo.description,
    url: canonicalUrl(pathname),
    isPartOf: { "@type": "WebSite", name: siteName, url: siteOrigin + "/" },
  };
  return (
    '<script type="application/ld+json">' +
    JSON.stringify(data) +
    "</script>" +
    '<script type="application/ld+json">' +
    JSON.stringify(pageData) +
    "</script>"
  );
};

export const renderIndexHtml = (
  html: string,
  seo: PageSeo,
  pathname: string
) => {
  const canonical = canonicalUrl(pathname);
  const robots = seo.noindex ? "noindex,follow" : "index,follow";
  let next = html.replace(
    /<title[^>]*>[\s\S]*?<\/title>/,
    "<title>" + escapeHtml(seo.title) + "</title>"
  );
  next = next.replace(
    /<meta[^>]*name="description"[^>]*>/,
    '<meta name="description" content="' + escapeHtml(seo.description) + '" />'
  );
  next = next.replace(
    /<meta[^>]*property="og:title"[^>]*>/,
    '<meta property="og:title" content="' + escapeHtml(seo.title) + '" />'
  );
  next = next.replace(
    /<meta[^>]*property="og:description"[^>]*>/,
    '<meta property="og:description" content="' +
      escapeHtml(seo.description) +
      '" />'
  );
  next = next.replace(/<link rel="canonical"[^>]*>/, "");

  const extraHead =
    '<link rel="canonical" href="' +
    escapeHtml(canonical) +
    '" />' +
    '<meta name="robots" content="' +
    robots +
    '" />' +
    '<meta property="og:url" content="' +
    escapeHtml(canonical) +
    '" />' +
    '<meta property="og:type" content="website" />' +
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
    jsonLd(seo, pathname);

  next = next.replace("</head>", extraHead + "</head>");
  next = next.replace(
    '<div id="root"></div>',
    '<div id="root">' + seoArticle(seo, pathname) + "</div>"
  );
  return next;
};

export const notFoundSeo: PageSeo = {
  title: "Page Not Found | Vent With Strangers",
  description: "This page was not found on Vent With Strangers.",
  heading: "Page Not Found",
  body: ["The page you requested does not exist."],
  noindex: true,
};
