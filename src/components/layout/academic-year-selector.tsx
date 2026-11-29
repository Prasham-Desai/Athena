'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { usePathname, useRouter } from 'next/navigation';
import { useAcademicYearStore } from '@/store/academic-year-store';
import { Check, ChevronDown, GraduationCap, Loader2 } from '@/components/ui/icons';
import { cn } from '@/lib/utils';
import { subjectListHref } from '@/lib/routes';
import type { AcademicYear } from '@/types';

const ORDINALS = ['1st', '2nd', '3rd', '4th', '5th', '6th'];

/** Short badge for a year: 1st, 2nd, 3rd… */
export function yearOrdinal(year: Pick<AcademicYear, 'order_index'> | null | undefined): string {
  if (!year) return '';
  return ORDINALS[Math.max(0, (year.order_index || 1) - 1)] ?? `${year.order_index}th`;
}

function useAcademicYearSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const activeYearId = useAcademicYearStore((state) => state.activeYearId);
  const setActiveYearId = useAcademicYearStore((state) => state.setActiveYearId);

  return async (yearId: string) => {
    if (yearId === activeYearId) return;
    const leavingSubjectDetail = /^\/(?:subjects|revisions)\/[^/]+(?:\/.*)?$/.test(pathname);
    if (leavingSubjectDetail) {
      router.replace(subjectListHref());
    }
    await setActiveYearId(yearId);
  };
}

function useOrderedYears() {
  const years = useAcademicYearStore((state) => state.years);
  return [...years].sort((left, right) => left.order_index - right.order_index);
}

/**
 * Header control: shows the active academic year and opens a menu to switch.
 */
export function AcademicYearMenu() {
  const { activeYearId, isLoading, isSwitching } = useAcademicYearStore();
  const years = useOrderedYears();
  const switchYear = useAcademicYearSwitch();
  const activeYear = years.find((year) => year.id === activeYearId) || years[0];

  if (!activeYear) return null;
  const busy = isLoading || isSwitching;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        disabled={isSwitching}
        aria-label={`Academic year: ${activeYear.name}. Change year`}
        className="group/year flex h-10 min-w-0 items-center gap-2 rounded-full border border-line bg-surface-solid pl-3 pr-2.5 text-sm font-semibold text-ink transition-colors hover:border-line-strong disabled:opacity-60 data-[state=open]:border-line-strong"
      >
        {busy ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-rose-ink" />
        ) : (
          <GraduationCap className="h-4 w-4 shrink-0 text-rose-ink" weight="fill" />
        )}
        <span className="truncate">
          <span className="sm:hidden">{yearOrdinal(activeYear)} Year</span>
          <span className="hidden sm:inline">{activeYear.name}</span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform duration-300 group-data-[state=open]/year:rotate-180" weight="bold" />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={10}
          className="popover z-[var(--z-popover)] min-w-[13.5rem] p-1.5 data-[state=closed]:animate-overlay-out data-[state=open]:animate-dialog-in"
        >
          <DropdownMenu.Label className="eyebrow px-3 pb-1.5 pt-2">Under Graduate (UG)</DropdownMenu.Label>
          {years.map((year) => {
            const isActive = year.id === activeYearId;
            return (
              <DropdownMenu.Item
                key={year.id}
                onSelect={() => void switchYear(year.id)}
                className={cn('menu-item cursor-pointer', isActive && 'bg-well')}
              >
                <span
                  className={cn(
                    'flex h-7 w-9 shrink-0 items-center justify-center rounded-full text-2xs font-bold',
                    isActive ? 'bg-brand' : 'bg-well text-ink-soft',
                  )}
                  aria-hidden="true"
                >
                  {yearOrdinal(year)}
                </span>
                <span className="min-w-0 flex-1 truncate">{year.name}</span>
                {isActive && <Check className="h-4 w-4 shrink-0 text-rose-ink" weight="bold" aria-label="Current year" />}
              </DropdownMenu.Item>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/**
 * Year list for the "More" sheet on phones and tablets.
 */
export function AcademicYearNavSection({ onSwitched }: { onSwitched?: () => void }) {
  const { activeYearId, isLoading, isSwitching } = useAcademicYearStore();
  const years = useOrderedYears();
  const switchYear = useAcademicYearSwitch();

  return (
    <div role="group" aria-label="Under Graduate (UG)">
      <p className="eyebrow px-3 pb-2">Under Graduate (UG)</p>
      <ul className="grid gap-1.5 sm:grid-cols-3">
        {years.map((year) => {
          const isActive = activeYearId === year.id;
          const busy = (isLoading || isSwitching) && isActive;
          return (
            <li key={year.id}>
              <button
                type="button"
                onClick={() => {
                  void switchYear(year.id);
                  onSwitched?.();
                }}
                disabled={isSwitching}
                aria-pressed={isActive}
                className={cn(
                  'flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-semibold transition-colors',
                  isActive ? 'bg-well text-ink' : 'text-ink-soft active:bg-well',
                )}
              >
                <span
                  className={cn(
                    'flex h-7 w-9 shrink-0 items-center justify-center rounded-full text-2xs font-bold',
                    isActive ? 'bg-brand' : 'bg-well text-ink-soft',
                  )}
                  aria-hidden="true"
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : yearOrdinal(year)}
                </span>
                <span className="min-w-0 flex-1 truncate">{year.name}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The active year's name, e.g. "Third Year", for page eyebrows. */
export function useActiveYearLabel(): string {
  const { years, activeYearId } = useAcademicYearStore();
  return years.find((entry) => entry.id === activeYearId)?.name ?? '';
}
