'use client';

import { useRef } from 'react';
import {
  Sun,
  Moon,
  Monitor,
  Download,
  Upload,
  Trash2,
  Target,
  Type,
  Palette,
  FolderOpen,
  Info,
  AlertTriangle,
  type IconType,
} from '@/components/ui/icons';
import { useTheme } from 'next-themes';
import { defaultSettings, useSettingsStore } from '@/store/settings-store';
import { useSubjectsStore } from '@/store/subjects-store';
import { usePlannerStore } from '@/store/planner-store';
import { useTasksStore } from '@/store/tasks-store';
import { useDeadlinesStore } from '@/store/deadlines-store';
import { useActivityStore } from '@/store/activity-store';
import { useHydration } from '@/hooks/use-hydration';
import { cn, type Tone } from '@/lib/utils';
import { PageHeader } from '@/components/shared/page-header';
import { ConfirmModal } from '@/components/shared/confirm-modal';
import { PageLoader } from '@/components/ui/loading';
import { SectionLoader } from '@/components/ui/loading';
import { SegmentedControl, type SegmentOption } from '@/components/ui/segmented-control';
import { Reveal } from '@/components/ui/reveal';
import { useState } from 'react';
import type { UserSettings } from '@/types';

// ---------------------------------------------------------------------------
// Options
// ---------------------------------------------------------------------------

const themeOptions: SegmentOption<UserSettings['theme']>[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
];

/** A fixed-size specimen, so each choice previews its own scale. */
function FontSizeLabel({ name, size }: { name: string; size: number }) {
  return (
    <span className="flex flex-col items-center gap-1 py-2">
      <span aria-hidden="true" className="display flex h-7 items-end leading-none" style={{ fontSize: size }}>
        Aa
      </span>
      <span>{name}</span>
    </span>
  );
}

const fontSizeOptions: SegmentOption<UserSettings['fontSize']>[] = [
  { value: 'small', label: <FontSizeLabel name="Small" size={14} /> },
  { value: 'medium', label: <FontSizeLabel name="Medium" size={16} /> },
  { value: 'large', label: <FontSizeLabel name="Large" size={20} /> },
  { value: 'extra-large', label: <FontSizeLabel name="Extra Large" size={24} /> },
];

// ---------------------------------------------------------------------------
// Section wrapper
// ---------------------------------------------------------------------------

function SettingsSection({
  id,
  title,
  description,
  eyebrow,
  icon: Icon,
  tone = 'rose',
  children,
  delay = 0,
  isLoading = false,
  className,
}: {
  id: string;
  title: string;
  description?: string;
  eyebrow?: string;
  icon: IconType;
  tone?: Tone;
  children: React.ReactNode;
  delay?: number;
  isLoading?: boolean;
  className?: string;
}) {
  return (
    <Reveal delay={delay}>
      <section aria-labelledby={id} className={cn('card group p-5 sm:p-7', className)}>
        <div className="grid gap-5 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-10 xl:grid-cols-[20rem_minmax(0,1fr)]">
          <div className="flex min-w-0 items-start gap-3.5">
            <span className={cn('orb orb-sm', `tone-${tone}`)} aria-hidden="true">
              <Icon weight="fill" />
            </span>
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow mb-1.5 text-berry-ink">{eyebrow}</p>}
              <h2 id={id} className="display text-xl text-ink wrap-anywhere">{title}</h2>
              {description && <p className="mt-1.5 text-sm text-ink-soft">{description}</p>}
            </div>
          </div>
          {/* A readable measure keeps each action near its description on wide screens */}
          <div className="min-w-0 max-w-3xl">{isLoading ? <SectionLoader rows={2} /> : children}</div>
        </div>
      </section>
    </Reveal>
  );
}

