'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ExamTimerProps {
  targetDate: string; // YYYY-MM-DD (assuming start of day for simplicity, or 23:59:59)
}

export function ExamTimer({ targetDate }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  const [daysTotal, setDaysTotal] = useState<number>(0);

  useEffect(() => {
    // Parse targetDate as midnight in local time
    const target = new Date(`${targetDate}T00:00:00`).getTime();

    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          d: Math.floor(difference / (1000 * 60 * 60 * 24)),
          h: Math.floor((difference / (1000 * 60 * 60)) % 24),
          m: Math.floor((difference / 1000 / 60) % 60),
          s: Math.floor((difference / 1000) % 60),
        });
        setDaysTotal(difference / (1000 * 60 * 60 * 24));
      } else {
        setTimeLeft(null);
        setDaysTotal(0);
      }
    };

    calculateTimeLeft(); // initial calc
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  if (!timeLeft) {
    return <div className="text-sm font-bold text-sage-ink">Exam has started!</div>;
  }

  // Tone logic: sage (>15 days), gold (<15), berry (<5)
  let toneClass = 'tone-sage';
  if (daysTotal < 5) {
    toneClass = 'tone-berry';
  } else if (daysTotal < 15) {
    toneClass = 'tone-gold';
  }

  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <div
      role="timer"
      className={cn(
        'figure inline-flex max-w-full flex-wrap items-baseline gap-x-2 gap-y-1 rounded-2xl bg-tone-soft px-4 py-2.5 text-xl text-tone-ink sm:gap-x-3 sm:px-5 sm:py-3 sm:text-2xl md:px-6 md:py-4 md:text-3xl',
        toneClass,
      )}
    >
      <span>{pad(timeLeft.d)}<span className="ml-1 font-sans text-sm font-semibold tracking-normal">d</span></span>
      <span className="opacity-50" aria-hidden="true">:</span>
      <span>{pad(timeLeft.h)}<span className="ml-1 font-sans text-sm font-semibold tracking-normal">h</span></span>
      <span className="opacity-50" aria-hidden="true">:</span>
      <span>{pad(timeLeft.m)}<span className="ml-1 font-sans text-sm font-semibold tracking-normal">m</span></span>
      <span className="opacity-50" aria-hidden="true">:</span>
      <span>{pad(timeLeft.s)}<span className="ml-1 font-sans text-sm font-semibold tracking-normal">s</span></span>
    </div>
  );
}
