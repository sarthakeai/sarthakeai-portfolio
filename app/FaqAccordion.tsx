export type FaqItem = {
  question: string;
  answer: string;
};

export function FaqAccordion({ items, numbered = true }: { items: readonly FaqItem[]; numbered?: boolean }) {
  return (
    <div className="faq-list">
      {items.map((item, index) => (
        <details className="faq-item" key={item.question}>
          <summary className="faq-question">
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
          </summary>
          <div className="faq-answer">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
