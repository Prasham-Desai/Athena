'use client';

import { motion } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Seconds to wait before the section settles. Keep stagger steps small (0.06–0.1). */
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'article';
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
}

/**
 * Scroll reveal: a soft rise and fade, once, as a section or card enters the
 * viewport. Honours reduced-motion through MotionConfig.
 *
 * Do not wrap live, stateful UI (recorders, players, timers, open editors,
 * canvases) — reveal the card around them instead.
 */
export function Reveal({ children, className, delay = 0, as = 'div', ...rest }: RevealProps) {
  const Component = motion[as] as typeof motion.div;
  return (
    <Component
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...rest}
    >
      {children}
    </Component>
  );
}
