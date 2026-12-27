const MINUTES_IN_DAY = 24 * 60;

/** The two boxes as typed, so either can be empty or half written. */
export interface DurationInput {
  hours: string;
  minutes: string;
}

export function toDurationInput(total: number): DurationInput {
  return { hours: String(Math.floor(total / 60)), minutes: String(total % 60) };
}

/** Any number counts in either box: 90 minutes and 1.5 hours are both 1h 30m. */
export function readDuration({ hours, minutes }: DurationInput): number {
  return Math.max(0, Math.round((Number(hours) || 0) * 60 + (Number(minutes) || 0)));
}

/** Why this much time cannot be saved, if it cannot. */
export function durationError(total: number): string | undefined {
  if (total < 1) return 'Please specify at least 1 minute of study time';
  if (total > MINUTES_IN_DAY) return 'A day has only 24 hours. Please enter less time.';
}

function stepLabel(step: number): string {
  const size = Math.abs(step);
  return `${step < 0 ? '−' : '+'}${size < 60 ? `${size}m` : `${size / 60}h`}`;
}

interface DurationFieldProps {
  /** Prefix for the two input ids. */
  id: string;
  value: DurationInput;
  onChange: (value: DurationInput) => void;
  /** Minutes that each quick button adds, or takes off when negative. */
  steps: number[];
  stepsLabel: string;
  autoFocus?: boolean;
}

/** Hours and minutes of study time, to the minute, with quick buttons to change them. */
export function DurationField({ id, value, onChange, steps, stepsLabel, autoFocus }: DurationFieldProps) {
  const total = readDuration(value);

  const input = (unit: keyof DurationInput, label: string, hasFocus?: boolean) => (
    <div className="min-w-0">
      <label htmlFor={`${id}-${unit}`} className="eyebrow mb-1.5 block">{label}</label>
      <input
        id={`${id}-${unit}`}
        type="number"
        min="0"
        step="any"
        inputMode="decimal"
        autoFocus={hasFocus}
        value={value[unit]}
        placeholder="0"
        onChange={(e) => onChange({ ...value, [unit]: e.target.value })}
        onFocus={(e) => e.target.select()}
        onBlur={() => onChange(toDurationInput(total))}
        className="field num text-2xl font-semibold"
      />
    </div>
  );

  return (
    <fieldset className="min-w-0">
      <legend className="field-label">Study Duration</legend>
      <div className="grid grid-cols-2 gap-3">
        {input('hours', 'Hours', autoFocus)}
        {input('minutes', 'Minutes')}
      </div>

      <div className="mt-4">
        <div className="mb-2 flex min-h-9 items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ink-soft">{stepsLabel}</span>
          {total > 0 && (
            <button type="button" onClick={() => onChange(toDurationInput(0))} className="btn btn-ghost btn-sm">
              Clear
            </button>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {steps.map((step) => (
            <button
              key={step}
              type="button"
              onClick={() => onChange(toDurationInput(Math.max(0, total + step)))}
              className="btn btn-outline btn-sm num"
            >
              {stepLabel(step)}
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
