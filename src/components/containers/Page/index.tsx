import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

import Container from "../Container";
import { trackPageView } from "../../../analytics";
import {
  canonicalUrl,
  defaultImage,
  siteName,
} from "../../../seo/pages";

type PageProps = {
  children?: React.ReactNode;
  className?: string;
  description?: string;
  id?: string;
  keywords?: string;
  noindex?: boolean;
  style?: React.CSSProperties;
  title?: string;
};

const upsertMeta = (selector: string, attrs: Record<string, string>) => {
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, value);
  document.head.querySelectorAll(selector).forEach((node, index) => {
    if (index > 0) node.remove();
  });
};

const upsertCanonical = (href: string) => {
  let element = document.head.querySelector(
    'link[rel="canonical"]'
  ) as HTMLLinkElement | null;
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
  document.head.querySelectorAll('link[rel="canonical"]').forEach((node, index) => {
    if (index > 0) node.remove();
  });
};

function Page({
  children,
  className,
  description,
  id,
  keywords,
  noindex,
  style,
  title,
}: PageProps) {
  const { pathname, search } = useLocation();

  const [description2, setDescription2] = React.useState("");
  const [image2, setImage2] = React.useState(defaultImage);
  const [keywords2, setkeywords2] = React.useState("");
  const [noindex2, setNoindex] = React.useState(false);
  const [title2, settitle2] = React.useState("");

  useEffect(() => {
    trackPageView(pathname);

    import("./util").then((functions) => {
      const meta = functions.getMetaData(pathname, search);
      if (meta.description) setDescription2(meta.description);
      if (meta.image) setImage2(meta.image);
      if (meta.keywords) setkeywords2(meta.keywords);
      if (meta.title) settitle2(meta.title);
      setNoindex(meta.noindex);
    });

    window.scrollTo(0, 0);
  }, [pathname, search]);

  const pageTitle = title ? title : title2;
  const pageDescription = description ? description : description2;
  const canonical = canonicalUrl(pathname);
  const robots = noindex || noindex2 ? "noindex,follow" : "index,follow";

  useEffect(() => {
    if (pageTitle) document.title = pageTitle;
    document.head.querySelectorAll("title").forEach((node, index) => {
      if (index > 0) node.remove();
    });
    if (pageTitle) {
      upsertMeta('meta[property="og:title"]', {
        property: "og:title",
        content: pageTitle,
      });
      upsertMeta('meta[name="twitter:title"]', {
        name: "twitter:title",
        content: pageTitle,
      });
    }
    if (pageDescription) {
      upsertMeta('meta[name="description"]', {
        name: "description",
        content: pageDescription,
      });
      upsertMeta('meta[property="og:description"]', {
        property: "og:description",
        content: pageDescription,
      });
      upsertMeta('meta[name="twitter:description"]', {
        name: "twitter:description",
        content: pageDescription,
      });
    }
    if (keywords || keywords2) {
      upsertMeta('meta[name="keywords"]', {
        name: "keywords",
        content: keywords ? keywords : keywords2,
      });
    }
    upsertCanonical(canonical);
    upsertMeta('meta[name="robots"]', { name: "robots", content: robots });
    upsertMeta('meta[property="og:url"]', {
      property: "og:url",
      content: canonical,
    });
    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: "website",
    });
    upsertMeta('meta[property="og:site_name"]', {
      property: "og:site_name",
      content: siteName,
    });
    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: image2,
    });
    upsertMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    upsertMeta('meta[name="twitter:image"]', {
      name: "twitter:image",
      content: image2,
    });
  }, [canonical, image2, keywords, keywords2, pageDescription, pageTitle, robots]);

  return (
    <Container
      className={"flex-col flex-1 min-w-0 overflow-auto bg-page " + className}
      id={id}
      style={style}
    >
      {children}
    </Container>
  );
}

export default Page;
