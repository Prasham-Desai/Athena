import Link from 'next/link';
import { ArrowDown, ArrowRight, Leaf, Lock, RotateCcw } from '@/components/ui/icons';
import { FrontispieceArt } from '@/components/brand/art';
import { ProgressRing } from '@/components/shared/progress-ring';
import { cn } from '@/lib/utils';
import { SHELL } from './content';

/**
 * The first screen: what Athena is, in one line and three sentences, the way
 * in, and the owl on its books with a few pieces of the interface floating
 * around it.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title">
      <div
        className={cn(
          SHELL,
          'grid items-center gap-x-10 gap-y-12 pb-12 pt-9 sm:pt-12 lg:min-h-[min(calc(100svh-9.25rem),50rem)] lg:grid-cols-[minmax(0,1.04fr)_minmax(0,1fr)] lg:gap-x-14 lg:py-5',
        )}
      >
        {/* On tablets the page is one column, so the words centre over the drawing. */}
        <div className="min-w-0 md:max-lg:text-center">
          <p className="eyebrow flex animate-rise items-center gap-2 text-gold-ink md:max-lg:justify-center">
            <Leaf className="h-3.5 w-3.5 shrink-0" weight="fill" aria-hidden="true" />
            Your Ayurveda study companion
          </p>

          <h1
            id="hero-title"
            className="display mt-4 animate-rise text-[clamp(2.5rem,1rem+4.7vw,5.4rem)] leading-[1.02] tracking-[-0.02em] text-ink [animation-delay:80ms] sm:mt-5 md:max-lg:text-[clamp(3.6rem,8.4vw,4.8rem)]"
          >
            Wisdom in
            <span className="display-italic text-brand block">every session.</span>
          </h1>

          <p className="mt-5 max-w-[34rem] animate-rise text-lg text-ink-soft [animation-delay:160ms] sm:mt-6 md:max-lg:mx-auto">
            Athena is a private study tracker for the BAMS years. The whole syllabus lives here, subject by subject
            and topic by topic, beside a daily planner, a focus timer, counted revisions and annotated notes.
          </p>

          <div className="mt-7 flex animate-rise flex-wrap items-center gap-x-7 gap-y-4 [animation-delay:240ms] sm:mt-8 md:max-lg:justify-center">
            <Link href="/dashboard" className="btn btn-primary btn-lg">
              Open dashboard
              <ArrowRight className="h-[1.05rem] w-[1.05rem]" weight="bold" aria-hidden="true" />
            </Link>
            <a href="#features" className="link-quiet group/more min-h-10 text-base">
              See what&apos;s inside
              <span aria-hidden="true" className="flex transition-transform duration-500 ease-out group-hover/more:translate-y-0.5">
                <ArrowDown className="h-4 w-4" />
              </span>
            </a>
          </div>

          <p className="mt-7 flex animate-rise items-start gap-2.5 text-left text-sm text-ink-soft [animation-delay:320ms] md:max-lg:justify-center">
            <Lock className="mt-[0.2rem] h-4 w-4 shrink-0 text-rose-ink" weight="fill" aria-hidden="true" />
            <span>A private space. If it is locked, one password takes you straight in.</span>
          </p>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

/** One piece of the interface, drifting gently beside the illustration. */
function Floating({ className, delay, drift, children }: { className: string; delay: string; drift: string; children: React.ReactNode }) {
  return (
    <div className={cn('absolute animate-rise', className, delay)}>
      <div className={cn('motion-safe:animate-float', drift)}>{children}</div>
    </div>
  );
}

/**
 * The frontispiece with three small previews of the app around it. They are
 * illustrations of the interface, not live data, and are hidden from
 * assistive technology together with the art.
 */
function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[24rem] animate-rise [animation-delay:200ms] sm:max-w-[29rem] md:max-w-[33rem] lg:max-w-[min(37rem,calc(100svh-11.75rem))]"
    >
      <div className="relative aspect-square">
        {/* halo: two quiet rings that widen the sun behind the owl */}
        <span className="pointer-events-none absolute inset-[4%] rounded-full border border-line" />
        <span className="pointer-events-none absolute -inset-[5%] hidden rounded-full border border-line opacity-70 lg:block" />

        <FrontispieceArt className="relative" />

        {/* The three previews sit in the quiet corners of the drawing: above the owl's
            right ear, beside its left wing, and under the books. */}

        {/* a focus session */}
        <Floating className="-top-2 right-0 sm:top-[3%] lg:-right-[3%]" delay="[animation-delay:520ms]" drift="">
          <div className="card-jewel rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3">
            <p className="eyebrow flex items-center gap-2 text-white/85">
              <span className="live-dot" />
              Focus session
            </p>
            <p className="figure num mt-1.5 text-2xl text-white sm:text-3xl">25:00</p>
          </div>
        </Floating>

        {/* the daily goal; on the narrowest phones it would cover the owl, so it waits for 360px */}
        <Floating
          className="-left-2 top-[31%] hidden min-[22.5rem]:block sm:-left-[5%] sm:top-[33%]"
          delay="[animation-delay:640ms]"
          drift="[animation-delay:-3s] [animation-duration:8s]"
        >
          <div className="card flex origin-left scale-90 items-center gap-3 rounded-2xl bg-surface-solid/95 py-2 pl-2 pr-4 sm:scale-100 sm:py-2.5 sm:pl-2.5">
            <ProgressRing value={75} size={54} strokeWidth={6} />
            <div className="leading-tight">
              <p className="eyebrow">Daily goal</p>
              <p className="mt-0.5 text-sm font-bold text-ink">
                <span className="num">3h</span> <span className="font-medium text-ink-soft">of 4h</span>
              </p>
            </div>
          </div>
        </Floating>

        {/* a revision that is due */}
        <Floating
          className="bottom-0 right-[3%] sm:right-[5%]"
          delay="[animation-delay:760ms]"
          drift="[animation-delay:-5s] [animation-duration:9s]"
        >
          <div className="card tone-gold flex items-center gap-3 rounded-2xl bg-surface-solid/95 py-2 pl-2 pr-4 sm:py-2.5 sm:pl-2.5">
            <span className="orb orb-sm">
              <RotateCcw weight="bold" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-ink">Revision due</p>
              <p className="mt-0.5 text-xs text-ink-soft">Dravyaguna · today</p>
            </div>
          </div>
        </Floating>
      </div>
    </div>
  );
}
