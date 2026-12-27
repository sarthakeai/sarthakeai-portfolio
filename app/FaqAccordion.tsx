"use client";

import { useId, useState } from "react";

export type FaqItem = {
  question: string;
  answer: string;
};

export function FaqAccordion({ items, numbered = true }: { items: readonly FaqItem[]; numbered?: boolean }) {
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-trigger-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div className={isOpen ? "faq-item is-open" : "faq-item"} key={item.question}>
            <h3 className="faq-heading">
              <button
                id={buttonId}
                type="button"
                className="faq-question"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
              >
                <span className="faq-question-main">
                  {numbered ? (
                    <span className="faq-index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  ) : null}
                  <span className="faq-question-text">{item.question}</span>
                </span>
                <span className="faq-plus" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke">
                    <path d="M8 2.5v11M2.5 8h11" />
                  </svg>
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="faq-panel"
              data-open={isOpen ? "true" : "false"}
              aria-hidden={!isOpen ? true : undefined}
              inert={!isOpen ? true : undefined}
            >
              <div className="faq-answer">
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
