import { getPageSeo } from "../../../seo/pages";

export const getMetaData = (page: string, search: string) => {
  const seo = getPageSeo(page);
  if (seo) {
    return {
      description: seo.description,
      keywords: "",
      noindex: Boolean(seo.noindex),
      title: seo.title,
    };
  }

  if (page === "/profile" && !search) {
    return {
      description: "",
      keywords: "",
      noindex: true,
      title: "Profile",
    };
  }

  return {
    description: "Page not found.",
    keywords: "",
    noindex: true,
    title: "Not Found",
  };
};
