'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Maximize2,
  Minimize2,
  RotateCcw,
  ExternalLink,
  HelpCircle,
  Key,
  ShieldAlert,
  Loader2,
  AlertTriangle,
  X,
} from '@/components/ui/icons';
import { buildBioDigitalUrl, type AnatomySystemOption } from './anatomy-config';
import { cn } from '@/lib/utils';

interface AnatomyViewerProps {
  system: AnatomySystemOption;
  genderLabel: string;
  className?: string;
}

const EASE = [0.22, 1, 0.36, 1] as const;
const SETTINGS_FORM_ID = 'anatomy-viewer-settings-form';
const ICON_BUTTON = 'btn btn-ghost btn-icon btn-sm';

/** The navigation guide shown in the help dialog. */
const CONTROLS_GUIDE = [
  { term: 'Rotate:', detail: 'Left-click and drag across the model to rotate in 360° 3D space.' },
  { term: 'Pan / Move:', detail: 'Right-click and drag (or two-finger drag on trackpad/touch).' },
  { term: 'Zoom:', detail: 'Scroll mouse wheel or pinch-to-zoom on mobile / touchscreen.' },
  { term: 'Inspect / Focus:', detail: 'Click any bone, muscle, or structure to focus the camera and view anatomical details.' },
];

interface ViewerDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  footer: React.ReactNode;
  /** Render target: the viewer itself while it is fullscreen, otherwise the page. */
  container: HTMLElement | null;
  children: React.ReactNode;
}

/**
 * The viewer's dialog shell. It matches `Modal` (sheet on phones, centred from
 * tablet up, focus trap, Escape, backdrop) with one difference: it can be
 * portalled into the viewer. A dialog rendered on the page would sit behind
 * the viewer while it is fullscreen, so help and settings have to follow it.
 */
