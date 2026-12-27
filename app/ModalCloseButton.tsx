"use client";

import type { ComponentPropsWithRef } from "react";

type ModalCloseButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> & { "aria-label": string };

export function ModalCloseButton({ className = "", ...props }: ModalCloseButtonProps) {
  return (
    <button {...props} type="button" className={`editorial-close ${className}`.trim()}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="m6 6 12 12M6 18 18 6" /></svg>
    </button>
  );
}
