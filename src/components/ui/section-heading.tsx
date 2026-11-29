import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Small label above the title. */
  eyebrow?: React.ReactNode;
  /** Right-aligned control or link. */
  action?: React.ReactNode;
  id?: string;
  as?: 'h2' | 'h3';
  className?: string;
}

/** Opens a section or a card: serif title, quiet description, one optional action. */
export function SectionHeading({
  title,
  description,
  eyebrow,
  action,
  id,
  as: Tag = 'h2',
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="eyebrow mb-1.5 text-gold-ink">{eyebrow}</p>}
        <Tag id={id} className={cn('display text-ink wrap-anywhere', Tag === 'h2' ? 'text-2xl sm:text-[1.7rem]' : 'text-xl')}>
          {title}
        </Tag>
        {description && <p className="mt-1.5 text-sm text-ink-soft">{description}</p>}
      </div>
      {action && <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-2">{action}</div>}
    </div>
  );
}
