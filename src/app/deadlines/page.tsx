'use client';

import { useState } from 'react';
import { Hourglass, Plus } from '@/components/ui/icons';
import { DeadlineCard, FeaturedDeadline } from '@/components/deadlines/deadline-card';
import { DeadlineForm } from '@/components/deadlines/deadline-form';
import { useDeadlines, useNearestDeadline } from '@/components/deadlines/use-deadlines';
import { ConfirmModal } from '@/components/shared/confirm-modal';
import { EmptyState } from '@/components/shared/empty-state';
import { LoadFailed } from '@/components/shared/load-failed';
import { PageHeader } from '@/components/shared/page-header';
import { DeadlinesLoader } from '@/components/ui/loading';
import { Reveal } from '@/components/ui/reveal';
import { SectionHeading } from '@/components/ui/section-heading';
import type { DeadlineView } from '@/lib/deadlines';
import { useAcademicYearStore } from '@/store/academic-year-store';
import { useDeadlinesStore } from '@/store/deadlines-store';
import type { Deadline } from '@/types/deadlines';

type Loaded = Pick<ReturnType<typeof useDeadlines>, 'views' | 'ticks' | 'now'>;

interface DeadlineSectionsProps extends Loaded {
  onAdd: () => void;
  onEdit: (deadline: Deadline) => void;
  onDelete: (view: DeadlineView) => void;
}

function DeadlineSections({ views, ticks, now, onAdd, onEdit, onDelete }: DeadlineSectionsProps) {
  // One finished during this visit stays where it is, so its last tick can still be undone there.
  const [finishedBefore] = useState(() => new Set(views.filter((view) => view.isDone).map((view) => view.deadline.id)));
  const { current } = useNearestDeadline(views, now);

  const isPast = (view: DeadlineView) => view.isDone && finishedBefore.has(view.deadline.id);
  const others = views.filter((view) => view !== current && !isPast(view)).sort((a, b) => a.due - b.due);
  const sections = [
    { id: 'coming-up', title: 'Coming up', list: others.filter((view) => view.due > now) },
    { id: 'overdue', title: 'Overdue', list: others.filter((view) => view.due <= now).reverse() },
    { id: 'finished', title: 'Finished', list: views.filter(isPast).sort((a, b) => b.due - a.due) },
  ].filter((section) => section.list.length > 0);

  if (views.length === 0) {
    return (
      <EmptyState
        icon={Hourglass}
        title="No deadlines yet"
        description="Set a date and a time, choose the subjects, chapters and topics to finish by then, and tick them off here."
        actionLabel="Add deadline"
        onAction={onAdd}
      />
    );
  }

  return (
    <div className="space-y-10 sm:space-y-12">
      {current && (
        <Reveal>
          <FeaturedDeadline
            // A new nearest deadline starts with its own list, not the last one's open rows.
            key={current.deadline.id}
            view={current}
            ticks={ticks}
            now={now}
            onEdit={() => onEdit(current.deadline)}
            onDelete={() => onDelete(current)}
          />
        </Reveal>
      )}
      {sections.map(({ id, title, list }) => (
        <section key={id} aria-labelledby={id}>
          <Reveal><SectionHeading id={id} title={title} /></Reveal>
          <div className="space-y-4 sm:space-y-5">
            {list.map((view, index) => (
              <Reveal key={view.deadline.id} delay={Math.min(index + 1, 6) * 0.08}>
                <DeadlineCard view={view} ticks={ticks} now={now} onEdit={() => onEdit(view.deadline)} onDelete={() => onDelete(view)} />
              </Reveal>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function DeadlinesPage() {
  const { views, ticks, now, isLoading, hasFailed, retry } = useDeadlines();
  const yearId = useAcademicYearStore((state) => state.activeYearId);
  const [form, setForm] = useState<{ key: number; isOpen: boolean; deadline?: Deadline }>({ key: 0, isOpen: false });
  const [deleting, setDeleting] = useState<DeadlineView | null>(null);

  const openForm = (deadline?: Deadline) => setForm(({ key }) => ({ key: key + 1, isOpen: true, deadline }));

  const remove = async (view: DeadlineView) => {
    try {
      await useDeadlinesStore.getState().deleteDeadline(view.deadline.id);
    } catch (error) {
      console.error('Failed to delete deadline', error);
      window.dispatchEvent(new CustomEvent('add-toast', { detail: { message: 'Could not delete the deadline. Please try again.', type: 'error' } }));
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader title="Deadlines" description="What has to be finished, and by when" art="deadlines">
        <button type="button" onClick={() => openForm()} className="btn btn-primary">
          <Plus className="h-4 w-4" weight="bold" aria-hidden="true" />
          Add deadline
        </button>
      </PageHeader>

      {isLoading ? (
        <DeadlinesLoader />
      ) : hasFailed && views.length === 0 ? (
        <LoadFailed onRetry={retry}>Your deadlines could not load.</LoadFailed>
      ) : (
        <DeadlineSections key={yearId} views={views} ticks={ticks} now={now} onAdd={() => openForm()} onEdit={openForm} onDelete={setDeleting} />
      )}

      <DeadlineForm key={form.key} open={form.isOpen} deadline={form.deadline} onClose={() => setForm((current) => ({ ...current, isOpen: false }))} />
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => { if (deleting) void remove(deleting); }}
        title="Delete this deadline?"
        message={deleting ? `“${deleting.title}” will be removed for good. The topics you have finished stay finished.` : ''}
        confirmText="Delete deadline"
      />
    </div>
  );
}