function ViewerDialog({ open, onClose, title, description, footer, container, children }: ViewerDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal container={container ?? undefined}>
        <Dialog.Overlay className="overlay data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Dialog.Content
          className={cn(
            'dialog fixed z-[var(--z-modal)] flex max-h-[92dvh] w-full flex-col outline-none',
            // Phone: bottom sheet
            'inset-x-0 bottom-0 rounded-b-none border-b-0 pb-safe',
            'data-[state=closed]:animate-sheet-out data-[state=open]:animate-sheet-in',
            // Tablet and up: centred
            'sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[86dvh] sm:w-[calc(100vw-3rem)] sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[var(--radius-4xl)] sm:border-b sm:pb-0',
            'sm:data-[state=closed]:animate-dialog-out sm:data-[state=open]:animate-dialog-in',
          )}
        >
          <span aria-hidden="true" className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-line-strong sm:hidden" />

          <header className="flex shrink-0 items-start justify-between gap-4 px-5 pb-4 pt-4 sm:px-7 sm:pt-6">
            <div className="min-w-0">
              <Dialog.Title className="display text-2xl text-ink wrap-anywhere">{title}</Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-ink-soft">{description}</Dialog.Description>
            </div>
            <Dialog.Close className="btn btn-ghost btn-icon btn-sm shrink-0" aria-label="Close">
              <X className="h-4 w-4" />
            </Dialog.Close>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-5 py-5 sm:px-7 sm:py-6">{children}</div>

          <footer className="flex shrink-0 flex-col-reverse gap-2.5 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-7">
            {footer}
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function AnatomyViewer({
  system,
  genderLabel,
  className,
}: AnatomyViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [customModelId, setCustomModelId] = useState('');
  const [customKey, setCustomKey] = useState('');
  const [activeModelId, setActiveModelId] = useState(system.modelId);
  // Portal target inside the viewer, used for dialogs while it is fullscreen.
  const [dialogHost, setDialogHost] = useState<HTMLDivElement | null>(null);

  // Load custom settings from localStorage if configured
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem('athena_biodigital_key') || '';
      const savedModel = localStorage.getItem(`athena_custom_model_${system.id}`) || '';
      if (savedKey) setCustomKey(savedKey);
      if (savedModel) {
        setCustomModelId(savedModel);
        setActiveModelId(savedModel);
      } else {
        setActiveModelId(system.modelId);
      }
    } catch (e) {
      setActiveModelId(system.modelId);
    }
  }, [system.id, system.modelId]);

  // When system or model changes, reset loading
  useEffect(() => {
    setIsLoading(true);
    setLoadError(false);
  }, [activeModelId, system.id]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.error('Fullscreen request failed:', err);
      });
    } else {
      document.exitFullscreen().catch((err) => {
        console.error('Exit fullscreen failed:', err);
      });
    }
  }, []);

  const handleReload = () => {
    setIsLoading(true);
    setLoadError(false);
    const iframe = containerRef.current?.querySelector('iframe');
    if (iframe) {
      const currentSrc = iframe.src;
      iframe.src = 'about:blank';
      setTimeout(() => {
        iframe.src = currentSrc;
      }, 100);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (customKey.trim()) {
        localStorage.setItem('athena_biodigital_key', customKey.trim());
      } else {
        localStorage.removeItem('athena_biodigital_key');
      }

      if (customModelId.trim()) {
        localStorage.setItem(`athena_custom_model_${system.id}`, customModelId.trim());
        setActiveModelId(customModelId.trim());
      } else {
        localStorage.removeItem(`athena_custom_model_${system.id}`);
        setActiveModelId(system.modelId);
      }
    } catch (err) {}
    setShowSettings(false);
    setIsLoading(true);
  };

  const handleResetSettings = () => {
    try {
      localStorage.removeItem(`athena_custom_model_${system.id}`);
    } catch (e) {}
    setCustomModelId('');
    setActiveModelId(system.modelId);
    setShowSettings(false);
    setIsLoading(true);
  };

  const embedUrl = buildBioDigitalUrl(activeModelId, customKey || undefined);
  const directBioDigitalUrl = `https://human.biodigital.com/viewer/?id=${activeModelId}`;

  // Check if missing a developer key
  const isWithoutKey = !customKey && !process.env.NEXT_PUBLIC_BIODIGITAL_KEY;

  const dialogContainer = isFullscreen ? dialogHost : null;

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative flex w-full flex-col overflow-hidden bg-surface-solid',
        isFullscreen && 'fixed inset-0 z-[var(--z-modal)]',
        className
      )}
    >
      {/* Top action toolbar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-line px-3 py-2.5 sm:px-4">
        {/* Model Badge */}
        <div className="flex min-w-0 flex-1 basis-44 items-center gap-2.5">
          <span className="live-dot text-sage" aria-hidden="true" />
          <p className="min-w-0 text-sm font-semibold text-ink wrap-anywhere">
            {system.name}
            <span className="ml-2 font-normal text-ink-soft">{genderLabel}</span>
          </p>
        </div>

        {/* Action buttons */}
        <div className="ml-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            title="3D Navigation & Controls Guide"
            aria-label="3D Navigation & Controls Guide"
            className={ICON_BUTTON}
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleReload}
            title="Reset / Reload Model"
            aria-label="Reset / Reload Model"
            className={ICON_BUTTON}
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <a
            href={directBioDigitalUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open in Direct BioDigital Viewer (No Key Needed)"
            aria-label="Open in Direct BioDigital Viewer (No Key Needed)"
            className={ICON_BUTTON}
          >
            <ExternalLink className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setShowSettings(true)}
            title="BioDigital Developer Key & Custom Model Settings"
            aria-label={
              isWithoutKey
                ? 'BioDigital Developer Key & Custom Model Settings (developer key required)'
                : 'BioDigital Developer Key & Custom Model Settings'
            }
            className={cn(ICON_BUTTON, isWithoutKey && 'bg-gold-soft text-gold-ink')}
          >
            <Key className="h-4 w-4" weight={isWithoutKey ? 'fill' : 'regular'} />
            {isWithoutKey && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Immersive Fullscreen'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Immersive Fullscreen'}
            aria-pressed={isFullscreen}
            className={ICON_BUTTON}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* BioDigital Key Notification Banner (if user hasn't entered developer key yet) */}
      {isWithoutKey && (
        <div className="flex shrink-0 flex-col gap-3 border-b border-line bg-gold-soft px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <div className="flex min-w-0 items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-gold-ink" weight="fill" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">
                BioDigital Developer Key Required for Iframe Embedding
              </p>
              <p className="mt-0.5 text-sm text-ink-soft">
                BioDigital requires an authorized key to render within an iframe. You can enter your key, or open the model directly in BioDigital (no key required).
              </p>
            </div>
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 lg:shrink-0">
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="btn btn-ink btn-sm"
            >
              <Key className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Enter Key</span>
            </button>
            <a
              href={directBioDigitalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm whitespace-normal py-1.5 leading-tight"
            >
              <span>Direct 3D View (No Key Needed)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Stage: the model, with its loading and error states laid over it */}
      <div className={cn('relative w-full', isFullscreen ? 'min-h-0 flex-1' : 'h-[clamp(24rem,70dvh,44rem)]')}>
        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && !loadError && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              role="status"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-surface-solid px-6 text-center"
            >
              <span className="orb tone-rose mb-4" aria-hidden="true">
                <Loader2 className="animate-spin" />
              </span>
              <p className="display text-xl text-ink">
                Initializing 3D Anatomy Model…
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-ink-soft">
                Connecting to BioDigital Human™ WebGL rendering engine
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Fallback */}
        {loadError && (
          <div
            role="alert"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center overflow-y-auto bg-surface-solid p-6 text-center"
          >
            <span className="orb tone-gold mb-4" aria-hidden="true">
              <AlertTriangle weight="fill" />
            </span>
            <h3 className="display text-xl text-ink">
              Unable to Load 3D Anatomy Viewer
            </h3>
            <p className="mb-5 mt-2 max-w-md text-sm text-ink-soft">
              The external service encountered a loading or network issue.
              You can retry loading, enter a custom developer key, or open the model directly in a new tab.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleReload}
                className="btn btn-primary btn-sm"
              >
                Retry Connection
              </button>
              <a
                href={directBioDigitalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                Open Direct in New Tab <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}

        {/* Actual Interactive 3D iframe */}
        <iframe
          key={embedUrl}
          src={embedUrl}
          title={`BioDigital 3D Human Anatomy Viewer - ${system.name} (${genderLabel})`}
          allow="fullscreen; xr-spatial-tracking; web-share"
          allowFullScreen
          loading="lazy"
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setLoadError(true);
          }}
          className="block h-full w-full border-0 bg-surface-solid"
        />
      </div>

      {/* Bottom Footer Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line px-4 py-2.5 text-xs text-ink-soft">
        <p className="min-w-0 flex-1 basis-52 truncate">
          <span className="font-semibold text-ink">{system.name}:</span>{' '}
          <span>{system.description}</span>
        </p>
        <a
          href="https://www.biodigital.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="link shrink-0"
        >
          BioDigital Human™ 3D Engine
        </a>
      </div>

      {/* Dialogs render here while the viewer is fullscreen */}
      <div ref={setDialogHost} />

      {/* Help Modal */}
      <ViewerDialog
        open={showHelp}
        onClose={() => setShowHelp(false)}
        title="3D Anatomy Controls"
        description="Interactive Navigation Guide"
        container={dialogContainer}
        footer={
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="btn btn-primary"
          >
            Got It
          </button>
        }
      >
        <dl className="ledger">
          {CONTROLS_GUIDE.map((item) => (
            <div key={item.term} className="flex flex-col gap-1 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:gap-5">
              <dt className="shrink-0 text-sm font-bold text-ink sm:w-32">{item.term}</dt>
              <dd className="min-w-0 text-sm text-ink-soft">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </ViewerDialog>

      {/* Settings / Custom Model Modal */}
      <ViewerDialog
        open={showSettings}
        onClose={() => setShowSettings(false)}
        title="BioDigital Key & Settings"
        description="Configure Developer Key or Custom Model"
        container={dialogContainer}
        footer={
          <>
            <button
              type="button"
              onClick={handleResetSettings}
              className="btn btn-ghost sm:mr-auto"
            >
              Reset Defaults
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              form={SETTINGS_FORM_ID}
              className="btn btn-primary"
            >
              Save Key
            </button>
          </>
        }
      >
        <form id={SETTINGS_FORM_ID} onSubmit={handleSaveSettings} className="space-y-5">
          <div>
            <label htmlFor="anatomy-developer-key" className="field-label">
              BioDigital Developer Key (<code>dk</code>):
            </label>
            <input
              id="anatomy-developer-key"
              type="text"
              value={customKey}
              onChange={(e) => setCustomKey(e.target.value)}
              placeholder="e.g. 7f8a9b..."
              className="field font-mono"
            />
            <p className="field-hint flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span>Free developer account at BioDigital:</span>
              <a
                href="https://developer.biodigital.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="link inline-flex items-center gap-1"
              >
                <span>developer.biodigital.com</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </p>
            <p className="field-hint">
              Register an app under <strong>Viewer API</strong> with domain <code>localhost</code> or <code>127.0.0.1</code> to obtain your key.
            </p>
          </div>

          <div>
            <label htmlFor="anatomy-custom-model" className="field-label">
              Custom Model ID (Optional):
            </label>
            <input
              id="anatomy-custom-model"
              type="text"
              value={customModelId}
              onChange={(e) => setCustomModelId(e.target.value)}
              placeholder={system.modelId}
              className="field font-mono"
            />
            <p className="field-hint wrap-anywhere">
              Default model: <span className="font-mono">{system.modelId}</span>
            </p>
          </div>
        </form>
      </ViewerDialog>
    </div>
  );
}
