'use client';

import { Fragment } from 'react';
import { Play, Pause, Save, RotateCcw, Target, BookOpen, CheckSquare, Plus } from '@/components/ui/icons';
import { getToday } from '@/lib/utils';
import { useTimerStore, type ActiveTimerTarget } from '@/store/timer-store';
import { useShallow } from 'zustand/react/shallow';
import { useActivityStore } from '@/store/activity-store';
import { useSettingsStore } from '@/store/settings-store';

export function FocusTimerCard({
  date = getToday(),
  todayActualMinutes,
  isLoading = false,
  onSwitchActivityPrompt,
  onOpenAddHours,
}: {
  date?: string;
  todayActualMinutes?: number;
  isLoading?: boolean;
  onSwitchActivityPrompt?: (newTarget: ActiveTimerTarget) => void;
  onOpenAddHours?: () => void;
}) {
  const {
    isMainRunning,
    mainSeconds,
    activeTarget,
    toggleMain,
    resetMain,
    setActiveTarget,
    segmentStartTime,
  } = useTimerStore(
    useShallow((state) => ({
      isMainRunning: state.isMainRunning,
      mainSeconds: state.mainSeconds,
      activeTarget: state.activeTarget,
      toggleMain: state.toggleMain,
      resetMain: state.resetMain,
      setActiveTarget: state.setActiveTarget,
      segmentStartTime: state.segmentStartTime,
    })),
  );

  const { addStudySession, dailyLogs } = useActivityStore();
  const { settings, isLoading: settingsLoading } = useSettingsStore();
  const progressLoading = isLoading || settingsLoading;

  const log = dailyLogs.find((l) => l.date === date);
  const totalMinutes = todayActualMinutes !== undefined ? todayActualMinutes : (log?.studyMinutes ?? 0);
  const goalMinutes = (settings.dailyStudyGoalHours || 8) * 60;
  const progressPct = goalMinutes > 0 ? Math.min(100, Math.round((totalMinutes / goalMinutes) * 100)) : 0;

  const formatSecs = (s: number) => {
    const hours = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    if (hours > 0) {
      return `${hours}:${m.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggle = () => {
    const now = new Date();
    if (isMainRunning && segmentStartTime) {
      // Log segment
      const start = new Date(segmentStartTime);
      const diffMins = Math.round((now.getTime() - start.getTime()) / 60000);
      if (diffMins > 0) {
        addStudySession(date, {
          startTime: segmentStartTime,
          endTime: now.toISOString(),
          durationMinutes: diffMins,
          type: activeTarget?.type === 'task' ? 'task' : activeTarget?.type === 'study-block' ? 'study-block' : 'timer',
          title: activeTarget?.title || 'Stopwatch Session',
          taskId: activeTarget?.taskId,
          studyBlockId: activeTarget?.studyBlockId,
        });
      }
    }
    toggleMain();
  };

  const handleSaveSession = () => {
    const now = new Date();
    if (isMainRunning && segmentStartTime) {
      const start = new Date(segmentStartTime);
      const diffMins = Math.round((now.getTime() - start.getTime()) / 60000);
      if (diffMins > 0) {
        addStudySession(date, {
          startTime: segmentStartTime,
          endTime: now.toISOString(),
          durationMinutes: diffMins,
          type: activeTarget?.type === 'task' ? 'task' : activeTarget?.type === 'study-block' ? 'study-block' : 'timer',
          title: activeTarget?.title || 'Stopwatch Session',
          taskId: activeTarget?.taskId,
          studyBlockId: activeTarget?.studyBlockId,
        });
      }
    }

    const savedMins = Math.max(1, Math.round(mainSeconds / 60));
    window.dispatchEvent(
      new CustomEvent('toast', {
        detail: {
          message: `Saved ${savedMins} minutes of focus time for "${activeTarget?.title || 'Session'}"!`,
          type: 'success',
        },
      })
    );

    resetMain();
  };

  // Presentation only
  const clockParts = formatSecs(mainSeconds).split(':');
  const sessionState = isMainRunning ? 'Running' : mainSeconds > 0 ? 'Paused' : 'Ready';
  const TargetIcon =
    activeTarget?.type === 'task' ? CheckSquare : activeTarget?.type === 'study-block' ? BookOpen : Target;
  const showSecondaryActions = (mainSeconds > 0 && !isMainRunning) || Boolean(onOpenAddHours);

  return (
    <section
      aria-labelledby="focus-timer-heading"
      className="card-jewel flex min-w-0 animate-rise flex-col p-6 [animation-delay:80ms] sm:p-7"
    >
      {/* Eyebrow: what this is, and whether it is running */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 id="focus-timer-heading" className="eyebrow flex items-center gap-2 text-white/80">
          {isMainRunning ? (
            <span className="live-dot text-coral" aria-hidden="true" />
          ) : (
            <span className="h-2 w-2 shrink-0 rounded-full bg-white/40" aria-hidden="true" />
          )}
          Focus session
        </h2>
        <span className="tag bg-white/15 text-white">{sessionState}</span>
      </div>

      {/* Time digits */}
      <p role="timer" className="figure mt-6 text-5xl text-white lg:text-hero">
        {clockParts.map((part, index) => (
          <Fragment key={index}>
            {index > 0 && <span className="text-white/50">:</span>}
            {part}
          </Fragment>
        ))}
      </p>

      {/* What the timer is bound to */}
      <div className="mt-3">
        {activeTarget ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="flex min-w-0 items-start gap-2 text-base font-semibold text-white">
              <TargetIcon className="mt-1 h-4 w-4 shrink-0 text-white/80" aria-hidden="true" />
              <span className="wrap-anywhere">{activeTarget.title}</span>
            </p>
            {!isMainRunning && (
              <button type="button" onClick={() => setActiveTarget(null)} className="btn btn-glass btn-sm shrink-0">
                Clear
              </button>
            )}
          </div>
        ) : (
          <p className="text-base text-white/80">General Study Session (Select any task or block to time)</p>
        )}
      </div>

      {/* Daily goal */}
      <div className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm font-semibold text-white/80">
          <span>Total Studied Today</span>
          {progressLoading ? (
            <span className="h-4 w-16 animate-pulse rounded-full bg-white/15" aria-hidden="true" />
          ) : (
            <span className="num text-white">
              {Math.floor(totalMinutes / 60)}h {(totalMinutes % 60).toString().padStart(2, '0')}m
            </span>
          )}
        </div>
        <div
          role="progressbar"
          aria-label="Daily goal progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressLoading ? undefined : progressPct}
          className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full bg-white transition-[width] duration-1000 ease-out"
            style={{ width: `${progressLoading ? 0 : progressPct}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-white/80">
          {progressLoading ? (
            <span>Loading daily goal</span>
          ) : (
            <>
              <span className="num">{progressPct >= 100 ? 'Daily goal reached' : `${progressPct}% of daily goal`}</span>
              <span className="num">{goalMinutes / 60}h goal</span>
            </>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-auto flex flex-wrap gap-2.5 pt-7">
        <button type="button" onClick={handleToggle} className="btn btn-white flex-auto">
          {isMainRunning ? (
            <>
              <Pause className="h-4 w-4" weight="fill" aria-hidden="true" />
              Pause
            </>
          ) : (
            <>
              <Play className="h-4 w-4" weight="fill" aria-hidden="true" />
              {mainSeconds > 0 ? 'Resume Timer' : 'Start Timer'}
            </>
          )}
        </button>

        {mainSeconds > 0 && (
          <button type="button" onClick={handleSaveSession} className="btn btn-glass flex-auto">
            <Save className="h-4 w-4" aria-hidden="true" />
            Save Session
          </button>
        )}
      </div>

      {showSecondaryActions && (
        <div className="mt-2.5 flex flex-wrap gap-2.5">
          {mainSeconds > 0 && !isMainRunning && (
            <button type="button" onClick={resetMain} title="Discard timer" className="btn btn-glass btn-sm shrink-0">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}

          {onOpenAddHours && (
            <button
              type="button"
              onClick={onOpenAddHours}
              title="Manually log hours studied offline"
              className="btn btn-glass btn-sm shrink-0"
            >
              <Plus className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
              Add Hours
            </button>
          )}
        </div>
      )}
    </section>
  );
}
