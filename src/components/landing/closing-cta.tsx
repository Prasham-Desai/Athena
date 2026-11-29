import Link from 'next/link';
import { ArrowRight } from '@/components/ui/icons';
import { OwlArt } from '@/components/brand/art';
import { Reveal } from '@/components/ui/reveal';
import { SHELL } from './content';

/** The closing call to action: the page's one jewel, with the owl waiting. */
export function ClosingCta() {
  return (
    <section aria-labelledby="cta-title" className="pt-24 sm:pt-32">
      <div className={SHELL}>
        <Reveal className="card-jewel">
          <div className="grid items-center gap-x-10 gap-y-2 px-6 pb-9 pt-7 sm:px-10 sm:py-12 md:grid-cols-[minmax(0,1fr)_auto] lg:px-16 lg:py-16">
            <div className="min-w-0">
              <p className="eyebrow text-white/80">Athena</p>
              <h2 id="cta-title" className="display mt-3 text-[clamp(2.3rem,1.4rem+3.2vw,4.2rem)] leading-[1.04] text-white">
                Ready <span className="display-italic inline-block">when you are.</span>
              </h2>
              <p className="mt-4 max-w-lg text-lg text-white/90">
                The syllabus, today&apos;s plan and the revisions that are due are all on the dashboard.
              </p>
              <Link href="/dashboard" className="btn btn-white btn-lg mt-8">
                Open dashboard
                <ArrowRight className="h-[1.05rem] w-[1.05rem]" weight="bold" aria-hidden="true" />
              </Link>
            </div>

            {/* The jewel is the same in both themes, so the owl on it keeps its daylight colours. */}
            <div
              aria-hidden="true"
              className="landing-art-day relative order-first mx-auto w-36 sm:w-48 md:order-none md:w-56 lg:w-72"
            >
              <span className="absolute inset-[6%] rounded-full bg-white/10" />
              <OwlArt className="relative motion-safe:animate-float" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
