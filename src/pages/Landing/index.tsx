import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import Container from "../../components/containers/Container";
import CrisisNote from "../../components/CrisisNote";
import Page from "../../components/containers/Page";
import SeoFaq from "../../components/SeoFaq";
import SubscribeColumn from "../../components/SubscribeColumn";

import type { LandingContent } from "../../seo/landings";

type LandingPageProps = {
  landing: LandingContent;
};

function LandingPage({ landing }: LandingPageProps) {
  return (
    <Page className="p-4">
      <Container>
        <Container className="flex-1 flex-col bg-surface rounded-lg gap-4 p-4 min-[940px]:p-8">
          <h1 className="text-center">{landing.heading}</h1>
          {landing.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <Container className="flex-wrap items-center gap-2">
            {landing.ctas.map((cta, index) => (
              <Link key={cta.href} to={cta.href}>
                <Button type={index === 0 ? "primary" : "default"}>
                  {cta.label}
                </Button>
              </Link>
            ))}
          </Container>
          {landing.sections.map((section) => (
            <Container
              className="flex-col gap-2"
              key={section.heading || section.paragraphs[0]}
            >
              {section.heading && <h2>{section.heading}</h2>}
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.bullets && (
                <ul className="pl-6">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </Container>
          ))}
          <SeoFaq faqs={landing.faqs} />
          <CrisisNote />
          <p>
            {landing.related.map((link, index) => (
              <React.Fragment key={link.href}>
                {index > 0 ? " · " : null}
                <Link className="!text-accent !fill-accent" to={link.href}>
                  {link.label}
                </Link>
              </React.Fragment>
            ))}
          </p>
        </Container>
        <SubscribeColumn />
      </Container>
    </Page>
  );
}

export default LandingPage;
