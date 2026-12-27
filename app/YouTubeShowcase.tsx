"use client";

import { ActionArrow } from "./ActionArrow";
import { ImageWithFallback } from "./ImageWithFallback";
import { activateMedia, MEDIA_PLAYBACK_EVENT, type MediaPlaybackEvent } from "./media-playback";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import {
  YOUTUBE_CHANNEL_URL,
  type YouTubeShowcaseData,
  type YouTubeShowcaseVideo,
} from "./youtube-data";

const START_TIME_BY_VIDEO_ID: Readonly<Record<string, number>> = {
  LBFTXoNNu_Q: 23,
  "5MWtToYnA00": 59,
  "2MW4freUkg8": 76,
};

const YOUTUBE_RESOURCE_ORIGINS = [
  "https://www.youtube-nocookie.com",
  "https://www.youtube.com",
  "https://i.ytimg.com",
  "https://s.ytimg.com",
] as const;

function getStartTime(videoId: string) {
  return START_TIME_BY_VIDEO_ID[videoId] ?? 0;
}

function ensurePreconnect(href: string) {
  if (document.head.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "preconnect";
  link.href = href;
  link.crossOrigin = "anonymous";
  document.head.appendChild(link);
}

function prewarmYouTubeResources() {
  YOUTUBE_RESOURCE_ORIGINS.forEach(ensurePreconnect);
}

function getEmbedUrl(videoId: string) {
  const origin = typeof window === "undefined" ? "https://sarthakeai.com" : window.location.origin;
  const params = new URLSearchParams({
    autoplay: "0",
    controls: "1",
    enablejsapi: "1",
    origin,
    playsinline: "1",
  });
  const startTime = getStartTime(videoId);
  if (startTime > 0) params.set("start", String(startTime));
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
}

function CarouselArrow({ direction }: { direction: "previous" | "next" }) {
  return <ActionArrow direction={direction === "previous" ? "left" : "right"} />;
}

// Exact critically damped solution: stable at 60/120Hz and after a dropped frame.
function advanceCarouselSpring(position: number, velocity: number, target: number, seconds: number) {
  const response = 22;
  const displacement = position - target;
  const coefficient = velocity + response * displacement;
  const decay = Math.exp(-response * seconds);
  return {
    position: target + (displacement + coefficient * seconds) * decay,
    velocity: (velocity - response * coefficient * seconds) * decay,
  };
}

function resistCarouselEdge(position: number, width: number, count: number) {
  const bound = Math.max(-(count - 1) * width, Math.min(0, position));
  const overshoot = position - bound;
  return bound + overshoot * width * .55 / (width + Math.abs(overshoot) * .55);
}

function projectCarouselIndex(position: number, velocity: number, width: number, count: number) {
  // Short, recent velocity projects the landing point, including a last-moment reversal.
  return Math.max(0, Math.min(count - 1, Math.round(-(position + velocity * .18) / width)));
}

type YouTubeApiPlayer = {
  destroy: () => void;
  pauseVideo: () => void;
  playVideo: () => void;
};

type YouTubeApiEvent<T = undefined> = {
  data: T;
  target: YouTubeApiPlayer;
};

type YouTubeApiNamespace = {
  Player: new (element: HTMLIFrameElement, options: {
    events: {
      onError?: (event: YouTubeApiEvent<number>) => void;
      onAutoplayBlocked?: (event: YouTubeApiEvent) => void;
      onReady?: (event: YouTubeApiEvent) => void;
      onStateChange?: (event: YouTubeApiEvent<number>) => void;
    };
  }) => YouTubeApiPlayer;
};

declare global {
  interface Window {
    YT?: YouTubeApiNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let youtubeIframeApiPromise: Promise<YouTubeApiNamespace> | null = null;

function loadYouTubeIframeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (youtubeIframeApiPromise) return youtubeIframeApiPromise;

  youtubeIframeApiPromise = new Promise<YouTubeApiNamespace>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error("YouTube IFrame Player API loaded without a Player constructor"));
    };

    const existingScript = document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]');
    if (existingScript) return;

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.addEventListener("error", () => {
      youtubeIframeApiPromise = null;
      reject(new Error("YouTube IFrame Player API failed to load"));
    }, { once: true });
    document.head.appendChild(script);
  });

  return youtubeIframeApiPromise;
}

