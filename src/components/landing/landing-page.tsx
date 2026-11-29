import { ClosingCta } from './closing-cta';
import { Comforts } from './comforts';
import { DayTimeline } from './day-timeline';
import { Features } from './features';
import { Hero } from './hero';
import { LandingFooter } from './landing-footer';
import { LandingHeader } from './landing-header';
import { SmoothAnchors } from './smooth-anchors';
import { SubjectGallery } from './subject-gallery';
import { SubjectRibbon } from './subject-ribbon';

/**
 * The public landing page. It is rendered without the app shell, so it brings
 * its own ground (the drifting washes), header, landmarks and footer.
 *
 *   hero → subject ribbon → what's inside → every subject → a day with Athena
 *   → small comforts → closing call to action → footer
 */
export function LandingPage() {
  return (
    <div id="top" className="relative flex min-h-dvh flex-col">
      {/* Soft light behind the page, as in the app */}
      <div className="wash" aria-hidden="true"><i /><i /><i /></div>

      <SmoothAnchors />

      <a
        href="#main"
        className="btn btn-ink fixed left-4 top-4 z-[var(--z-toast)] -translate-y-24 focus-visible:translate-y-0"
      >
        Skip to content
      </a>

      <LandingHeader />

      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Hero />
        <SubjectRibbon />
        <Features />
        <SubjectGallery />
        <DayTimeline />
        <Comforts />
        <ClosingCta />
      </main>

      <LandingFooter />
    </div>
  );
}
