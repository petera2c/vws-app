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

  if (page.startsWith("/vent/")) {
    return {
      description:
        "Read this anonymous vent on Vent With Strangers and leave a supportive comment.",
      keywords: "",
      noindex: false,
      title: "Vent | Vent With Strangers",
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

  if (page === "/profile" && search.includes("ask=1")) {
    return {
      description:
        "What do you want to know? Ask anonymously. They won't see your name.",
      keywords: "",
      noindex: true,
      title: "Ask me anything",
    };
  }

  return {
    description: "Page not found.",
    keywords: "",
    noindex: true,
    title: "Not Found",
  };
};
