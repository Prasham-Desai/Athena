'use client';

import { motion } from 'framer-motion';
import { useEffect, useId, useState } from 'react';

interface ProgressRingProps {
  value: number;        // 0-100
  size?: number;        // px
  strokeWidth?: number;
  /** A CSS colour for the arc. Omit to use the brand gradient. */
  color?: string;
  bgColor?: string;
  label?: string;
  sublabel?: string;
  animate?: boolean;
}

/**
 * A progress dial: a hairline-soft track, a rounded arc in the brand gradient
 * (or a given colour) that draws itself, and a serif figure in the middle.
 */
export function ProgressRing({
  value,
  size = 120,
  strokeWidth = 8,
  color,
  bgColor = 'var(--line)',
  label,
  sublabel,
  animate = true,
}: ProgressRingProps) {
  const gradientId = useId();
  const [delayedValue, setAnimatedValue] = useState(0);
  // Without animation the dial shows the value immediately.
  const animatedValue = animate ? delayedValue : value;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const cappedValue = Math.min(Math.max(animatedValue, 0), 100);
  const offset = circumference - (cappedValue / 100) * circumference;

  // Inner diameter available within the ring stroke
  const innerDiameter = Math.max(0, size - strokeWidth * 2);

  const valueFontSize =
    size <= 44
      ? (Math.round(animatedValue) >= 100 ? 11 : 12)
      : size <= 60
      ? 16
      : size <= 80
      ? 21
      : size <= 100
      ? 25
      : Math.round(size * 0.235);

  // The sublabel never drops below a readable size: it wraps onto two lines
  // when the dial is narrow, and is left to the tooltip on very small dials.
  const showSublabel = Boolean(sublabel) && size >= 88;
  const sublabelFontSize = sublabel
    ? Math.max(11, Math.min(13, (innerDiameter * 0.8) / (sublabel.length * 0.56)))
    : 11;

  useEffect(() => {
    if (!animate) return;
    const timer = setTimeout(() => setAnimatedValue(value), 100);
    return () => clearTimeout(timer);
  }, [value, animate]);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      title={sublabel && !showSublabel ? sublabel : undefined}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--plum)" />
            <stop offset="0.55" stopColor="var(--rose)" />
            <stop offset="1" stopColor="var(--coral)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={bgColor} strokeWidth={strokeWidth} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color || `url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        />
      </svg>
      <div
        className="pointer-events-none absolute inset-0 flex select-none flex-col items-center justify-center px-1.5 text-center"
        style={{ maxWidth: `${innerDiameter}px`, maxHeight: `${innerDiameter}px`, margin: 'auto' }}
      >
        <motion.div
          className="figure flex items-baseline justify-center text-ink"
          style={{ fontSize: `${valueFontSize}px` }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {label !== undefined ? (
            typeof label === 'string' && label.endsWith('%') ? (
              <>
                <span>{label.slice(0, -1)}</span>
                <span className="ml-px text-[0.6em] text-ink-soft">%</span>
              </>
            ) : (
              <span>{label}</span>
            )
          ) : (
            <>
              <span>{Math.round(animatedValue)}</span>
              <span className="ml-px text-[0.6em] text-ink-soft">%</span>
            </>
          )}
        </motion.div>
        {showSublabel && (
          <span
            className="max-w-[86%] text-center font-semibold leading-[1.15] text-ink-soft"
            style={{ fontSize: `${sublabelFontSize}px`, marginTop: `${Math.max(2, Math.round(size * 0.025))}px` }}
          >
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
