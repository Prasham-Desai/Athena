import Link from 'next/link';
import { ArrowUp } from '@/components/ui/icons';
import { Logo } from '@/components/brand/logo';
import { FooterArt } from '@/components/brand/art';
import { Reveal } from '@/components/ui/reveal';
import { cn } from '@/lib/utils';
import { APP_LINKS, SECTION_LINKS, SHELL } from './content';

/** A footer link: the rose underline grows in on hover, as in the app's footer. */
const FOOTER_LINK =
  'inline-flex min-h-10 items-center bg-[linear-gradient(var(--rose),var(--rose))] bg-[length:0_2px] bg-[position:0_82%] bg-no-repeat text-sm font-semibold text-ink-soft transition-[background-size,color] duration-500 ease-out hover:bg-[length:100%_2px] hover:text-ink';

/**
 * The end of the page, in the same shape as the app's footer: the brand, the
 * way around, and the dawn landscape with the owl on its branch.
 */
export function LandingFooter() {
  return (
    <footer className={cn(SHELL, 'pb-8 pt-16 sm:pb-10 sm:pt-24')}>
      <Reveal className="card overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[linear-gradient(180deg,transparent_30%,color-mix(in_srgb,var(--rose)_10%,transparent))]"
        />

        <div className="relative grid gap-x-10 gap-y-9 px-6 pt-8 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] sm:px-9 sm:pt-10 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1.5fr)] lg:px-12 lg:pt-12">
          <div className="min-w-0 sm:col-span-2 lg:col-span-1">
            <Logo size="md" />
            <p className="display-italic mt-5 max-w-sm text-2xl leading-snug text-ink sm:text-3xl">
              Wisdom in <span className="text-brand">every session</span>.
            </p>
            <p className="mt-3 max-w-sm text-sm text-ink-soft">
              A private study tracker for the BAMS years: the syllabus, the plan for today and the revisions that are
              due, kept in one place.
            </p>
          </div>

          <nav aria-label="Sections of this page" className="min-w-0">
            <p className="eyebrow text-gold-ink">On this page</p>
            <ul className="mt-2.5">
              {SECTION_LINKS.map((link) => (
                <li key={link.id}>
                  <a href={`#${link.id}`} className={FOOTER_LINK}>
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Sections of the app" className="min-w-0">
            <p className="eyebrow text-gold-ink">In the app</p>
            <ul className="mt-2.5 grid grid-cols-2 gap-x-6">
              {APP_LINKS.map((link) => (
                <li key={link.href} className="min-w-0">
                  <Link href={link.href} className={FOOTER_LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* landscape */}
        <div className="relative mt-7 h-32 sm:h-44 lg:h-56 xl:h-64">
          <FooterArt />
        </div>

        <div className="relative flex flex-col gap-x-6 gap-y-1 border-t border-line bg-surface-solid/70 px-6 py-3 text-xs font-semibold text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-9 lg:px-12">
          <span>Athena · MIT License</span>
          <span>Set in Playfair Display &amp; DM Sans</span>
          <a href="#top" className="group/top -ml-1 inline-flex min-h-10 items-center gap-1.5 self-start px-1 transition-colors duration-300 hover:text-ink sm:ml-0 sm:self-auto">
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-500 ease-out group-hover/top:-translate-y-0.5" weight="bold" aria-hidden="true" />
          </a>
        </div>
      </Reveal>
    </footer>
  );
}
