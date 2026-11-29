'use client';

import { useState } from 'react';
import { Timer, Clock, Trash2, Edit2 } from '@/components/ui/icons';
import { format } from 'date-fns';
import { cn, getToday } from '@/lib/utils';
import { ProgressRing } from '@/components/shared/progress-ring';
import { useActivityStore } from '@/store/activity-store';
import { useSettingsStore } from '@/store/settings-store';
import { useTimerStore } from '@/store/timer-store';
import { useTasksStore } from '@/store/tasks-store';

export function TimeStudiedWidget({ date }: { date: string }) {
  const { dailyLogs, updateDailyLog, addStudySession, removeStudySession } = useActivityStore();
  const { settings } = useSettingsStore();
  const updateTask = useTasksStore(s => s.updateTask);

  const {
    isMainRunning, mainSeconds, toggleMain, resetMain,
    segmentStartTime, lastPauseTime, setSegmentStartTime, setLastPauseTime
  } = useTimerStore();

  const log = dailyLogs.find((l) => l.date === date);
  const totalMinutes = log?.studyMinutes ?? 0;
  const sessions = log?.sessions ?? [];
  const totalHours = Math.floor(totalMinutes / 60);
  const totalMins = totalMinutes % 60;

  const goalMinutes = (settings.dailyStudyGoalHours || 8) * 60;
  const progressPct = Math.min(100, Math.round((totalMinutes / goalMinutes) * 100));
  const isToday = date === getToday();
  const title = isToday
    ? 'Total Time Studied Today'
    : `Time Studied on ${format(new Date(date + 'T00:00:00'), 'EEE, MMM d')}`;
  const subtitle = isToday
    ? `Resets at 12:00 AM • ${settings.dailyStudyGoalHours || 8}h daily goal`
    : `${settings.dailyStudyGoalHours || 8}h daily goal • date-specific progress`;

  // Manual Edit State
  const [editing, setEditing] = useState(false);
  const [inputHours, setInputHours] = useState(String(totalHours));
  const [inputMins, setInputMins] = useState(String(totalMins));
  const handleToggleMain = () => {
    const now = new Date();

    if (isMainRunning) {
      // PAUSING: log the study segment
      if (segmentStartTime) {
        const start = new Date(segmentStartTime);
        const diffMins = Math.round((now.getTime() - start.getTime()) / 60000);
        if (diffMins > 0) {
          addStudySession(date, {
            startTime: segmentStartTime,
            endTime: now.toISOString(),
            durationMinutes: diffMins,
            type: 'timer',
            title: 'Stopwatch Session'
          });
        }
      }
      setLastPauseTime(now.toISOString());
      setSegmentStartTime(null);
    } else {
      // STARTING / RESUMING: log the break
      if (lastPauseTime) {
        const pauseStart = new Date(lastPauseTime);
        const breakMins = Math.round((now.getTime() - pauseStart.getTime()) / 60000);
        if (breakMins > 0) {
          addStudySession(date, {
            startTime: lastPauseTime,
            endTime: now.toISOString(),
            durationMinutes: breakMins,
            type: 'break',
            title: 'Break'
          });
        }
      }
      setSegmentStartTime(now.toISOString());
      setLastPauseTime(null);
    }

    toggleMain();
  };

  const handleMainSave = () => {
    const now = new Date();

    if (isMainRunning && segmentStartTime) {
      // Log the final running segment
      const start = new Date(segmentStartTime);
      const diffMins = Math.round((now.getTime() - start.getTime()) / 60000);
      if (diffMins > 0) {
        addStudySession(date, {
          startTime: segmentStartTime,
          endTime: now.toISOString(),
          durationMinutes: diffMins,
          type: 'timer',
          title: 'Stopwatch Session'
        });
      }
    }

    // Alert the user of total saved
    const minsToSave = Math.max(1, Math.round(mainSeconds / 60));
    window.dispatchEvent(new CustomEvent('toast', { detail: { message: `Saved ${minsToSave} minutes total for this session!`, type: 'success' } }));

    resetMain();
  };

  const handleManualSave = () => {
    const newTotalMins = Math.max(0, Number(inputHours) * 60 + Number(inputMins));
    const difference = newTotalMins - totalMinutes;

    if (difference > 0) {
      const now = new Date();
      const startIso = new Date(now.getTime() - difference * 60000).toISOString();
      const endIso = now.toISOString();

      addStudySession(date, {
        startTime: startIso,
        endTime: endIso,
        durationMinutes: difference,
        type: 'manual',
        title: 'Manual Study Time',
      });
      setEditing(false);
      window.dispatchEvent(new CustomEvent('toast', { detail: { message: `Added ${difference}m to study time!`, type: 'success' } }));
    } else {
      updateDailyLog(date, { studyMinutes: newTotalMins });
      setEditing(false);
      window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Study time updated!', type: 'success' } }));
    }
  };

  const handleDeleteSession = (sessionId: string, type: 'manual' | 'timer' | 'task' | 'break' | 'study-block', taskId?: string) => {
    removeStudySession(date, sessionId);
    if (type === 'task' && taskId) {
      updateTask(taskId, { completed: false, completedAt: null, actualMinutes: null });
    }
    // Also we could uncomplete study blocks but planner page handles it through the toggle button
    window.dispatchEvent(new CustomEvent('toast', { detail: { message: 'Session deleted', type: 'info' } }));
  };

  const formatSecs = (s: number | null) => {
    if (s === null) return '00:00';
    const m = Math.floor(s / 60);
    const secs = s % 60;
    return `${m.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <section className="card min-w-0 p-5 sm:p-7" aria-labelledby="time-studied-heading">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="min-w-0 space-y-5">
          <div className="flex min-w-0 items-center gap-4">
            <span className="orb tone-sage" aria-hidden="true">
              <Timer weight="fill" />
            </span>
            <div className="min-w-0">
              <h3 id="time-studied-heading" className="display text-xl text-ink wrap-anywhere">{title}</h3>
              <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
            </div>
          </div>

          {editing ? (
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
                <input
                  type="number"
                  min={0}
                  value={inputHours}
                  onChange={(e) => setInputHours(e.target.value)}
                  aria-label="Hours studied"
                  className="field num w-20 text-center"
                />
                <span aria-hidden="true">h</span>
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={inputMins}
                  onChange={(e) => setInputMins(e.target.value)}
                  aria-label="Minutes studied"
                  className="field num w-20 text-center"
                />
                <span aria-hidden="true">m</span>
              </label>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleManualSave} className="btn btn-primary btn-sm">Save</button>
                <button type="button" onClick={() => setEditing(false)} className="btn btn-outline btn-sm">Cancel</button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => { setInputHours(String(totalHours)); setInputMins(String(totalMins)); setEditing(true); }}
              className="flex max-w-full flex-wrap items-baseline gap-x-4 gap-y-1 rounded-2xl text-left"
            >
              <span className="figure text-5xl text-ink">
                {totalHours}
                <span className="ml-1 mr-3 font-sans text-base font-semibold tracking-normal text-ink-soft">h</span>
                {totalMins.toString().padStart(2, '0')}
                <span className="ml-1 font-sans text-base font-semibold tracking-normal text-ink-soft">m</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-ink">
                <Edit2 className="h-3.5 w-3.5" aria-hidden="true" />
                click to edit
              </span>
            </button>
          )}

          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="well min-w-0 px-4 py-3">
              <dt className="eyebrow">Goal</dt>
              <dd className="figure mt-1.5 text-2xl text-ink">{settings.dailyStudyGoalHours || 8}h</dd>
            </div>
            <div className="well min-w-0 px-4 py-3">
              <dt className="eyebrow">Reached</dt>
              <dd className="figure mt-1.5 text-2xl text-ink">{progressPct}%</dd>
            </div>
            <div className="well min-w-0 px-4 py-3">
              <dt className="eyebrow">Reset</dt>
              <dd className="num mt-1.5 text-base font-semibold text-ink">{isToday ? '12:00 AM' : 'Today only'}</dd>
            </div>
          </dl>

          {goalMinutes > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="eyebrow">Daily Goal Progress</span>
                <span className={cn('tag num', progressPct >= 100 ? 'tag-sage' : 'tag-rose')}>{progressPct}%</span>
              </div>
              <div
                className="meter meter-lg"
                role="progressbar"
                aria-label="Daily goal progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPct}
              >
                <div className="meter-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-center">
          <ProgressRing
            value={progressPct}
            size={130}
            strokeWidth={10}
            label={`${progressPct}%`}
            sublabel="of daily goal"
          />
        </div>
      </div>

      {/* Timer Section */}
      <div className="well mt-6 flex flex-col items-center px-5 py-7 text-center sm:px-7 sm:py-8">
        <p className="eyebrow flex items-center gap-2">
          {isMainRunning ? (
            <span className="live-dot text-berry" aria-hidden="true" />
          ) : (
            <Timer className="h-4 w-4" aria-hidden="true" />
          )}
          Main Stopwatch
        </p>

        <p role="timer" className="figure mt-4 text-5xl text-ink lg:text-hero">
          {formatSecs(mainSeconds)}
        </p>

        <div className="mt-6 flex w-full max-w-lg flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleMain}
            className={cn('btn btn-lg flex-auto', isMainRunning ? 'btn-ink' : 'btn-primary')}
          >
            {isMainRunning ? 'Pause Timer' : 'Start Timer'}
          </button>

          {mainSeconds > 0 && (
            <button type="button" onClick={handleMainSave} className="btn btn-outline btn-lg flex-auto">
              Save Progress
            </button>
          )}
        </div>

        <p className="mt-5 text-sm text-ink-soft">
          Tracks actual study time. Saves to total when stopped.
        </p>
      </div>

      {/* Individual Sessions List */}
      {sessions.length > 0 && (
        <div className="mt-6 border-t border-line pt-5">
          <h4 className="eyebrow mb-1">Today&apos;s Sessions</h4>
          <ul className="ledger max-h-64 overflow-y-auto pr-1">
            {[...sessions].reverse().map((session) => {
              const isBreak = session.type === 'break';
              return (
                <li key={session.id} className="ledger-row flex-wrap gap-x-4 gap-y-2">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="text-base font-semibold text-ink wrap-anywhere">{session.title || 'Stopwatch Session'}</p>
                    <p className="num mt-0.5 text-sm text-ink-soft">
                      {format(new Date(session.startTime), 'h:mm a')} - {format(new Date(session.endTime), 'h:mm a')}
                    </p>
                  </div>
                  <div className="ml-auto flex shrink-0 items-center gap-1.5">
                    <span className={cn('tag num', isBreak ? 'tag-gold' : 'tag-sage')}>
                      <Clock aria-hidden="true" />
                      {session.durationMinutes} min
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteSession(session.id, session.type, session.taskId)}
                      className="btn btn-ghost btn-icon btn-sm shrink-0 hover:bg-berry-soft hover:text-berry-ink"
                      title="Delete session"
                      aria-label={`Delete ${session.title || 'Stopwatch Session'}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
