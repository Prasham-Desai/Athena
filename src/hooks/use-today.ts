import { useState, useEffect } from 'react';
import { getToday } from '@/lib/utils';
import { endOfStudyDay } from '@/lib/day';

/** Today's study day, changing over at midnight in India while the page is open. */
export function useToday() {
  const [today, setToday] = useState(getToday());

  useEffect(() => {
    const checkDate = () => {
      const current = getToday();
      if (current !== today) {
        setToday(current);
      }
    };

    // Change over right at midnight; the minute check covers a device that slept through it.
    const midnight = setTimeout(checkDate, endOfStudyDay() - Date.now() + 50);
    const interval = setInterval(checkDate, 60000);
    window.addEventListener('visibilitychange', checkDate);
    window.addEventListener('focus', checkDate);

    return () => {
      clearTimeout(midnight);
      clearInterval(interval);
      window.removeEventListener('visibilitychange', checkDate);
      window.removeEventListener('focus', checkDate);
    };
  }, [today]);

  return today;
}