/** One data action: what it does on the left, its button on the right (below on phones). */
function ActionRow({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4 first:pt-0 last:pb-0">
      <div className="min-w-0 flex-1 basis-52">
        <p className="text-base font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-sm text-ink-soft">{description}</p>
      </div>
      {children}
    </li>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function SettingsPage() {
  const hydrated = useHydration();
  const { theme, setTheme } = useTheme();
  const { settings, isLoading: settingsLoading, updateSettings, resetSettings } = useSettingsStore();
  const { subjects, isLoading: subjectsLoading, setSubjects } = useSubjectsStore();
  const { studyBlocks, isLoading: blocksLoading, setStudyBlocks } = usePlannerStore();
  const { tasks, isLoading: tasksLoading, setTasks } = useTasksStore();
  const { deadlines, isLoading: deadlinesLoading } = useDeadlinesStore();
  const { activities, dailyLogs, isLoadingActivities: activitiesLoading, isLoadingDailyLogs: logsLoading, setActivities, setDailyLogs } = useActivityStore();

  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ---- Export ----
  const handleExport = () => {
    const data = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      subjects,
      studyBlocks,
      tasks,
      deadlines,
      activities,
      dailyLogs,
      settings,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: 'Data exported successfully!', type: 'success' } }),
    );
  };

  // ---- Import ----
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data.subjects) setSubjects(data.subjects);
        if (data.studyBlocks) setStudyBlocks(data.studyBlocks);
        if (data.tasks) setTasks(data.tasks);
        if (data.activities) setActivities(data.activities);
        if (data.dailyLogs) setDailyLogs(data.dailyLogs);
        if (data.settings) {
          updateSettings(data.settings);
          if (data.settings.theme) {
            setTheme(data.settings.theme);
          }
        }

        window.dispatchEvent(
          new CustomEvent('add-toast', { detail: { message: 'Data imported successfully! Reloading...', type: 'success' } }),
        );

        // Reload page to ensure a perfectly clean state hydration across all components
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } catch {
        window.dispatchEvent(
          new CustomEvent('add-toast', { detail: { message: 'Invalid backup file', type: 'error' } }),
        );
      }
    };
    reader.readAsText(file);

    // Reset file input so the same file can be re-imported
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ---- Reset ----
  const handleReset = async () => {
    setConfirmReset(true);
  };

  const executeReset = async () => {
    setSubjects([]);
    setStudyBlocks([]);
    setTasks([]);
    setActivities([]);
    setDailyLogs([]);
    await resetSettings();
    await fetch('/api/reset', { method: 'POST' });
    // Cleared once the server has none left: the Deadlines page loads them again when nothing is cached.
    useDeadlinesStore.setState({ deadlines: [], cacheByYear: {}, ticks: {} });
    setTheme(defaultSettings.theme);

    window.dispatchEvent(
      new CustomEvent('add-toast', { detail: { message: 'All data has been reset', type: 'info' } }),
    );
  };

  // Loading skeleton
  if (!hydrated) {
    return <PageLoader page="settings" />;
  }

  // The theme in use, falling back to the saved setting until next-themes resolves.
  const activeTheme = (theme || settings.theme) as UserSettings['theme'];
  const dataLoading = subjectsLoading || blocksLoading || tasksLoading || deadlinesLoading || activitiesLoading || logsLoading;

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageHeader
        title="Settings"
        description="Personalize Athena to fit your study style perfectly"
        art="settings"
      />

      {/* ---- Appearance ---- */}
      <SettingsSection
        id="settings-appearance"
        title="Appearance"
        description="Customize how the app looks"
        icon={Palette}
        tone="rose"
        isLoading={settingsLoading}
      >
        <p className="field-label">Theme</p>
        <SegmentedControl
          value={activeTheme}
          onChange={(value) => {
            updateSettings({ theme: value });
            setTheme(value);
          }}
          options={themeOptions}
          ariaLabel="Theme"
          className="[&>button]:px-3 sm:[&>button]:px-4"
        />
        <p className="field-hint">System follows the light or dark setting of your device.</p>
      </SettingsSection>

      {/* ---- Font Size ---- */}
      <SettingsSection
        id="settings-font-size"
        title="Font Size"
        description="Adjust text size across the app"
        icon={Type}
        tone="iris"
        delay={0.08}
        isLoading={settingsLoading}
      >
        <p className="field-label">Text size</p>
        <SegmentedControl
          value={settings.fontSize}
          onChange={(value) => updateSettings({ fontSize: value })}
          options={fontSizeOptions}
          ariaLabel="Text size"
          className="grid w-full grid-cols-2 rounded-3xl sm:inline-flex sm:w-auto sm:rounded-full"
        />
        <p className="field-hint">Every page scales with this choice, including headings and buttons.</p>
      </SettingsSection>

      {/* ---- Study Goals ---- */}
      <SettingsSection
        id="settings-study-goals"
        title="Study Goals"
        description="Set your daily study targets"
        icon={Target}
        tone="gold"
        delay={0.16}
        isLoading={settingsLoading}
      >
        <label htmlFor="daily-study-goal" className="field-label">
          Daily study goal (hours)
        </label>
        <input
          id="daily-study-goal"
          type="number"
          min={0}
          max={24}
          step={0.5}
          value={settings.dailyStudyGoalHours}
          onChange={(e) => updateSettings({ dailyStudyGoalHours: Number(e.target.value) })}
          aria-describedby="daily-study-goal-hint"
          className="field num max-w-40"
        />
        <p id="daily-study-goal-hint" className="field-hint">
          From 0 to 24 hours, in half-hour steps. Your dashboard and analytics measure each day against this goal.
        </p>
      </SettingsSection>

      {/* ---- Data Management ---- */}
      <SettingsSection
        id="settings-data"
        title="Data Management"
        description="Export your study data or restore it from a backup"
        icon={FolderOpen}
        tone="sage"
        delay={0.24}
        isLoading={dataLoading}
      >
        <ul className="ledger">
          {/* Export */}
          <ActionRow title="Export Data" description="Download all your data as a JSON file">
            <button type="button" onClick={handleExport} className="btn btn-outline shrink-0">
              <Download className="h-4 w-4" aria-hidden="true" />
              Export
            </button>
          </ActionRow>

          {/* Import */}
          <ActionRow title="Import Data" description="Restore data from a backup file">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="btn btn-outline shrink-0">
              <Upload className="h-4 w-4" aria-hidden="true" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </ActionRow>
        </ul>
      </SettingsSection>

      {/* ---- Danger zone: Reset ---- */}
      <SettingsSection
        id="settings-danger"
        eyebrow="Danger zone"
        title="Reset All Data"
        description="Permanently delete all data and reset settings"
        icon={AlertTriangle}
        tone="berry"
        delay={0.32}
        isLoading={dataLoading}
        className="border-berry/40"
      >
        <ul className="ledger">
          <ActionRow
            title="Erase all study data"
            description="Removes your subjects, tasks, deadlines, planner entries and activity logs, then restores the default settings. This cannot be undone."
          >
            <button type="button" onClick={handleReset} className="btn btn-danger-outline shrink-0">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Reset All Data
            </button>
          </ActionRow>
        </ul>
      </SettingsSection>

      {/* ---- About ---- */}
      <SettingsSection id="settings-about" title="About" icon={Info} tone="neutral" delay={0.4}>
        <dl className="ledger text-sm">
          <div className="flex flex-col gap-0.5 pb-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <dt className="text-ink-soft">Version</dt>
            <dd className="num min-w-0 font-semibold text-ink wrap-anywhere sm:text-right">Athena v0.1.0</dd>
          </div>
          <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <dt className="text-ink-soft">Built with</dt>
            <dd className="min-w-0 font-semibold text-ink wrap-anywhere sm:text-right">Next.js · React · Tailwind CSS</dd>
          </div>
          <div className="flex flex-col gap-0.5 pt-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <dt className="text-ink-soft">Storage</dt>
            <dd className="min-w-0 font-semibold text-ink wrap-anywhere sm:text-right">Database sync (server-backed)</dd>
          </div>
        </dl>
      </SettingsSection>

      <ConfirmModal
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={executeReset}
        title="Reset All Data"
        message="This will permanently delete ALL your data including subjects, tasks, deadlines, planner entries, and activity logs. This cannot be undone. Are you sure?"
        confirmText="Reset Everything"
      />
    </div>
  );
}
