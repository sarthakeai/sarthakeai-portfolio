import Link from "next/link";
import { ActionArrow } from "./ActionArrow";
import { PageFrame } from "./PageFrame";

export default function NotFound() {
  return (
    <PageFrame>
      <section className="standalone-page not-found-page" id="top" aria-labelledby="not-found-title">
        <header className="standalone-page-header">
          <p className="kicker">404 · Page not found</p>
          <h1 id="not-found-title">This page isn’t on the timeline.</h1>
          <p className="standalone-page-lede">
            The link may be outdated or mistyped. Head back to the portfolio or browse selected video editing work.
          </p>
          <div className="not-found-actions">
            <Link className="button button-primary" href="/">
              Back to home <span aria-hidden="true"><ActionArrow direction="left" /></span>
            </Link>
            <Link className="button button-secondary" href="/work">
              See selected work <span aria-hidden="true"><ActionArrow /></span>
            </Link>
          </div>
        </header>
      </section>
    </PageFrame>
  );
}
