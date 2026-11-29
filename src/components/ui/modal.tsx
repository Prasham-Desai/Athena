'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { X } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-xl',
  lg: 'sm:max-w-3xl',
  xl: 'sm:max-w-5xl',
} as const;

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Visible heading; also the dialog's accessible name. */
  title: React.ReactNode;
  /** Optional supporting line under the title. */
  description?: React.ReactNode;
  /** Small label above the title, e.g. "New task". */
  eyebrow?: React.ReactNode;
  /** Action row pinned to the bottom of the dialog (cancel first, primary last). */
  footer?: React.ReactNode;
  size?: keyof typeof SIZES;
  /** Set false when the dialog must be answered (no outside click / Escape). */
  dismissible?: boolean;
  className?: string;
  bodyClassName?: string;
  /** Element to portal into. Use when the dialog must appear inside a fullscreen element. */
  container?: HTMLElement | null;
  children?: React.ReactNode;
}

/**
 * The one dialog shell for the app.
 * Centred on tablet/desktop, a bottom sheet on phones. Focus is trapped,
 * Escape and the backdrop close it, and the page behind does not scroll.
 * The body scrolls on its own, so long forms never push the actions off screen.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  eyebrow,
  footer,
  size = 'md',
  dismissible = true,
  className,
  bodyClassName,
  container,
  children,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal container={container ?? undefined}>
        <Dialog.Overlay className="overlay data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Dialog.Content
          onPointerDownOutside={(event) => { if (!dismissible) event.preventDefault(); }}
          onEscapeKeyDown={(event) => { if (!dismissible) event.preventDefault(); }}
          className={cn(
            'dialog fixed z-[var(--z-modal)] flex max-h-[92dvh] w-full flex-col outline-none',
            // Phone: bottom sheet
            'inset-x-0 bottom-0 rounded-b-none border-b-0 pb-safe',
            'data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in',
            // Tablet and up: centred
            'sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[86dvh] sm:w-[calc(100vw-3rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-4xl)] sm:border-b sm:pb-0',
            'sm:data-[state=closed]:animate-dialog-out sm:data-[state=open]:animate-dialog-in',
            SIZES[size],
            className,
          )}
        >
          {/* Grab handle hint on phones */}
          <span aria-hidden="true" className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-line-strong sm:hidden" />

          <header className="flex shrink-0 items-start justify-between gap-4 px-5 pb-4 pt-4 sm:px-7 sm:pt-6">
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow mb-1.5 text-gold-ink">{eyebrow}</p>}
              <Dialog.Title className="display text-2xl text-ink wrap-anywhere sm:text-3xl">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-2 text-sm text-ink-soft">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{typeof title === 'string' ? title : 'Dialog'}</Dialog.Description>
              )}
            </div>
            {dismissible && (
              <Dialog.Close className="btn btn-ghost btn-icon btn-sm -mr-2 shrink-0" aria-label="Close">
                <X className="h-4 w-4" />
              </Dialog.Close>
            )}
          </header>

          <div className={cn('min-h-0 flex-1 overflow-y-auto border-t border-line px-5 py-5 sm:px-7 sm:py-6', bodyClassName)}>{children}</div>

          {footer && (
            <footer className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
              {footer}
            </footer>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