function NativeYouTubePlayer({ video, active = true, onPlayerReady, onPlayerStateChange, onPlayerDispose, shouldSuppressActivation }: {
  video: YouTubeShowcaseVideo;
  active?: boolean;
  onPlayerReady: (videoId: string, player: YouTubeApiPlayer) => void;
  onPlayerStateChange: (videoId: string, state: number) => void;
  onPlayerDispose: (videoId: string, player: YouTubeApiPlayer | null) => void;
  shouldSuppressActivation: () => boolean;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [playerMounted, setPlayerMounted] = useState(false);
  const [phase, setPhase] = useState<"preview" | "loading" | "player" | "failed">("preview");
  const playRequestedRef = useRef(false);
  const playerFailedRef = useRef(false);
  const apiPlayerRef = useRef<YouTubeApiPlayer | null>(null);
  const playerVisible = phase === "player";
  const mediaId = `youtube-showcase:${video.id}`;

  const interruptPlayback = useCallback(() => {
    playRequestedRef.current = false;
    try { apiPlayerRef.current?.pauseVideo(); } catch { /* Player may be disposing. */ }
    // Keep the player/time cached, but require a fresh, explicit play request.
    setPhase((current) => current === "failed" ? current : "preview");
  }, []);

  useEffect(() => {
    const onPlaybackChange = (event: Event) => {
      if ((event as MediaPlaybackEvent).detail.activeId !== mediaId) interruptPlayback();
    };
    window.addEventListener(MEDIA_PLAYBACK_EVENT, onPlaybackChange);
    return () => window.removeEventListener(MEDIA_PLAYBACK_EVENT, onPlaybackChange);
  }, [interruptPlayback, mediaId]);

  useEffect(() => {
    if (active) return;
    // Cancel intent immediately; finish the external-player update after commit.
    playRequestedRef.current = false;
    let cancelled = false;
    queueMicrotask(() => { if (!cancelled) interruptPlayback(); });
    return () => { cancelled = true; };
  }, [active, interruptPlayback]);

  useEffect(() => {
    if (phase !== "loading") return;
    // A blocked embed must not leave an indefinite loading control.
    const timeout = window.setTimeout(() => {
      if (!playRequestedRef.current) return;
      playRequestedRef.current = false;
      setPhase("failed");
    }, 12000);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  useEffect(() => {
    if (!playerMounted || !iframeRef.current) return;
    let cancelled = false;
    let player: YouTubeApiPlayer | null = null;

    void loadYouTubeIframeApi()
      .then((api) => {
        if (cancelled || !iframeRef.current) return;
        player = new api.Player(iframeRef.current, {
          events: {
            onError: (event) => {
              if (cancelled) return;
              playerFailedRef.current = true;
              if (playRequestedRef.current) setPhase("failed");
              console.error(`[youtube-showcase] Native player ${video.id} returned error ${event.data}`);
            },
            onReady: (event) => {
              if (!cancelled) {
                apiPlayerRef.current = event.target;
                onPlayerReady(video.id, event.target);
                if (playRequestedRef.current) event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === 1) {
                if (!playRequestedRef.current) {
                  event.target.pauseVideo();
                  return;
                }
                setPhase("player");
              }
              onPlayerStateChange(video.id, event.data);
            },
            onAutoplayBlocked: () => {
              // Safari can require a gesture inside the native iframe itself.
              if (!cancelled && playRequestedRef.current) setPhase("player");
            },
          },
        });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        playerFailedRef.current = true;
        if (playRequestedRef.current) setPhase("failed");
        console.error("[youtube-showcase] Native player initialization failed", error);
      });

    return () => {
      cancelled = true;
      apiPlayerRef.current = null;
      onPlayerDispose(video.id, player);
      try {
        player?.destroy();
      } catch {
        // The iframe may already be gone during page navigation.
      }
    };
  }, [onPlayerDispose, onPlayerReady, onPlayerStateChange, playerMounted, video.id]);

  return (
    <article className="youtube-video-card" data-youtube-video-id={video.id} inert={!active ? true : undefined} aria-hidden={!active ? true : undefined}>
      <div className="youtube-video-frame">
        {playerMounted && <iframe
          ref={iframeRef}
          className="youtube-native-player"
          tabIndex={playerVisible ? undefined : -1}
          aria-hidden={!playerVisible}
          data-media-player="youtube"
          src={getEmbedUrl(video.id)}
          title={video.title}
          loading="eager"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />}
        {/* iframe load/API ready do not mean YouTube has painted a video frame.
            Keep an opaque poster above it until playback actually starts. */}
        <div className="youtube-preview" data-hidden={playerVisible} aria-hidden="true">
          <ImageWithFallback className="youtube-loading-thumbnail" src={video.thumbnail} alt={`${video.title} - Sarthak EAI YouTube`}
            width={1280} height={720} loading="lazy" fetchPriority="low" decoding="async" draggable={false}
            fallback={<span className="youtube-thumbnail-fallback">Preview unavailable</span>} />
        </div>
        {!playerVisible && phase !== "failed" && <button
          type="button"
          className="youtube-drag-play-surface"
          aria-label={`Play ${video.title}`}
          aria-busy={phase === "loading"}
          onClick={() => {
            if (!active || shouldSuppressActivation()) return;
            if (playerFailedRef.current) {
              setPhase("failed");
              return;
            }
            playRequestedRef.current = true;
            // Claim playback before asynchronous API readiness; the latest intent wins.
            activateMedia(mediaId);
            setPlayerMounted(true);
            setPhase("loading");
            try {
              apiPlayerRef.current?.playVideo();
            } catch {
              setPhase("failed");
            }
          }}
        >
          {phase === "loading" ? <span className="youtube-player-message">Loading video…</span> : <svg width="68" height="48" viewBox="0 0 68 48" aria-hidden="true">
            <rect width="68" height="48" rx="12" fill="#f03" />
            <path d="M28 14 46 24 28 34Z" fill="#fff" />
          </svg>}
        </button>}
        {phase === "failed" && <a className="youtube-player-fallback" href={`https://www.youtube.com/watch?v=${video.id}&t=${getStartTime(video.id)}s`} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${video.title} on YouTube, opens in a new tab`}>
          <span className="youtube-player-message">Watch on YouTube <ActionArrow /></span>
        </a>}
      </div>
      <h3 className="youtube-video-title">{video.title}</h3>
    </article>
  );
}

export function YouTubeShowcase({ initialData }: { initialData: YouTubeShowcaseData }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setCarouselIndex] = useState(0);
  const [mobileCarousel, setMobileCarousel] = useState(false);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; lastX: number; lastTime: number; velocity: number; origin: number; dragging: boolean } | null>(null);
  const motionRef = useRef({ position: 0, velocity: 0, frame: 0 });
  const suppressActivationRef = useRef(false);
  const shouldSuppressActivation = useCallback(() => suppressActivationRef.current, []);
  const playerRefs = useRef(new Map<string, YouTubeApiPlayer>());
  const activePlayerIdRef = useRef<string | null>(null);
  const data = initialData;
  const videoCount = data.videos.length;
  const hasVideos = videoCount > 0;
  const hasCarousel = videoCount > 1;
  const carouselIndex = Math.min(selectedIndex, Math.max(0, videoCount - 1));

  useEffect(() => {
    const media = window.matchMedia("(max-width: 40rem)");
    const sync = () => {
      // Preserve an attached-keyboard user's focused video when folding to one column.
      if (media.matches) {
        const focused = document.activeElement?.closest<HTMLElement>("[data-youtube-video-id]");
        const index = data.videos.findIndex(video => video.id === focused?.dataset.youtubeVideoId);
        if (index >= 0) setCarouselIndex(index);
      }
      setMobileCarousel(media.matches);
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [data.videos]);
  const pausePlayersExcept = useCallback((activeVideoId?: string) => {
    playerRefs.current.forEach((player, videoId) => {
      if (videoId === activeVideoId) return;
      try {
        player.pauseVideo();
      } catch {
        // A player can be disposed while a rapid interaction is settling.
      }
    });
  }, []);

  const handlePlayerReady = useCallback((videoId: string, player: YouTubeApiPlayer) => {
    playerRefs.current.set(videoId, player);
  }, []);

  const handlePlayerStateChange = useCallback((videoId: string, state: number) => {
    if (state === 1) {
      activePlayerIdRef.current = videoId;
      pausePlayersExcept(videoId);
      return;
    }

    if ((state === 0 || state === 2) && activePlayerIdRef.current === videoId) {
      activePlayerIdRef.current = null;
    }
  }, [pausePlayersExcept]);

  const handlePlayerDispose = useCallback((videoId: string, player: YouTubeApiPlayer | null) => {
    if (!player || playerRefs.current.get(videoId) === player) playerRefs.current.delete(videoId);
    if (activePlayerIdRef.current === videoId) activePlayerIdRef.current = null;
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const card = rowRef.current?.children?.[carouselIndex] as HTMLElement | undefined;
    if (!stage || !card || !("ResizeObserver" in window)) return;
    // Offscreen titles must not add empty space beneath the current slide.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const height = `${card.offsetHeight}px`;
        if (stage.style.getPropertyValue("--youtube-card-height") !== height) {
          stage.style.setProperty("--youtube-card-height", height);
        }
      });
    });
    observer.observe(card);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [carouselIndex, data.videos]);

  const settleTrack = (index: number, releaseVelocity?: number) => {
    const row = rowRef.current;
    const stage = stageRef.current;
    if (!row || !stage || !window.matchMedia("(max-width: 40rem)").matches) return;
    const motion = motionRef.current;
    cancelAnimationFrame(motion.frame);
    motion.frame = 0;
    const target = -index * stage.clientWidth;
    // Read once at interruption; frames below only write the compositor transform.
    motion.position = new DOMMatrixReadOnly(getComputedStyle(row).transform).m41;
    if (releaseVelocity !== undefined) motion.velocity = releaseVelocity;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      motion.position = target;
      motion.velocity = 0;
      row.style.transform = `translate3d(${target}px, 0, 0)`;
      row.style.removeProperty("will-change");
      return;
    }
    row.style.willChange = "transform";
    let previousTime = performance.now();
    const tick = (time: number) => {
      const next = advanceCarouselSpring(motion.position, motion.velocity, target, (time - previousTime) / 1000);
      previousTime = time;
      motion.position = next.position;
      motion.velocity = next.velocity;
      const settled = Math.abs(target - motion.position) < .1 && Math.abs(motion.velocity) < 1;
      row.style.transform = `translate3d(${settled ? target : motion.position}px, 0, 0)`;
      if (settled) {
        motion.position = target;
        motion.velocity = 0;
        motion.frame = 0;
        row.style.removeProperty("will-change");
      } else motion.frame = requestAnimationFrame(tick);
    };
    motion.frame = requestAnimationFrame(tick);
  };

  useEffect(() => {
    const stage = stageRef.current;
    const row = rowRef.current;
    if (!stage || !row || typeof ResizeObserver === "undefined") return;
    const motion = motionRef.current;
    const reset = () => {
      cancelAnimationFrame(motion.frame);
      motion.frame = 0;
      motion.velocity = 0;
      dragRef.current = null;
      row.style.removeProperty("transform");
      row.style.removeProperty("will-change");
    };
    let previousWidth = stage.clientWidth;
    const observer = new ResizeObserver(() => {
      const width = stage.clientWidth;
      if (width === previousWidth) return;
      previousWidth = width;
      reset();
    });
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    observer.observe(stage);
    reducedMotion.addEventListener("change", reset);
    return () => {
      reset();
      observer.disconnect();
      reducedMotion.removeEventListener("change", reset);
    };
  }, []);

  const selectVideo = (index: number, releaseVelocity?: number) => {
    if (!hasCarousel) return;
    const next = Math.max(0, Math.min(index, videoCount - 1));
    settleTrack(next, releaseVelocity);
    if (next !== carouselIndex) pausePlayersExcept();
    setCarouselIndex(next);
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!hasCarousel || !window.matchMedia("(max-width: 40rem)").matches || (event.pointerType === "mouse" && event.button !== 0)) return;
    if ((event.target as Element).closest("a, iframe")) return;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, lastX: event.clientX, lastTime: performance.now(), velocity: 0, origin: 0, dragging: false };
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const row = rowRef.current;
    if (!drag || !row || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (!drag.dragging) {
      const verticalDelta = Math.abs(event.clientY - drag.startY);
      if (Math.max(Math.abs(delta), verticalDelta) < 8) return;
      if (verticalDelta > Math.abs(delta)) { dragRef.current = null; return; }
      drag.dragging = true;
      const motion = motionRef.current;
      cancelAnimationFrame(motion.frame);
      motion.frame = 0;
      drag.origin = new DOMMatrixReadOnly(getComputedStyle(row).transform).m41;
      event.currentTarget.setPointerCapture(event.pointerId);
      row.style.willChange = "transform";
    }
    const now = performance.now();
    const elapsed = now - drag.lastTime;
    if (elapsed > 0) drag.velocity = Math.max(-2400, Math.min(2400, (event.clientX - drag.lastX) / elapsed * 1000));
    drag.lastX = event.clientX;
    drag.lastTime = now;
    const position = resistCarouselEdge(drag.origin + delta, stageRef.current?.clientWidth ?? 1, data.videos.length);
    motionRef.current.position = position;
    row.style.transform = `translate3d(${position}px, 0, 0)`;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    // Touch first captures the play button. Its loss event bubbles when the stage takes over.
    if (event.type === "lostpointercapture" && event.target !== event.currentTarget) return;
    const drag = dragRef.current;
    const row = rowRef.current;
    if (!drag || !row || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.dragging) return;
    suppressActivationRef.current = true;
    window.setTimeout(() => { suppressActivationRef.current = false; }, 0);
    const width = stageRef.current?.clientWidth ?? 1;
    const cancelled = event.type === "pointercancel" || event.type === "lostpointercapture";
    const velocity = cancelled || performance.now() - drag.lastTime > 80 ? 0 : drag.velocity;
    const next = cancelled ? carouselIndex : projectCarouselIndex(motionRef.current.position, velocity, width, data.videos.length);
    selectVideo(next, velocity);
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!("IntersectionObserver" in window)) {
      queueMicrotask(prewarmYouTubeResources);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      prewarmYouTubeResources();
      observer.disconnect();
    }, { rootMargin: "800px 0px" });

    observer.observe(stage);
    return () => observer.disconnect();
  }, [hasVideos]);

  return (
    <section className="section youtube" id="youtube">
      <div className="youtube-intro" data-reveal>
        <div className="youtube-copy">
          <p className="kicker">Personal project / YouTube</p>
          <h2>I make videos too.</h2>
          <p>I run my own technology channel, creating reviews, hands-on videos and other tech content.</p>
        </div>
      </div>

      {hasVideos ? <div ref={stageRef} className="youtube-video-stage" data-reveal onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <div ref={rowRef} className={hasCarousel ? "youtube-video-row" : "youtube-video-row is-single"} style={{ "--youtube-track-offset": `${-carouselIndex * 100}%` } as CSSProperties} aria-label="Latest long-form YouTube videos">
          {data.videos.map((video, index) => (
            <NativeYouTubePlayer
              key={video.id}
              video={video}
              active={!mobileCarousel || index === carouselIndex}
              onPlayerReady={handlePlayerReady}
              onPlayerStateChange={handlePlayerStateChange}
              onPlayerDispose={handlePlayerDispose}
              shouldSuppressActivation={shouldSuppressActivation}
            />
          ))}
        </div>
      </div> : <p className="portfolio-empty">No videos to show right now.</p>}
      {hasCarousel ? <div className="youtube-navigation" data-reveal aria-label="YouTube showcase navigation">
        <div className="youtube-arrows">
          <button type="button" onClick={() => selectVideo(carouselIndex - 1)} disabled={carouselIndex === 0} aria-label="Previous YouTube video"><CarouselArrow direction="previous" /></button>
          <div className="youtube-pagination" role="status" aria-live="polite" aria-label={`Video ${carouselIndex + 1} of ${videoCount}`}>
            {data.videos.map((video, index) => <span key={video.id} className={carouselIndex === index ? "is-active" : ""} aria-hidden="true" />)}
          </div>
          <button type="button" onClick={() => selectVideo(carouselIndex + 1)} disabled={carouselIndex === videoCount - 1} aria-label="Next YouTube video"><CarouselArrow direction="next" /></button>
        </div>
      </div> : null}
      <a className="button button-primary youtube-cta" data-reveal href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" aria-label="Visit Channel, opens in a new tab">Visit Channel <span aria-hidden="true"><ActionArrow /></span></a>
    </section>
  );
}
