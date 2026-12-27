"use client";

/* eslint-disable @next/next/no-img-element -- Uses the asset's supplied dimensions and format. */
import { useCallback, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

type ImageWithFallbackProps = Omit<ComponentPropsWithoutRef<"img">, "alt" | "src" | "onError"> & {
  alt: string;
  src: string;
  fallback: ReactNode;
};

export function ImageWithFallback({ src, alt, fallback, ...props }: ImageWithFallbackProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const checkImage = useCallback((image: HTMLImageElement | null) => {
    // An eager server-rendered image can already have failed by the time React hydrates.
    if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
  }, [src]);

  if (failedSrc === src) return fallback;

  return <img {...props} src={src} alt={alt} ref={checkImage} onError={() => setFailedSrc(src)} />;
}
