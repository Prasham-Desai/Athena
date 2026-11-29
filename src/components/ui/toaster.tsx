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

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(7);
    setToasts((prev) => [...prev, { ...toast, id }]);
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
      className="pointer-events-none fixed left-3 right-3 top-[calc(var(--header-offset)+0.5rem)] transition-[top] duration-500 z-[var(--z-toast)] flex flex-col items-center gap-2.5 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm sm:items-stretch"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type];
          const tone = TONES[toast.type];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={cn('popover pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-full py-2 pl-2 pr-2', tone.tone)}
            >
              <span className="orb orb-sm" aria-hidden="true">
                <Icon weight="fill" />
              </span>
              <p className="min-w-0 flex-1 text-sm font-semibold text-ink wrap-anywhere">
                <span className="sr-only">{tone.label}: </span>
                {toast.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="btn btn-ghost btn-icon btn-sm shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
