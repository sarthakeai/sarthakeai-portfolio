/* eslint-disable @next/next/no-img-element -- Reuses optimized portfolio poster assets. */

import { ActionArrow } from "./ActionArrow";
import type { CaseStudy } from "./case-study-data";

export function WorkShortFormCard({ study }: { study: CaseStudy }) {
  const displayTitle = "Short-Form Edits";

  return (
    <>
      <article className="work-index-card" data-work-reveal="card">
        <a href="/work/shorts" className="work-index-media" aria-label={`View ${displayTitle}`}>
          <div className="project-preview project-preview-triptych work-index-short-form-preview">
            {study.media.slice(0, 3).map((item, index) => (
              <figure key={item.id}>
                <img src={item.poster} alt={`${item.title} - short-form video edit by Sarthak Sharma`} width={item.width} height={item.height} loading="eager" fetchPriority={index === 0 ? "high" : "auto"} decoding="async" />
              </figure>
            ))}
          </div>
        </a>
        <div className="work-index-caption">
          <p className="work-index-meta">{study.client}</p>
          <div className="work-index-caption-row">
            <h2><a href="/work/shorts">{displayTitle}</a></h2>
            <a href="/work/shorts" className="work-index-link" aria-label={`View ${displayTitle}`}>View project <span aria-hidden="true"><ActionArrow /></span></a>
          </div>
        </div>
      </article>
    </>
  );
}
