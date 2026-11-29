'use client';

import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
  duration?: number;
}

interface ToastContextType {
  addToast: (toast: Omit<Toast, 'id'>) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    // Return a no-op version if not in provider
    return {
      addToast: (toast: Omit<Toast, 'id'>) => {
        // If toast context not available, use the global event
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('add-toast', { detail: toast }));
        }
      },
      toast: (message: string, type: 'success' | 'error' | 'info' = 'info') => {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('add-toast', { detail: { message, type } }));
        }
      },
    };
  }
  return {
    addToast: context.addToast,
    toast: (message: string, type: 'success' | 'error' | 'info' = 'info') => {
      context.addToast({ message, type });
    },
  };
}

const ICONS = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
};

/* Status is carried by the icon and a spoken label, never by colour alone. */
const TONES = {
  success: { tone: 'tone-sage', label: 'Done' },
  error: { tone: 'tone-berry', label: 'Error' },
  info: { tone: 'tone-iris', label: 'Note' },
};

const MAX_VISIBLE = 3;

/**
 * Notifications: small notes that size to their message and stack under the
 * header (top right on desktop, top centre on phones). One line stays a pill;
 * a long message wraps inside a soft rounded note instead of stretching.
 */
export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(7);
    // Never more than a few on screen: the oldest gives way to the newest.
    setToasts((prev) => [...prev, { ...toast, id }].slice(-MAX_VISIBLE));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      addToast(detail);
    };
    // Both event names are dispatched across the app; listen for each.
    window.addEventListener('add-toast', handler);
    window.addEventListener('toast', handler);
    return () => {
      window.removeEventListener('add-toast', handler);
      window.removeEventListener('toast', handler);
    };
  }, [addToast]);

  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed inset-x-3 top-[calc(var(--header-offset)+0.5rem)] z-[var(--z-toast)] flex flex-col items-center gap-2 transition-[top] duration-500 sm:inset-x-auto sm:right-6 sm:items-end"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          const tone = TONES[toast.type];
          return (
            <motion.div
              key={toast.id}
              layout="position"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'pointer-events-auto flex w-fit max-w-full items-start gap-2.5 rounded-[1.15rem] border border-line bg-surface-solid py-2 pl-3 pr-1.5 text-ink shadow-[0_16px_32px_-16px_rgba(var(--shadow-rgb),0.6)] sm:max-w-[22rem]',
                tone.tone,
              )}
            >
              <Icon weight="fill" aria-hidden="true" className="mt-[0.2rem] h-[1.1rem] w-[1.1rem] shrink-0 text-tone-ink" />
              <p className="min-w-0 flex-1 py-[0.15rem] text-sm font-medium leading-snug wrap-anywhere">
                <span className="sr-only">{tone.label}: </span>
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="-my-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors duration-300 hover:bg-well hover:text-ink"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
