"use client";

/* eslint-disable @next/next/no-img-element -- Static WebP posters are pre-sized and optimized for this project. */
/* eslint-disable jsx-a11y/media-has-caption -- Supplied portfolio previews use their source/open captions; separate timed-text files were not provided. */

import { ActionArrow } from "./ActionArrow";
import { useCallback, useEffect, useRef, useState } from "react";
import { activateMedia, MEDIA_PLAYBACK_EVENT, stopAllMedia, stopMediaWithin, type MediaPlaybackEvent } from "./media-playback";
import { lockDocumentScroll } from "./document-scroll-lock";
import { categories, projects, selectedShortFormMedia, shortFormProjectCopy, type Project, type ProjectMedia } from "./portfolio-data";
import { NativePortfolioVideo } from "./NativePortfolioVideo";
import { ShortFormProjectViewer } from "./ShortFormProjectViewer";
import { ShortsProjectLink } from "./ShortsNavigation";
import { ModalCloseButton } from "./ModalCloseButton";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => void;
};

function getYouTubeId(url?: string) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    if (parsed.hostname.endsWith("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) return parsed.pathname.split("/")[2] ?? null;
      return parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

function PosterImage({ media, alt, sizes, priority = false, fadeIn = false }: { media: ProjectMedia; alt: string; sizes: string; priority?: boolean; fadeIn?: boolean }) {
  const sources = [media.poster, ...(media.posterFallbacks ?? [])];
  const [sourceIndex, setSourceIndex] = useState(0);
  const [loaded, setLoaded] = useState(true);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const image = imageRef.current;
    if (!image) return;
    setLoaded(image.complete ? image.naturalWidth > 0 : false);
  }, [sourceIndex]);

  return (
    <img
      ref={imageRef}
      src={sources[sourceIndex]}
      alt={alt}
      className={fadeIn ? `poster-fade ${loaded ? "is-loaded" : "is-loading"}` : undefined}
      width={media.width}
      height={media.height}
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => {
        setSourceIndex((index) => {
          if (index >= sources.length - 1) {
            setLoaded(true);
            return index;
          }
          setLoaded(false);
          return index + 1;
        });
      }}
    />
  );
}

