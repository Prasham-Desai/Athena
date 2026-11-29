'use client';

import Link from 'next/link';
import { LayoutGroup, motion } from 'framer-motion';
import { ArrowRight } from '@/components/ui/icons';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';
import { SECTION_LINKS } from './content';
import { useActiveSection, useHeaderScroll } from './use-page-scroll';

const SPRING = { type: 'spring', stiffness: 380, damping: 34, mass: 0.9 } as const;
const SECTION_IDS = SECTION_LINKS.map((link) => link.id);

/**
 * The floating bar of the landing page, in the same shape as the app header:
 * the logo, an inset track of links to this page's sections (the one being
 * read is raised), and the way into the app. It slides away on scroll down
 * and returns on scroll up. Phones get the logo and the button only.
 */
export function LandingHeader() {
  const { hidden, scrolled } = useHeaderScroll();
  const active = useActiveSection(SECTION_IDS);

  return (
    <header
      className={cn(
        'sticky top-0 z-[var(--z-navigation)] px-3 pt-3 transition-transform duration-500 ease-out will-change-transform sm:px-5 lg:px-8',
        // Keyboard focus inside the header always brings it back.
        hidden && '-translate-y-[calc(100%+0.75rem)] focus-within:translate-y-0',
      )}
    >
      <div
        className={cn(
          'relative mx-auto flex w-full max-w-[87.5rem] items-center gap-2 rounded-full border pl-2.5 pr-2 backdrop-blur-xl transition-[height,background-color,border-color,box-shadow] duration-500 ease-out sm:gap-3',
          scrolled
            ? 'h-14 border-line bg-surface-solid/90 shadow-[0_22px_44px_-22px_rgba(var(--shadow-rgb),0.6)]'
            : 'h-[3.75rem] border-[var(--surface-border)] bg-surface shadow-[var(--shadow-card)]',
        )}
      >
        {/* A hairline of the brand gradient along the top edge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-[image:var(--grad-brand)] opacity-60 [mask-image:linear-gradient(90deg,transparent,#000_22%,#000_78%,transparent)]"
        />

        <a
          href="#top"
          aria-label="Athena, back to the top"
          className="flex min-h-10 shrink-0 items-center rounded-full pr-2 transition-transform duration-300 ease-out hover:-rotate-2 hover:scale-[1.03]"
        >
          <Logo size="sm" />
        </a>

        <nav aria-label="On this page" className="mx-auto hidden min-w-0 md:block">
          <LayoutGroup id="landing-nav">
            <ul className="flex w-max items-center gap-0.5 rounded-full bg-well p-1 ring-1 ring-inset ring-line">
              {SECTION_LINKS.map((link, index) => {
                const current = active === link.id;
                return (
                  // The last link waits for a little more room.
                  <li key={link.id} className={cn(index === SECTION_LINKS.length - 1 && 'hidden lg:block')}>
                    <a
                      href={`#${link.id}`}
                      aria-current={current ? 'location' : undefined}
                      className={cn(
                        'relative flex h-9 select-none items-center whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors duration-300 [@media(pointer:coarse)]:h-10',
                        current ? 'text-ink' : 'text-ink-soft hover:text-ink',
                      )}
                    >
                      {current && (
                        <motion.span
                          layoutId="landing-nav-current"
                          className="absolute inset-0 rounded-full bg-surface-solid shadow-[0_4px_12px_-6px_rgba(var(--shadow-rgb),0.45)]"
                          transition={SPRING}
                        />
                      )}
                      <span className="relative z-10">{link.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </nav>

        <div className="ml-auto flex shrink-0 items-center md:ml-0">
          <Link
            href="/dashboard"
            className="btn btn-primary max-[25.99rem]:min-h-10 max-[25.99rem]:px-3.5 max-[25.99rem]:text-xs"
          >
            Open dashboard
            <ArrowRight className="hidden h-4 w-4 min-[26rem]:block" weight="bold" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
