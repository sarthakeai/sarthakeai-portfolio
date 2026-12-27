"use client";

import { useCallback, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { stopAllMedia } from "./media-playback";
import { ShortFormProjectViewer } from "./ShortFormProjectViewer";

const mobileQuery = "(max-width: 42rem)";
const isMobile = () => window.matchMedia(mobileQuery).matches;

export function ShortsProjectLink({ children, ...props }: Omit<ComponentProps<"a">, "href" | "onClick">) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const restoreFocus = useCallback(() => trigger.current?.focus({ preventScroll: true }), []);
  return <>
    <a {...props} ref={trigger} href="/work/shorts" onClick={(event) => {
      if (!isMobile() || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      stopAllMedia();
      setOpen(true);
    }}>{children}</a>
    {open ? createPortal(<ShortFormProjectViewer open onClose={close} onRestoreFocus={restoreFocus} />, document.body) : null}
  </>;
}