function PortfolioVideo({ media, projectLabel, ratio }: { media: ProjectMedia; projectLabel: string; ratio: Project["ratio"] }) {
  const [started, setStarted] = useState(false);
  const youtubeId = getYouTubeId(media.externalUrl);

  useEffect(() => {
    const onPlaybackChange = (event: Event) => {
      const { activeId } = (event as MediaPlaybackEvent).detail;
      if (activeId === media.id) return;
      if (youtubeId) setStarted(false);
    };

    window.addEventListener(MEDIA_PLAYBACK_EVENT, onPlaybackChange);
    return () => {
      window.removeEventListener(MEDIA_PLAYBACK_EVENT, onPlaybackChange);
    };
  }, [media.id, youtubeId]);

  const startPlayback = () => {
    activateMedia(media.id);
    setStarted(true);
  };

  if (youtubeId) {
    if (!started) {
      return (
        <div className={`video-modal-poster video-modal-poster-${ratio}`}>
          <PosterImage media={media} alt={`${media.title} - ${projectLabel}`} sizes="(max-width: 50rem) calc(100vw - 3rem), 64rem" />
          <button type="button" onClick={startPlayback} aria-label={`Play ${media.title} - ${projectLabel} inside this website`}>
            <span aria-hidden="true" />
          </button>
        </div>
      );
    }

    return (
      <div className="video-modal-youtube">
        <iframe
          data-media-player="youtube"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`}
          title={`${media.title} - ${projectLabel}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  if (media.externalUrl) {
    return (
      <a className={`video-modal-external video-modal-external-${ratio}`} href={media.externalUrl} target="_blank" rel="noopener noreferrer" aria-label={`Watch ${media.title} - ${projectLabel}, opens in a new tab`}>
        <PosterImage media={media} alt={`${media.title} - ${projectLabel}`} sizes="(max-width: 50rem) calc(100vw - 3rem), 64rem" />
        <span>Watch project <b aria-hidden="true"><ActionArrow /></b></span>
      </a>
    );
  }

  if (!media.videoUrl) {
    return <img className="video-modal-still" src={media.poster} alt={`${media.title} - ${projectLabel}`} width={media.width} height={media.height} loading="lazy" decoding="async" />;
  }

  return (
    <NativePortfolioVideo
      id={media.id}
      title={`${media.title} - ${projectLabel}`}
      src={media.videoUrl}
      poster={media.poster}
    />
  );
}

const modalPricing = (id: string) =>
  id === "youtube-long-form"
    ? ["/pricing/long-form", "See YouTube pricing"]
    : id === "podcast-interview"
      ? ["/pricing/long-form", "See podcast pricing"]
      : id === "21st-capital-introduction"
        ? ["/pricing/brand-motion", "See brand intro pricing"]
        : id === "motion-brand-animation"
          ? ["/pricing/brand-motion", "See 2D motion pricing"]
          : ["/pricing", "See pricing"];

const categoryHeadings: Record<string, string> = {
  "Short-form video": "Short-form video.",
  "YouTube long-form": "YouTube long-form.",
  "Brand introductions": "Brand introductions.",
  "Motion & brand animation": "Motion & brand animation.",
  "Podcasts & interviews": "Podcasts & interviews.",
};

const categoryLabels: Record<string, { full: string; compact: string }> = {
  "All": { full: "All", compact: "All" },
  "Short-form video": { full: "Short-form video", compact: "Short-form" },
  "YouTube long-form": { full: "YouTube long-form", compact: "YouTube" },
  "Brand introductions": { full: "Brand introductions", compact: "Brand" },
  "Motion & brand animation": { full: "Motion & brand animation", compact: "Motion" },
  "Podcasts & interviews": { full: "Podcasts & interviews", compact: "Podcasts" },
};

function ShortPreviewCard({
  media,
  reveal,
  project,
  onOpen,
}: {
  media: ProjectMedia;
  reveal: boolean;
  project: Project;
  onOpen: (trigger: HTMLElement) => void;
}) {
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const onPlaybackChange = (event: Event) => {
      const { activeId } = (event as MediaPlaybackEvent).detail;
      if (activeId === media.id) return;
      videoRef.current?.pause();
    };

    window.addEventListener(MEDIA_PLAYBACK_EVENT, onPlaybackChange);
    return () => window.removeEventListener(MEDIA_PLAYBACK_EVENT, onPlaybackChange);
  }, [media.id]);

  useEffect(() => {
    if (!isPlaying || !media.videoUrl) return;
    const video = videoRef.current;
    if (!video) return;
    activateMedia(media.id, video);
    void video.play().catch(() => setIsPlaying(false));
  }, [isPlaying, media.id, media.videoUrl]);

  const togglePlayback = (trigger: HTMLButtonElement) => {
    if (!media.videoUrl) {
      onOpen(trigger);
      return;
    }
    if (isPlaying) {
      videoRef.current?.pause();
      return;
    }
    setHasStarted(true);
    setIsPlaying(true);
  };

  return (
    <div
      className={`short-card${isPlaying ? " is-playing" : ""}`}
      data-reveal={reveal ? "" : undefined}
    >
      <button className="short-card-open" type="button" onClick={(event) => { event.stopPropagation(); onOpen(event.currentTarget); }} aria-label={`View ${media.title} - ${project.client ?? project.title}`}>
        <figure>
          <PosterImage media={media} alt={`${media.title} - short-form video edit by Sarthak Sharma`} sizes="(max-width: 42rem) 45vw, (max-width: 64rem) 30vw, 18vw" />
          {hasStarted && media.videoUrl ? (
            <video ref={videoRef} playsInline preload="none" poster={media.poster} aria-hidden="true" onPlay={(event) => { activateMedia(media.id, event.currentTarget); setIsPlaying(true); }} onPause={() => setIsPlaying(false)} onEnded={() => setIsPlaying(false)}>
              <source src={media.videoUrl} type="video/mp4" />
            </video>
          ) : null}
        </figure>
      </button>
      <button className="short-card-control" type="button" aria-pressed={isPlaying} aria-label={`${isPlaying ? "Pause" : "Play"} ${media.title}`} onClick={(event) => togglePlayback(event.currentTarget)}>
        <span aria-hidden="true" />
      </button>
    </div>
  );
}

