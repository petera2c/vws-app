export const slugifyTitle = (title: string) => {
  const slug = title
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug;
};

export const legacySlugifyTitle = (title: string) =>
  title
    .replace(/[^a-zA-Z ]/g, "")
    .replace(/ /g, "-")
    .toLowerCase();

export const ventPath = (id: string, title?: string) => {
  const slug = slugifyTitle(title || "");
  return slug ? "/vent/" + id + "/" + slug : "/vent/" + id;
};

export const commentPath = (ventID: string, commentID: string, title?: string) =>
  ventPath(ventID, title) + "?comment=" + encodeURIComponent(commentID);

export const quotePath = (quoteID: string) =>
  "/quote-contest?quote=" + encodeURIComponent(quoteID);

export const featuredQuotePath = (quoteID: string) =>
  "/feel-good-quotes-month?quote=" + encodeURIComponent(quoteID);

export const parseVentPath = (pathname: string) => {
  if (!pathname.startsWith("/vent/")) return null;
  const rest = pathname.slice(6);
  if (!rest) return null;
  const slash = rest.indexOf("/");
  if (slash === -1) return { id: rest, slug: "" };
  return { id: rest.slice(0, slash), slug: rest.slice(slash + 1) };
};
