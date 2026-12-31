import {
  askPreviewImage,
  defaultImage,
  getPageSeo,
} from "../../../seo/pages";

export const getMetaData = (page: string, search: string) => {
  if (page === "/profile" && search.includes("ask=1")) {
    return {
      description:
        "What do you want to know? Ask anonymously. They won't see your name.",
      image: askPreviewImage,
      keywords: "",
      noindex: true,
      title: "Ask me anything",
    };
  }

  const seo = getPageSeo(page);
  if (seo) {
    return {
      description: seo.description,
      image: seo.image || defaultImage,
      keywords: "",
      noindex: Boolean(seo.noindex),
      title: seo.title,
    };
  }

  if (page.startsWith("/vent/")) {
    return {
      description:
        "Read this anonymous vent on Vent With Strangers and leave a supportive comment.",
      image: defaultImage,
      keywords: "",
      noindex: false,
      title: "Vent | Vent With Strangers",
    };
  }

  if (page === "/profile" && !search) {
    return {
      description: "See this person's profile on Vent With Strangers.",
      image: defaultImage,
      keywords: "",
      noindex: true,
      title: "Profile | Vent With Strangers",
    };
  }

  return {
    description: "Page not found.",
    image: defaultImage,
    keywords: "",
    noindex: true,
    title: "Not Found",
  };
};
