import {
  crisisNote,
  homepageFaqs,
  type FaqItem,
  type LandingContent,
  type LandingLink,
} from "./landings";
import { escapeHtml } from "./pages";

const linkHtml = (link: LandingLink) =>
  '<a href="' + escapeHtml(link.href) + '">' + escapeHtml(link.label) + "</a>";

export const faqHtml = (faqs: FaqItem[]) => {
  if (faqs.length === 0) return "";
  return (
    "<section><h2>FAQ</h2>" +
    faqs
      .map(
        (faq) =>
          "<h3>" +
          escapeHtml(faq.question) +
          "</h3><p>" +
          escapeHtml(faq.answer) +
          "</p>"
      )
      .join("") +
    "</section>"
  );
};

export const faqJsonLd = (faqs: FaqItem[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
});

export const crisisHtml = () => "<p>" + escapeHtml(crisisNote) + "</p>";

export const ctaHtml = (ctas: LandingLink[]) => {
  if (ctas.length === 0) return "";
  return "<p>" + ctas.map(linkHtml).join(" · ") + "</p>";
};

export const relatedHtml = (related: LandingLink[]) => {
  if (related.length === 0) return "";
  return "<p>Related: " + related.map(linkHtml).join(" · ") + "</p>";
};

export const renderLandingHtml = (landing: LandingContent) => {
  const intro = landing.intro
    .map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>")
    .join("");
  const sections = landing.sections
    .map((section) => {
      const heading = section.heading
        ? "<h2>" + escapeHtml(section.heading) + "</h2>"
        : "";
      const paragraphs = section.paragraphs
        .map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>")
        .join("");
      const bullets = section.bullets
        ? "<ul>" +
          section.bullets
            .map((item) => "<li>" + escapeHtml(item) + "</li>")
            .join("") +
          "</ul>"
        : "";
      return heading + paragraphs + bullets;
    })
    .join("");
  return (
    "<h1>" +
    escapeHtml(landing.heading) +
    "</h1>" +
    intro +
    ctaHtml(landing.ctas) +
    sections +
    faqHtml(landing.faqs) +
    crisisHtml() +
    relatedHtml(landing.related)
  );
};

export const homepageIntroHtml = (heading: string, intro: string[]) =>
  "<h1>" +
  escapeHtml(heading) +
  "</h1>" +
  intro.map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>").join("") +
  ctaHtml([
    { href: "/vent-to-strangers", label: "Post a vent" },
    { href: "/recent", label: "Read recent vents" },
    { href: "/vent-chat", label: "Vent chat online" },
    { href: "/vent-anonymously", label: "Vent anonymously" },
    { href: "/venting-websites", label: "Venting websites guide" },
  ]) +
  faqHtml(homepageFaqs) +
  crisisHtml();

export const postVentIntroHtml = (heading: string, intro: string[], faqs: FaqItem[]) =>
  "<h1>" +
  escapeHtml(heading) +
  "</h1>" +
  intro.map((paragraph) => "<p>" + escapeHtml(paragraph) + "</p>").join("") +
  ctaHtml([
    { href: "/vent-to-strangers", label: "Write your vent" },
    { href: "/", label: "Read vents from strangers" },
    { href: "/vent-anonymously", label: "How anonymous posting works" },
  ]) +
  faqHtml(faqs) +
  crisisHtml();
