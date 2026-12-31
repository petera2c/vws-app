import React from "react";

import Container from "../Container";
import Page from "../Page";
import SubscribeColumn from "../../SubscribeColumn";

type PageWithSidebarProps = {
  after?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  containerClassName?: string;
  description?: string;
  id?: string;
  keywords?: string;
  noindex?: boolean;
  style?: React.CSSProperties;
  title?: string;
};

function PageWithSidebar({
  after,
  children,
  className,
  containerClassName,
  description,
  id,
  keywords,
  noindex,
  style,
  title,
}: PageWithSidebarProps) {
  return (
    <Page
      className={className || "p-4"}
      description={description}
      id={id}
      keywords={keywords}
      noindex={noindex}
      title={title}
    >
      <Container
        className={containerClassName ?? "flex-1 w-full"}
        style={style}
      >
        {children}
        <SubscribeColumn />
      </Container>
      {after}
    </Page>
  );
}

export default PageWithSidebar;
