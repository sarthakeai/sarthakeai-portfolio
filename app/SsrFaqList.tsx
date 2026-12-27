export type SsrFaqItem = {
  question: string;
  answer: string;
};

export function SsrFaqList({ items }: { items: readonly SsrFaqItem[] }) {
  return (
    <div className="ssr-faq-list">
      {items.map((item, index) => (
        <details className="ssr-faq-item" key={item.question}>
          <summary className="ssr-faq-summary">
            <span className="ssr-faq-summary-main">
              <span className="faq-index" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="ssr-faq-question-text">{item.question}</span>
            </span>
            <span className="ssr-faq-plus" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke">
                <path d="M8 2.5v11M2.5 8h11" />
              </svg>
            </span>
          </summary>
          <div className="ssr-faq-answer">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
