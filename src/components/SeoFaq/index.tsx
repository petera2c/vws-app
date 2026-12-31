import React from "react";

import type { FaqItem } from "../../seo/landings";

type SeoFaqProps = {
  faqs: FaqItem[];
};

function SeoFaq({ faqs }: SeoFaqProps) {
  if (faqs.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h2>FAQ</h2>
      {faqs.map((faq) => (
        <div className="flex flex-col gap-1" key={faq.question}>
          <h3>{faq.question}</h3>
          <p>{faq.answer}</p>
        </div>
      ))}
    </section>
  );
}

export default SeoFaq;
