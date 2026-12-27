import type { ReactNode } from "react";

const INLINE_PATTERN = /\[([^\]]+)\]\(((?:\/|https?:\/\/|mailto:)[^)\s]+)\)|\*\*([^*]+)\*\*/g;

export function renderRichInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  INLINE_PATTERN.lastIndex = 0;
  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined && match[2] !== undefined) {
      const href = match[2];
      const external = /^https?:\/\//i.test(href);
      nodes.push(
        <a
          key={`a-${match.index}-${href}`}
          className="editorial-inline-link"
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {match[1]}
        </a>,
      );
    } else if (match[3] !== undefined) {
      nodes.push(<strong key={`b-${match.index}`}>{match[3]}</strong>);
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}
