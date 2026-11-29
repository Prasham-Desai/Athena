'use client';

import { motion } from 'framer-motion';
import { Plus, type IconType } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: IconType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Icon shown on the action button. Defaults to a plus; pass `null` for none. */
  actionIcon?: IconType | null;
  className?: string;
}

/** A calm empty state: a soft badge, a serif line, one action. */
export function EmptyState({ icon: Icon, title, description, actionLabel, onAction, actionIcon: ActionIcon = Plus, className }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'flex flex-col items-center justify-center rounded-[var(--radius-3xl)] border border-dashed border-line-strong px-6 py-14 text-center sm:py-16',
        className,
      )}
    >
      <span aria-hidden="true" className="orb orb-lg mb-5 animate-float">
        <Icon weight="duotone" />
      </span>
      <h3 className="display text-2xl text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">{description}</p>
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn btn-primary mt-6">
          {ActionIcon && <ActionIcon className="h-4 w-4" weight="bold" />}
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
