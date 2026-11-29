'use client';

import { Clock } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import type { ActiveTimerTarget } from '@/store/timer-store';

interface TimerConflictModalProps {
  isOpen: boolean;
  currentTarget: ActiveTimerTarget | null;
  newTarget: ActiveTimerTarget;
  elapsedSeconds: number;
  onCancel: () => void;
  onSaveAndSwitch: () => void;
  onDiscardAndSwitch: () => void;
}

export function TimerConflictModal({
  isOpen,
  currentTarget,
  newTarget,
  elapsedSeconds,
  onCancel,
  onSaveAndSwitch,
  onDiscardAndSwitch,
}: TimerConflictModalProps) {
  const m = Math.floor(elapsedSeconds / 60);
  const s = elapsedSeconds % 60;
  const timeFormatted = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;

  const currentTitle = currentTarget?.title || 'Current Stopwatch Session';

  return (
    <Modal
      open={isOpen}
      onClose={onCancel}
      size="sm"
      eyebrow="Focus timer"
      title="Active Session in Progress"
      description="A focus session is currently tracking"
      footer={
        <div className="flex w-full min-w-0 flex-col gap-2.5">
          <button type="button" onClick={onSaveAndSwitch} className="btn btn-primary btn-block">
            Save Elapsed Time &amp; Switch
          </button>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={onCancel} className="btn btn-outline flex-auto">
              Keep Current Session
            </button>
            <button type="button" onClick={onDiscardAndSwitch} className="btn btn-danger-outline flex-auto">
              Discard &amp; Switch
            </button>
          </div>
        </div>
      }
    >
      <dl className="well ledger px-4 text-sm">
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="shrink-0 text-ink-soft">Currently Tracking</dt>
          <dd className="min-w-0 text-right font-semibold text-ink wrap-anywhere">{currentTitle}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="shrink-0 text-ink-soft">Elapsed Time</dt>
          <dd className="num flex items-center gap-1.5 font-bold text-sage-ink">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            {timeFormatted}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 py-3">
          <dt className="shrink-0 text-ink-soft">Switching to</dt>
          <dd className="min-w-0 text-right font-semibold text-rose-ink wrap-anywhere">{newTarget.title}</dd>
        </div>
      </dl>

      <p className="mt-5 text-sm text-ink-soft">
        Would you like to save your elapsed time for{' '}
        <strong className="font-semibold text-ink wrap-anywhere">&ldquo;{currentTitle}&rdquo;</strong> before starting your new
        session?
      </p>
    </Modal>
  );
}
