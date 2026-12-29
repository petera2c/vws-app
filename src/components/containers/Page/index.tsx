import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet";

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
  style?: React.CSSProperties;
  title?: string;
};

function Page({
  children,
  className,
  description,
  id,
  keywords,
  style,
  title,
}: PageProps) {
  const { pathname, search } = useLocation();

  const [description2, setDescription2] = useState("");
  const [keywords2, setkeywords2] = useState("");
  const [noindex, setNoindex] = useState(false);
  const [title2, settitle2] = useState("");

  useEffect(() => {
    trackPageView(pathname);

    import("./util").then((functions) => {
      const meta = functions.getMetaData(pathname, search);
      if (meta.description) setDescription2(meta.description);
      if (meta.keywords) setkeywords2(meta.keywords);
      if (meta.title) settitle2(meta.title);
      setNoindex(meta.noindex);
    });

    window.scrollTo(0, 0);
  }, [pathname, search]);

  const pageTitle = title ? title : title2;
  const pageDescription = description ? description : description2;
  const canonical = canonicalUrl(pathname);

  return (
    <Container
      className={"flex-col flex-1 min-w-0 overflow-auto bg-page " + className}
      id={id}
      style={style}
    >
      <Helmet defer={false}>
        <meta charSet="utf-8" />
        {pageTitle && <title>{pageTitle}</title>}
        {pageTitle && <meta content={pageTitle} name="title" />}
        {pageTitle && <meta content={pageTitle} property="og:title" />}
        {pageDescription && (
          <meta content={pageDescription} name="description" />
        )}
        {pageDescription && (
          <meta content={pageDescription} property="og:description" />
        )}
        {(keywords || keywords2) && (
          <meta content={keywords ? keywords : keywords2} name="keywords" />
        )}
        <link rel="canonical" href={canonical} />
        <meta content={canonical} property="og:url" />
        <meta content="website" property="og:type" />
        <meta content={siteName} property="og:site_name" />
        <meta content={defaultImage} property="og:image" />
        <meta content="summary_large_image" name="twitter:card" />
        {pageTitle && <meta content={pageTitle} name="twitter:title" />}
        {pageDescription && (
          <meta content={pageDescription} name="twitter:description" />
        )}
        {noindex && <meta content="noindex,follow" name="robots" />}
      </Helmet>

      {children}
    </Container>
  );
}

export default Page;