function EditorialProjectCard({
  project,
  priority,
  onOpen,
  previewCount = 1,
  mediaOnly = false,
  className,
}: {
  project: Project;
  priority: boolean;
  onOpen: (trigger: HTMLElement) => void;
  previewCount?: number;
  mediaOnly?: boolean;
  className?: string;
}) {
  const previewMedia = (project.media ?? []).slice(0, previewCount);
  const hasPreviewMedia = previewMedia.length > 0;
  const isXiaomiProject = project.id === "youtube-long-form";
  const showMobileProjectCta = project.id === "short-form-video" || isXiaomiProject;
  const hideCardProjectLink = project.id === "youtube-long-form" || project.id === "podcast-interview";
  const hideProjectOverlay = mediaOnly && !showMobileProjectCta;

  return (
    <article data-project-id={project.id} data-reveal className={`project editorial-project-card${className ? ` ${className}` : ""}`} style={{ viewTransitionName: `project-${project.id}` }}>
      <div className={`project-visual ${project.tone}${hasPreviewMedia ? " has-media" : ""}`}>
        {hasPreviewMedia ? (
          <div className={`project-preview ${previewMedia.length > 1 ? "project-preview-triptych" : "project-preview-single"}`}>
            {previewMedia.map((media) => (
              <figure className={isXiaomiProject ? "xiaomi-thumbnail-shell" : undefined} key={media.id}>
                <PosterImage media={media} alt={`${media.title} - ${project.client ?? project.title}`} sizes={previewMedia.length > 1 ? "(max-width: 42rem) calc((100vw - 3rem) / 3), 14rem" : "(max-width: 50rem) calc(100vw - 2.5rem), (max-width: 92rem) 45vw, 42rem"} priority={priority} fadeIn={isXiaomiProject} />
              </figure>
            ))}
          </div>
        ) : <div className="project-art" aria-label={`${project.title} visual`}><strong>{project.artLabel}</strong></div>}
        {project.id === "short-form-video" ? <ShortsProjectLink className="project-open project-open-mobile-cta" aria-label={`View details for ${project.title}`}>
          <span>View <b aria-hidden="true"><ActionArrow /></b></span>
        </ShortsProjectLink> : <button className={`project-open${showMobileProjectCta ? " project-open-mobile-cta" : ""}${hideProjectOverlay ? " project-open-media-only" : ""}`} type="button" onClick={(event) => onOpen(event.currentTarget)} aria-label={`View details for ${project.title}`}>
          {!hideProjectOverlay ? <span>View <b aria-hidden="true"><ActionArrow /></b></span> : null}
        </button>}
      </div>
      <div className="project-info">
        <div className="project-copy">
          <h3>{project.id === "short-form-video" ? <ShortsProjectLink>{project.title}</ShortsProjectLink> : project.caseStudySlug ? <a href={`/work/${project.caseStudySlug}`}>{project.title}</a> : project.title}</h3>
          <p>{project.description}</p>
          {project.roles.length > 0 ? <div className="project-role">
            <span className="project-label">My role</span>
            <ul aria-label={`Roles for ${project.title}`}>{project.roles.map((role) => <li key={role}>{role}</li>)}</ul>
          </div> : null}
          {!hideCardProjectLink && project.externalUrl ? <a className="project-external-link" href={project.externalUrl} target="_blank" rel="noopener noreferrer">Watch project <span aria-hidden="true"><ActionArrow /></span></a> : null}
        </div>
        {project.result ? <div className="project-result"><strong>{project.result.value}</strong><span>{project.result.label}</span></div> : null}
      </div>
    </article>
  );
}

