import { getPageSeo, publicSitemapPaths, siteOrigin } from "../../src/seo/pages";
import { notFoundSeo, renderIndexHtml } from "../../src/seo/html";
import { getRawDoc, queryDocs } from "./docs";
import type { PageSeo } from "../../src/seo/pages";

export { renderIndexHtml };

const readVentSeo = async (pathname: string): Promise<PageSeo | null> => {
  if (!pathname.startsWith("/vent/")) return null;
  const ventID = pathname.slice(6).split("/")[0];
  if (!ventID) return null;
  const vent = await getRawDoc("vents", ventID);
  if (!vent) return null;
  const title =
    typeof vent.title === "string" && vent.title ? vent.title : "Vent";
  const descriptionSource =
    typeof vent.description === "string" ? vent.description : "";
  const description = descriptionSource
    ? descriptionSource.slice(0, 155)
    : "Read this anonymous vent on Vent With Strangers.";
  return {
    title: title + " | Vent With Strangers",
    description,
    heading: title,
    body: descriptionSource ? [descriptionSource.slice(0, 400)] : [],
  };
};

export const readRequestSeo = async (pathname: string) => {
  const ventSeo = await readVentSeo(pathname);
  if (ventSeo) return { seo: ventSeo, status: 200 };
  const seo = getPageSeo(pathname);
  if (seo) return { seo, status: 200 };
  return { seo: notFoundSeo, status: 404 };
};

const sitemapUrl = (path: string, lastmod?: string) => {
  const loc =
    path === "/" ? siteOrigin + "/" : siteOrigin + path;
  const lastmodTag = lastmod ? "<lastmod>" + lastmod + "</lastmod>" : "";
  return "<url><loc>" + loc + "</loc>" + lastmodTag + "</url>";
};

export const renderSitemapXml = async () => {
  const urls = publicSitemapPaths.map((path) => sitemapUrl(path));
  try {
    const vents = await queryDocs({
      collection: "vents",
      orderBy: [{ field: "server_timestamp", direction: "desc" }],
      limit: 200,
    });
    for (const vent of vents) {
      if (!vent.id) continue;
      const title =
        typeof vent.title === "string"
          ? vent.title
              .replace(/[^a-zA-Z ]/g, "")
              .replace(/ /g, "-")
              .toLowerCase()
          : "";
      const path = title ? "/vent/" + vent.id + "/" + title : "/vent/" + vent.id;
      let lastmod: string | undefined;
      if (typeof vent.server_timestamp === "number")
        lastmod = new Date(vent.server_timestamp).toISOString();
      urls.push(sitemapUrl(path, lastmod));
    }
  } catch {
    return (
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>"
    );
  }
  return (
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.join("") +
    "</urlset>"
  );
};

export const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /account",
  "Disallow: /avatar",
  "Disallow: /chat",
  "Disallow: /settings",
  "Disallow: /notifications",
  "Disallow: /search",
  "Disallow: /profile",
  "Disallow: /rewards",
  "Disallow: /my-feed",
  "Sitemap: " + siteOrigin + "/sitemap.xml",
  "",
].join("\n");
