export const MEDIA_PLAYBACK_EVENT = "portfolio:media-playback";

type PlaybackDetail = {
  activeId: string | null;
  activeVideo: HTMLVideoElement | null;
};

export function activateMedia(activeId: string, activeVideo?: HTMLVideoElement | null) {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  document.querySelectorAll<HTMLVideoElement>("video").forEach((video) => {
    if (video !== activeVideo && !video.paused) video.pause();
  });

  window.dispatchEvent(new CustomEvent<PlaybackDetail>(MEDIA_PLAYBACK_EVENT, { detail: { activeId, activeVideo: activeVideo ?? null } }));
}

export function stopAllMedia() {
  if (typeof document === "undefined" || typeof window === "undefined") return;

  document.querySelectorAll<HTMLVideoElement>("video").forEach((video) => video.pause());
  window.dispatchEvent(new CustomEvent<PlaybackDetail>(MEDIA_PLAYBACK_EVENT, { detail: { activeId: null, activeVideo: null } }));
}

export function stopMediaWithin(container: HTMLElement | null) {
  if (!container) return;
  container.querySelectorAll<HTMLVideoElement>("video").forEach((video) => video.pause());
  container.querySelectorAll<HTMLIFrameElement>('iframe[data-media-player="youtube"]').forEach((iframe) => {
    iframe.src = "about:blank";
  });
}

export function getYouTubeId(url?: string) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    if (parsed.hostname.endsWith("youtube.com")) {
      return parsed.pathname.startsWith("/embed/") ? parsed.pathname.split("/")[2] ?? null : parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

export type MediaPlaybackEvent = CustomEvent<PlaybackDetail>;
