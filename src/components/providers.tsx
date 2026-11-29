'use client';

import { ThemeProvider } from 'next-themes';
import { MotionConfig } from 'framer-motion';

/**
 * App-wide providers.
 * The theme provider renders on the server too, so the correct theme class is
 * applied before first paint; motion follows the reader's reduced-motion setting.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
}
