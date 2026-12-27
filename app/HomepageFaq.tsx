import { FaqAccordion } from "./FaqAccordion";
import { homepageFaqs } from "./faq-data";

export function HomepageFaq() {
  return (
    <section className="section faq-section" id="faq" aria-labelledby="faq-heading">
      <div className="faq-layout">
        <div className="faq-intro" data-reveal>
          <p className="kicker">FAQs</p>
          <h2 id="faq-heading">Frequently asked questions.</h2>
          <p className="faq-lede">
            The honest details on turnaround, revisions, and retainers before we get on a call.
          </p>
        </div>

        <div data-reveal>
          <FaqAccordion items={homepageFaqs} />
        </div>
      </div>
    </section>
  );
}
