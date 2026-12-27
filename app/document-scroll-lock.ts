// Fixed-body modal locks preserve the page offset in top while scrollY becomes 0.
export function getDocumentScrollTop() {
  const body = document.body;
  const lockedOffset = body.style.position === "fixed" ? Number.parseFloat(body.style.top) : Number.NaN;
  return Number.isFinite(lockedOffset) ? Math.max(0, -lockedOffset) : Math.max(0, window.scrollY);
}

export function lockDocumentScroll() {
  const root = document.documentElement;
  const body = document.body;
  const scrollY = window.scrollY;
  const scrollbarGap = Math.max(0, window.innerWidth - root.clientWidth);
  const previous = {
    rootOverflow: root.style.overflow,
    rootScrollBehavior: root.style.scrollBehavior,
    rootScrollbarGap: root.style.getPropertyValue("--document-scrollbar-gap"),
    bodyOverflow: body.style.overflow,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyWidth: body.style.width,
    bodyPaddingRight: body.style.paddingRight,
  };

  root.style.overflow = "hidden";
  root.style.setProperty("--document-scrollbar-gap", `${scrollbarGap}px`);
  body.style.overflow = "hidden";
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.width = "100%";
  if (scrollbarGap > 0) body.style.paddingRight = `${scrollbarGap}px`;

  return () => {
    root.style.overflow = previous.rootOverflow;
    root.style.scrollBehavior = "auto";
    if (previous.rootScrollbarGap) root.style.setProperty("--document-scrollbar-gap", previous.rootScrollbarGap);
    else root.style.removeProperty("--document-scrollbar-gap");
    body.style.overflow = previous.bodyOverflow;
    body.style.position = previous.bodyPosition;
    body.style.top = previous.bodyTop;
    body.style.width = previous.bodyWidth;
    body.style.paddingRight = previous.bodyPaddingRight;
    window.scrollTo(0, scrollY);
    root.style.scrollBehavior = previous.rootScrollBehavior;
  };
}