export function PortfolioGrid() {
  const [active, setActive] = useState("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [shortFormViewerOpen, setShortFormViewerOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const shortFormReturnFocusRef = useRef<HTMLElement | null>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const filterButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const filterReadyRef = useRef(false);
  const shortProjects = projects.filter((project) => project.category === "Short-form video");
  const shortBase = shortProjects[0];
  const shortMedia = selectedShortFormMedia;
  const shortFormProject: Project | null = shortBase && shortMedia.length > 0 ? {
    ...shortBase,
    id: "short-form-video",
    title: shortFormProjectCopy.title,
    client: "Swan Bitcoin + Roxom",
    category: "Short-form video",
    contentType: "Short-form social video",
    description: shortFormProjectCopy.description,
    roles: [...new Set(shortProjects.flatMap((project) => project.roles))],
    media: shortMedia,
    caseStudySlug: "shorts",
  } : null;
  const mobileShortMedia = shortMedia;
  const mobileShortFormProject: Project | null = shortFormProject ? {
    ...shortFormProject,
    roles: ["Editing", "Captions", "Motion Graphics", "Sound Design"],
    media: mobileShortMedia,
  } : null;
  const nonShortProjects = projects.filter((project) => project.category !== "Short-form video");
  const visibleNonShort = active === "All" ? nonShortProjects : nonShortProjects.filter((project) => project.category === active);
  const showShortForm = active === "All" || active === "Short-form video";
  const visibleCategories = new Set(visibleNonShort.map((project) => project.category));
  if (showShortForm && shortFormProject) visibleCategories.add(shortFormProject.category);
  const visibleCategoryCount = visibleCategories.size;
  const workStatus = visibleCategoryCount > 0
    ? `Showing ${visibleCategoryCount} portfolio ${visibleCategoryCount === 1 ? "category" : "categories"}.`
    : active === "All" ? "No projects to show right now." : "No projects in this category right now.";
  const shortInitialCount = 6;

  useEffect(() => {
    if (!filterReadyRef.current) {
      filterReadyRef.current = true;
      return;
    }
    const button = filterButtonRefs.current[active];
    const filters = filtersRef.current;
    if (!button || !filters) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = button.offsetLeft - (filters.clientWidth - button.offsetWidth) / 2;
    filters.scrollTo({ left: Math.max(0, left), behavior: reducedMotion ? "auto" : "smooth" });
  }, [active]);

  const selectCategory = (category: string) => {
    if (category === active) return;
    stopAllMedia();
    const update = () => {
      setActive(category);
    };
    const transition = (document as ViewTransitionDocument).startViewTransition;
    if (transition) transition.call(document, update);
    else update();
  };

  const openProject = (project: Project, trigger: HTMLElement) => {
    stopAllMedia();
    returnFocusRef.current = trigger;
    setSelectedProject(project);
  };

  const openShortFormProject = (trigger: HTMLElement) => {
    stopAllMedia();
    shortFormReturnFocusRef.current = trigger;
    setShortFormViewerOpen(true);
  };

  const closeShortFormProject = useCallback(() => setShortFormViewerOpen(false), []);
  const restoreShortFormFocus = useCallback(() => shortFormReturnFocusRef.current?.focus({ preventScroll: true }), []);

  const closeProject = () => {
    stopMediaWithin(dialogRef.current);
    stopAllMedia();
    setSelectedProject(null);
  };

  useEffect(() => {
    if (!selectedProject) return;
    const dialog = dialogRef.current;
    const unlockDocumentScroll = lockDocumentScroll();
    const focusableElements = () => Array.from(dialog?.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), video[controls], iframe, [tabindex]:not([tabindex='-1'])") ?? []);
    requestAnimationFrame(() => closeButtonRef.current?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeProject();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusableElements();
      const first = items[0];
      const last = items.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      stopMediaWithin(dialog);
      stopAllMedia();
      unlockDocumentScroll();
      document.removeEventListener("keydown", onKeyDown);
      returnFocusRef.current?.focus({ preventScroll: true });
    };
  }, [selectedProject]);

  return (
    <>
      <div ref={filtersRef} className="filters" data-reveal role="group" aria-label="Filter selected work">
        {categories.map((category) => (
          <button ref={(button) => { filterButtonRefs.current[category] = button; }} key={category} type="button" aria-label={category} aria-pressed={active === category} aria-controls="project-grid" className={active === category ? "active" : ""} onClick={() => selectCategory(category)}>
            <span className="filter-label-full">{categoryLabels[category].full}</span>
            <span className="filter-label-compact" aria-hidden="true">{categoryLabels[category].compact}</span>
          </button>
        ))}
      </div>
      <p className={visibleCategoryCount > 0 ? "sr-only" : "portfolio-empty"} aria-live="polite">{workStatus}</p>
      <div className="portfolio-sections" id="project-grid">
        {showShortForm && shortFormProject ? (
          <section className="portfolio-category-section short-form-section" id="short-form-section" aria-labelledby="short-form-heading">
            <h3 className="portfolio-category-heading" id="short-form-heading" data-reveal><ShortsProjectLink>{categoryHeadings["Short-form video"]}</ShortsProjectLink></h3>
            {mobileShortFormProject ? (
              <div className="short-form-mobile-content">
                <EditorialProjectCard
                  project={mobileShortFormProject}
                  priority={false}
                  previewCount={3}
                  mediaOnly
                  className="mobile-short-project-card"
                  onOpen={openShortFormProject}
                />
              </div>
            ) : null}
            <div className="short-form-desktop-content">
                <div className="shorts-grid" id="short-form-grid" aria-label="Short-form video gallery">
                  {shortMedia.slice(0, shortInitialCount).map((media) => (
                    <ShortPreviewCard key={media.id} media={media} reveal project={shortFormProject} onOpen={openShortFormProject} />
                  ))}
                </div>
                {shortMedia.length > 10 ? (
                  <button className="button button-secondary shorts-see-more" data-reveal type="button" aria-haspopup="dialog" onClick={(event) => openShortFormProject(event.currentTarget)}>
                    See more
                  </button>
                ) : null}
            </div>
          </section>
        ) : null}
        {visibleNonShort.length ? (
          <div className={`nonshort-category-grid${visibleNonShort.length === 1 ? " is-single" : ""}`}>
            {visibleNonShort.map((project) => (
              <section className={`portfolio-category-section nonshort-category-section nonshort-category-${project.id}`} key={project.id} aria-labelledby={`${project.id}-heading`}>
                <h3 className="portfolio-category-heading" id={`${project.id}-heading`} data-reveal>{categoryHeadings[project.category]}</h3>
                <EditorialProjectCard project={project} priority={false} onOpen={(trigger) => openProject(project, trigger)} />
              </section>
            ))}
          </div>
        ) : null}
      </div>

      <ShortFormProjectViewer open={shortFormViewerOpen} onClose={closeShortFormProject} onRestoreFocus={restoreShortFormFocus} />

      {selectedProject ? (
        <div className="video-modal" data-project={selectedProject.id} role="dialog" aria-modal="true" aria-labelledby="video-modal-title" aria-describedby="video-modal-description" onPointerDown={(event) => { if (event.target === event.currentTarget) closeProject(); }}>
          <div ref={dialogRef} className="video-modal-inner" data-lenis-prevent>
            <div className="video-modal-head">
              <div>
                {selectedProject.client || selectedProject.contentType ? <div className="project-eyebrow">{selectedProject.client ? <span>{selectedProject.client}</span> : null}{selectedProject.client && selectedProject.contentType ? <span className="project-eyebrow-separator" aria-hidden="true">·</span> : null}{selectedProject.contentType ? <span>{selectedProject.contentType}</span> : null}</div> : null}
                <h2 id="video-modal-title">{selectedProject.title}</h2>
                <p id="video-modal-description">{selectedProject.description}</p>
              </div>
              <ModalCloseButton ref={closeButtonRef} onClick={closeProject} aria-label="Close project details" />
            </div>
            {selectedProject.media?.length ? (
              <div className={`video-modal-media video-modal-media-${selectedProject.ratio}`}>
                {selectedProject.media.map((media) => (
                  <figure key={media.id}>
                    <PortfolioVideo media={media} projectLabel={selectedProject.client ?? selectedProject.title} ratio={selectedProject.ratio} />
                    <figcaption>{media.title}</figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <div className={`video-modal-art ${selectedProject.tone}`} aria-hidden="true"><strong>{selectedProject.artLabel}</strong></div>
            )}
            {selectedProject.roles.length > 0 || selectedProject.result ? <div className="video-modal-details">
              {selectedProject.roles.length > 0 ? <div className="project-role video-modal-role">
                <span className="project-label">My role</span>
                <ul>{selectedProject.roles.map((role) => <li key={role}>{role}</li>)}</ul>
              </div> : null}
              {selectedProject.result ? <div className="project-result"><strong>{selectedProject.result.value}</strong><span>{selectedProject.result.label}</span></div> : null}
            </div> : null}
            <div className="video-modal-actions">
              {selectedProject.externalUrl ? <a className="text-link" href={selectedProject.externalUrl} target="_blank" rel="noopener noreferrer">{getYouTubeId(selectedProject.externalUrl) ? "Watch on YouTube" : "Watch project"} <span aria-hidden="true"><ActionArrow /></span></a> : null}
              {(() => {
                const [href, label] = modalPricing(selectedProject.id);
                return <a className="video-modal-pricing-link" href={href}>{label} <span aria-hidden="true"><ActionArrow /></span></a>;
              })()}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
