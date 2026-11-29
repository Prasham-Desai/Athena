'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Undo,
  Redo,
  Pen,
  Highlighter,
  Eraser,
  Type,
  Rectangle,
  Circle,
  LineSegment,
  MoveRight,
  Download,
  FileDown,
  Trash2,
  CheckCheck,
  Loader2,
  AlertCircle,
  X,
  Layers,
  Edit2,
  BookOpen,
  Columns2,
} from '@/components/ui/icons';
import type { NoteDocument, AnnotationItem, AnnotationPoint, AnnotationToolType } from '@/types';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/store/notes-store';
import { Modal } from '@/components/ui/modal';
import { SegmentedControl } from '@/components/ui/segmented-control';

interface DocumentViewerProps {
  note: NoteDocument;
  onClose: () => void;
  onUpdate?: (updated: NoteDocument) => void;
}

const PALETTE_COLORS = [
  { name: 'Red', hex: '#ef4444' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Emerald', hex: '#10b981' },
  { name: 'Amber', hex: '#f59e0b' },
  { name: 'Purple', hex: '#8b5cf6' },
  { name: 'Rose', hex: '#f43f5e' },
  { name: 'Dark', hex: '#1e293b' },
  { name: 'White', hex: '#ffffff' },
];

const HIGHLIGHTER_COLORS = [
  { name: 'Yellow', hex: '#facc15' },
  { name: 'Green', hex: '#4ade80' },
  { name: 'Cyan', hex: '#38bdf8' },
  { name: 'Pink', hex: '#f472b6' },
  { name: 'Orange', hex: '#fb923c' },
];

const PEN_WIDTHS = [2, 4, 6, 8, 12];
const HIGHLIGHTER_WIDTHS = [16, 24, 32, 40];

/* ---------------------------------------------------------------------------
   Presentational pieces of the viewer chrome. They hold no state and add no
   behaviour: every handler is passed in from DocumentViewer.
   --------------------------------------------------------------------------- */

/** On touch screens the compact controls grow to 2.75rem, so no target is under 40px. */
const TOUCH_TARGET = 'pointer-coarse:min-h-11 pointer-coarse:min-w-11';

interface ToolButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Tooltip and accessible name. */
  label: string;
  /** Draws the control as the selected choice (solid ink). */
  active?: boolean;
}

/** A round toolbar control. */
function ToolButton({ label, active = false, className, children, ...props }: ToolButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        'btn btn-icon btn-sm shrink-0',
        TOUCH_TARGET,
        active ? 'btn-ink hover:transform-none' : 'btn-ghost',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** A colour choice: the dot carries the colour, the ink ring marks the selection. */
function SwatchButton({
  name,
  hex,
  selected,
  onSelect,
}: {
  name: string;
  hex: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      title={name}
      aria-label={name}
      aria-pressed={selected}
      className={cn('btn btn-ghost btn-icon btn-sm shrink-0', TOUCH_TARGET)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-5 w-5 rounded-full border border-line-strong transition-transform duration-200',
          selected && 'scale-110 outline outline-2 outline-offset-2 outline-ink',
        )}
        style={{ backgroundColor: hex }}
      />
    </button>
  );
}

/** Hairline between groups of tools. */
function ToolDivider() {
  return <span aria-hidden="true" className="h-6 w-px shrink-0 bg-line" />;
}

export function DocumentViewer({ note, onClose, onUpdate }: DocumentViewerProps) {
  const isPdf = note.file_type === 'pdf';
  const fileUrl = `/api/notes/${note.id}/file`;

  // Document state
  const [numPages, setNumPages] = useState<number>(note.page_count || 1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [zoomScale, setZoomScale] = useState<number>(1.0);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(true);
  const [docLoadError, setDocLoadError] = useState<string | null>(null);

  // Tools & styling
  const [activeTool, setActiveTool] = useState<AnnotationToolType>('pen');
  const [selectedColor, setSelectedColor] = useState<string>('#ef4444');
  const [highlighterColor, setHighlighterColor] = useState<string>('#facc15');
  const [penWidth, setPenWidth] = useState<number>(4);
  const [highlighterWidth, setHighlighterWidth] = useState<number>(24);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  // View mode: single page or two pages side-by-side
  const [viewMode, setViewMode] = useState<'single' | 'double'>('single');

  // Screen responsiveness: automatically fall back to single page mode on narrow screens
  const [isWideScreen, setIsWideScreen] = useState<boolean>(true);
  useEffect(() => {
    function handleResize() {
      setIsWideScreen(window.innerWidth >= 768);
    }
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const effectiveViewMode = isPdf && numPages > 1 && viewMode === 'double' && isWideScreen ? 'double' : 'single';

  // Second page canvas refs (for two-page mode)
  const docCanvas2Ref = useRef<HTMLCanvasElement>(null);
  const drawCanvas2Ref = useRef<HTMLCanvasElement>(null);
  const renderTask2Ref = useRef<any>(null);

  // Active page being annotated/drawn on (currentPage or currentPage + 1)
  const activeDrawingPageRef = useRef<number>(1);

  // Text tool prompt modal state
  const [textModal, setTextModal] = useState<{ x: number; y: number; isOpen: boolean; page: number }>({
    x: 0,
    y: 0,
    isOpen: false,
    page: 1,
  });
  const [textContent, setTextContent] = useState<string>('');
  const [textSize, setTextSize] = useState<number>(18);

  // Rename modal state
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const [renameTitle, setRenameTitle] = useState(note.title);
  const [renameSubtitle, setRenameSubtitle] = useState(note.subtitle || '');
  const [isRenaming, setIsRenaming] = useState(false);

  // Annotations map: pageNumber -> AnnotationItem[]
  const [pageAnnotations, setPageAnnotations] = useState<Record<number, AnnotationItem[]>>({});
  // Undo/Redo history stack: pageNumber -> { past: AnnotationItem[][], future: AnnotationItem[][] }
  const [history, setHistory] = useState<
    Record<number, { past: AnnotationItem[][]; future: AnnotationItem[][] }>
  >({});

  // Autosave status
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error' | 'idle'>('saved');
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Canvases
  const containerRef = useRef<HTMLDivElement>(null);
  const docCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const renderTaskRef = useRef<any>(null);

  // Pointer drawing tracking
  const isDrawingRef = useRef<boolean>(false);
  const currentPointsRef = useRef<AnnotationPoint[]>([]);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);

  const { updateNote } = useNotesStore();

  // -------------------------------------------------------------------------
  // 1. Load initial annotations from DB
  // -------------------------------------------------------------------------
  useEffect(() => {
    let isMounted = true;
    async function loadAnnotations() {
      try {
        const res = await fetch(`/api/notes/${note.id}/annotations`);
        if (res.ok) {
          const json: any = await res.json();
          if (json.success && json.data && isMounted) {
            setPageAnnotations(json.data);
          }
        }
      } catch (err) {
        console.error('Failed to load annotations:', err);
      }
    }
    loadAnnotations();
    return () => {
      isMounted = false;
    };
  }, [note.id]);

  // -------------------------------------------------------------------------
  // 2. Load PDF document using dynamic client-side loader
  // -------------------------------------------------------------------------
  useEffect(() => {
    let isMounted = true;
    if (!isPdf) {
      setNumPages(1);
      setIsLoadingDoc(false);
      return;
    }

    async function getPdfJsLibrary() {
      if (typeof window === 'undefined') return null;
      if ((window as any).pdfjsLib) return (window as any).pdfjsLib;

      return new Promise<any>((resolve, reject) => {
        const existing = document.querySelector('script[data-pdfjs="true"]');
        if (existing) {
          existing.addEventListener('load', () => resolve((window as any).pdfjsLib));
          existing.addEventListener('error', () => reject(new Error('Failed to load PDF.js')));
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
        script.setAttribute('data-pdfjs', 'true');
        script.async = true;
        script.onload = () => {
          const pdfjs = (window as any).pdfjsLib;
          if (pdfjs) {
            pdfjs.GlobalWorkerOptions.workerSrc =
              'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            resolve(pdfjs);
          } else {
            reject(new Error('PDF.js script loaded but library not found'));
          }
        };
        script.onerror = () => reject(new Error('Failed to load PDF.js from CDN'));
        document.head.appendChild(script);
      });
    }

    async function initPdf() {
      setIsLoadingDoc(true);
      setDocLoadError(null);
      try {
        const pdfjs = await getPdfJsLibrary();
        if (!pdfjs) throw new Error('PDF.js unavailable');

        pdfjs.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        const loadingTask = pdfjs.getDocument(fileUrl);
        const doc = await loadingTask.promise;

        if (isMounted) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setIsLoadingDoc(false);
        }
      } catch (err: any) {
        console.error('Error loading PDF:', err);
        if (isMounted) {
          setDocLoadError(err.message || 'Could not load PDF document.');
          setIsLoadingDoc(false);
        }
      }
    }

    initPdf();

    return () => {
      isMounted = false;
    };
  }, [isPdf, fileUrl]);

  // Reset viewport scroll to top whenever page changes
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
  }, [currentPage]);

  // Keyboard navigation shortcuts: Arrow keys / PageUp / PageDown / Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (textModal.isOpen || isRenameOpen) return;
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        const step = effectiveViewMode === 'double' ? 2 : 1;
        setCurrentPage((p) => Math.max(1, p - step));
      } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        const step = effectiveViewMode === 'double' ? 2 : 1;
        setCurrentPage((p) => Math.min(numPages, p + step));
      } else if (e.key === 'Escape') {
        if (isSidebarOpen) {
          setIsSidebarOpen(false);
        } else {
          onClose();
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [effectiveViewMode, numPages, isSidebarOpen, onClose, textModal.isOpen, isRenameOpen]);

  // -------------------------------------------------------------------------
  // 3. Render Page (PDF or Image) onto docCanvasRef & docCanvas2Ref
  // -------------------------------------------------------------------------
  const renderDocumentPage = useCallback(async () => {
    const docCanvas = docCanvasRef.current;
    const drawCanvas = drawCanvasRef.current;
    if (!docCanvas || !drawCanvas) return;

    if (isPdf) {
      if (!pdfDoc) return;
      try {
        // Cancel existing renders if any
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch (e) {
            // ignore cancel error
          }
        }
        if (renderTask2Ref.current) {
          try {
            renderTask2Ref.current.cancel();
          } catch (e) {
            // ignore cancel error
          }
        }

        // Render Page 1 (currentPage)
        const page1 = await pdfDoc.getPage(currentPage);
        const viewport1 = page1.getViewport({ scale: zoomScale * 1.5 });

        // Set dimensions (accounting for devicePixelRatio for ultra-sharp text)
        docCanvas.width = viewport1.width;
        docCanvas.height = viewport1.height;
        docCanvas.style.width = `${viewport1.width / 1.5}px`;
        docCanvas.style.height = `${viewport1.height / 1.5}px`;

        drawCanvas.width = viewport1.width;
        drawCanvas.height = viewport1.height;
        drawCanvas.style.width = `${viewport1.width / 1.5}px`;
        drawCanvas.style.height = `${viewport1.height / 1.5}px`;

        const ctx1 = docCanvas.getContext('2d');
        if (ctx1) {
          const renderContext1 = {
            canvasContext: ctx1,
            viewport: viewport1,
          };
          const task1 = page1.render(renderContext1);
          renderTaskRef.current = task1;
          await task1.promise;
        }

        // Render Page 2 if double mode is active and next page exists
        if (effectiveViewMode === 'double' && currentPage < numPages) {
          const docCanvas2 = docCanvas2Ref.current;
          const drawCanvas2 = drawCanvas2Ref.current;
          if (docCanvas2 && drawCanvas2) {
            const page2 = await pdfDoc.getPage(currentPage + 1);
            const viewport2 = page2.getViewport({ scale: zoomScale * 1.5 });

            docCanvas2.width = viewport2.width;
            docCanvas2.height = viewport2.height;
            docCanvas2.style.width = `${viewport2.width / 1.5}px`;
            docCanvas2.style.height = `${viewport2.height / 1.5}px`;

            drawCanvas2.width = viewport2.width;
            drawCanvas2.height = viewport2.height;
            drawCanvas2.style.width = `${viewport2.width / 1.5}px`;
            drawCanvas2.style.height = `${viewport2.height / 1.5}px`;

            const ctx2 = docCanvas2.getContext('2d');
            if (ctx2) {
              const renderContext2 = {
                canvasContext: ctx2,
                viewport: viewport2,
              };
              const task2 = page2.render(renderContext2);
              renderTask2Ref.current = task2;
              await task2.promise;
            }
          }
        }
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error('Error rendering PDF page:', err);
        }
      }
    } else {
      // Image rendering
      const img = new Image();
      img.src = fileUrl;
      img.onload = () => {
        const maxWidth = 1200 * zoomScale;
        const scale = Math.min(1, maxWidth / img.naturalWidth) * zoomScale;
        const width = img.naturalWidth * scale;
        const height = img.naturalHeight * scale;

        docCanvas.width = width * 1.5;
        docCanvas.height = height * 1.5;
        docCanvas.style.width = `${width}px`;
        docCanvas.style.height = `${height}px`;

        drawCanvas.width = width * 1.5;
        drawCanvas.height = height * 1.5;
        drawCanvas.style.width = `${width}px`;
        drawCanvas.style.height = `${height}px`;

        const ctx = docCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, docCanvas.width, docCanvas.height);
        }
      };
    }
  }, [isPdf, pdfDoc, currentPage, zoomScale, fileUrl, effectiveViewMode, numPages]);

  // -------------------------------------------------------------------------
  // 4. Draw page annotations onto drawCanvasRef & drawCanvas2Ref
  // -------------------------------------------------------------------------
  const redrawAnnotations = useCallback(() => {
    // Redraw Page 1
    const drawCanvas = drawCanvasRef.current;
    if (drawCanvas) {
      const ctx = drawCanvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        const items = pageAnnotations[currentPage] || [];
        const w = drawCanvas.width;
        const h = drawCanvas.height;

        for (const item of items) {
          renderAnnotationItem(ctx, item, w, h);
        }
      }
    }

    // Redraw Page 2 (if in double mode)
    if (effectiveViewMode === 'double' && currentPage < numPages) {
      const drawCanvas2 = drawCanvas2Ref.current;
      if (drawCanvas2) {
        const ctx2 = drawCanvas2.getContext('2d');
        if (ctx2) {
          ctx2.clearRect(0, 0, drawCanvas2.width, drawCanvas2.height);
          const items2 = pageAnnotations[currentPage + 1] || [];
          const w2 = drawCanvas2.width;
          const h2 = drawCanvas2.height;

          for (const item of items2) {
            renderAnnotationItem(ctx2, item, w2, h2);
          }
        }
      }
    }
  }, [currentPage, pageAnnotations, effectiveViewMode, numPages]);

  // Trigger render on page / zoom / viewMode change
  useEffect(() => {
    renderDocumentPage();
  }, [renderDocumentPage]);

  // Trigger annotation redraw when page or annotations change
  useEffect(() => {
    redrawAnnotations();
  }, [redrawAnnotations]);

  // -------------------------------------------------------------------------
  // 5. Annotation item renderer
  // -------------------------------------------------------------------------
  function renderAnnotationItem(
    ctx: CanvasRenderingContext2D,
    item: AnnotationItem,
    w: number,
    h: number
  ) {
    ctx.save();

    if (item.type === 'pen' || item.type === 'highlighter') {
      const isHighlighter = item.type === 'highlighter';
      ctx.strokeStyle = item.color;
      // Adjust stroke width according to canvas resolution multiplier
      ctx.lineWidth = (item.strokeWidth || 4) * 1.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = isHighlighter ? item.opacity || 0.35 : item.opacity || 1.0;

      if (isHighlighter) {
        ctx.globalCompositeOperation = 'multiply';
      }

      const points = item.points || [];
      if (points.length === 1) {
        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(points[0].x * w, points[0].y * h, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (points.length > 1) {
        ctx.beginPath();
        ctx.moveTo(points[0].x * w, points[0].y * h);
        for (let i = 1; i < points.length; i++) {
          ctx.lineTo(points[i].x * w, points[i].y * h);
        }
        ctx.stroke();
      }
    } else if (item.type === 'rect') {
      ctx.strokeStyle = item.color;
      ctx.lineWidth = (item.strokeWidth || 3) * 1.5;
      ctx.globalAlpha = item.opacity || 1.0;
      const x = (item.x || 0) * w;
      const y = (item.y || 0) * h;
      const width = (item.width || 0) * w;
      const height = (item.height || 0) * h;
      ctx.strokeRect(x, y, width, height);
    } else if (item.type === 'circle') {
      ctx.strokeStyle = item.color;
      ctx.lineWidth = (item.strokeWidth || 3) * 1.5;
      ctx.globalAlpha = item.opacity || 1.0;
      const x = (item.x || 0) * w;
      const y = (item.y || 0) * h;
      const width = Math.abs((item.width || 0) * w);
      const height = Math.abs((item.height || 0) * h);
      const radiusX = width / 2;
      const radiusY = height / 2;
      const centerX = x + radiusX;
      const centerY = y + radiusY;

      ctx.beginPath();
      ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (item.type === 'line' || item.type === 'arrow') {
      const points = item.points || [];
      if (points.length >= 2) {
        const x1 = points[0].x * w;
        const y1 = points[0].y * h;
        const x2 = points[1].x * w;
        const y2 = points[1].y * h;

        ctx.strokeStyle = item.color;
        ctx.lineWidth = (item.strokeWidth || 3) * 1.5;
        ctx.lineCap = 'round';
        ctx.globalAlpha = item.opacity || 1.0;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        if (item.type === 'arrow') {
          // Draw arrowhead at (x2, y2)
          const angle = Math.atan2(y2 - y1, x2 - x1);
          const headLength = 15;
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(
            x2 - headLength * Math.cos(angle - Math.PI / 6),
            y2 - headLength * Math.sin(angle - Math.PI / 6)
          );
          ctx.moveTo(x2, y2);
          ctx.lineTo(
            x2 - headLength * Math.cos(angle + Math.PI / 6),
            y2 - headLength * Math.sin(angle + Math.PI / 6)
          );
          ctx.stroke();
        }
      }
    } else if (item.type === 'text') {
      ctx.fillStyle = item.color;
      ctx.font = `600 ${(item.fontSize || 18) * 1.5}px Inter, sans-serif`;
      ctx.globalAlpha = item.opacity || 1.0;
      const x = (item.x || 0) * w;
      const y = (item.y || 0) * h;
      ctx.fillText(item.text || '', x, y);
    }

    ctx.restore();
  }

  // -------------------------------------------------------------------------
  // 6. Autosave mechanism with debouncing
  // -------------------------------------------------------------------------
  const savePageAnnotations = useCallback(
    async (page: number, items: AnnotationItem[]) => {
      setSaveStatus('saving');
      try {
        const res = await fetch(`/api/notes/${note.id}/annotations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            page_number: page,
            annotations: items,
          }),
        });

        if (res.ok) {
          setSaveStatus('saved');
        } else {
          setSaveStatus('error');
        }
      } catch (e) {
        console.error('Failed to save annotations:', e);
        setSaveStatus('error');
      }
    },
    [note.id]
  );

  const triggerAutosave = useCallback(
    (page: number, newItems: AnnotationItem[]) => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      setSaveStatus('saving');
      saveTimeoutRef.current = setTimeout(() => {
        savePageAnnotations(page, newItems);
      }, 750);
    },
    [savePageAnnotations]
  );

  // -------------------------------------------------------------------------
  // 7. Push Annotation & History Stack
  // -------------------------------------------------------------------------
  const pushNewAnnotation = useCallback(
    (item: AnnotationItem, targetPage: number = activeDrawingPageRef.current) => {
      const currentList = pageAnnotations[targetPage] || [];
      const updatedList = [...currentList, item];

      // Update history for Undo/Redo
      const curHistory = history[targetPage] || { past: [], future: [] };
      setHistory((prev) => ({
        ...prev,
        [targetPage]: {
          past: [...curHistory.past, currentList],
          future: [],
        },
      }));

      // Update annotations state
      setPageAnnotations((prev) => ({
        ...prev,
        [targetPage]: updatedList,
      }));

      // Autosave
      triggerAutosave(targetPage, updatedList);
    },
    [pageAnnotations, history, triggerAutosave]
  );

  const handleUndo = useCallback(() => {
    const activePage = activeDrawingPageRef.current;
    const pageToUndo =
      (history[activePage]?.past?.length || 0) > 0
        ? activePage
        : (history[currentPage]?.past?.length || 0) > 0
        ? currentPage
        : effectiveViewMode === 'double' && (history[currentPage + 1]?.past?.length || 0) > 0
        ? currentPage + 1
        : currentPage;

    const curHistory = history[pageToUndo];
    if (!curHistory || curHistory.past.length === 0) return;

    const previousState = curHistory.past[curHistory.past.length - 1];
    const newPast = curHistory.past.slice(0, curHistory.past.length - 1);
    const currentList = pageAnnotations[pageToUndo] || [];

    setHistory((prev) => ({
      ...prev,
      [pageToUndo]: {
        past: newPast,
        future: [currentList, ...curHistory.future],
      },
    }));

    setPageAnnotations((prev) => ({
      ...prev,
      [pageToUndo]: previousState,
    }));

    triggerAutosave(pageToUndo, previousState);
  }, [currentPage, effectiveViewMode, history, pageAnnotations, triggerAutosave]);

  const handleRedo = useCallback(() => {
    const activePage = activeDrawingPageRef.current;
    const pageToRedo =
      (history[activePage]?.future?.length || 0) > 0
        ? activePage
        : (history[currentPage]?.future?.length || 0) > 0
        ? currentPage
        : effectiveViewMode === 'double' && (history[currentPage + 1]?.future?.length || 0) > 0
        ? currentPage + 1
        : currentPage;

    const curHistory = history[pageToRedo];
    if (!curHistory || curHistory.future.length === 0) return;

    const nextState = curHistory.future[0];
    const newFuture = curHistory.future.slice(1);
    const currentList = pageAnnotations[pageToRedo] || [];

    setHistory((prev) => ({
      ...prev,
      [pageToRedo]: {
        past: [...curHistory.past, currentList],
        future: newFuture,
      },
    }));

    setPageAnnotations((prev) => ({
      ...prev,
      [pageToRedo]: nextState,
    }));

    triggerAutosave(pageToRedo, nextState);
  }, [currentPage, effectiveViewMode, history, pageAnnotations, triggerAutosave]);

  const handleClearPage = useCallback(() => {
    const pageToClear =
      effectiveViewMode === 'double' && activeDrawingPageRef.current === currentPage + 1
        ? currentPage + 1
        : currentPage;

    if (confirm(`Clear all annotations on Page ${pageToClear}?`)) {
      const currentList = pageAnnotations[pageToClear] || [];
      const curHistory = history[pageToClear] || { past: [], future: [] };

      setHistory((prev) => ({
        ...prev,
        [pageToClear]: {
          past: [...curHistory.past, currentList],
          future: [],
        },
      }));

      setPageAnnotations((prev) => ({
        ...prev,
        [pageToClear]: [],
      }));

      triggerAutosave(pageToClear, []);
    }
  }, [currentPage, effectiveViewMode, pageAnnotations, history, triggerAutosave]);

  // -------------------------------------------------------------------------
  // 8. Eraser tool: Remove strokes / shapes on click or swipe
  // -------------------------------------------------------------------------
  const eraseNearPoint = useCallback(
    (normX: number, normY: number, targetPage: number = activeDrawingPageRef.current) => {
      const items = pageAnnotations[targetPage] || [];
      if (items.length === 0) return;

      const threshold = 0.035; // Normalized hit detection threshold
      const remaining: AnnotationItem[] = [];
      let erasedAny = false;

      for (const item of items) {
        let hit = false;
        if (item.type === 'pen' || item.type === 'highlighter') {
          for (const p of item.points || []) {
            const dist = Math.hypot(p.x - normX, p.y - normY);
            if (dist < threshold) {
              hit = true;
              break;
            }
          }
        } else if (item.type === 'rect' || item.type === 'circle') {
          const x = item.x || 0;
          const y = item.y || 0;
          const w = item.width || 0;
          const h = item.height || 0;
          if (normX >= x && normX <= x + w && normY >= y && normY <= y + h) {
            hit = true;
          }
        } else if (item.type === 'text') {
          const x = item.x || 0;
          const y = item.y || 0;
          if (Math.hypot(x - normX, y - normY) < 0.05) {
            hit = true;
          }
        } else if (item.type === 'line' || item.type === 'arrow') {
          const pts = item.points || [];
          if (pts.length >= 2) {
            const p1 = pts[0];
            const p2 = pts[1];
            // Point to line segment distance
            const l2 = Math.hypot(p2.x - p1.x, p2.y - p1.y) ** 2;
            if (l2 === 0) {
              hit = Math.hypot(normX - p1.x, normY - p1.y) < threshold;
            } else {
              const t = Math.max(
                0,
                Math.min(1, ((normX - p1.x) * (p2.x - p1.x) + (normY - p1.y) * (p2.y - p1.y)) / l2)
              );
              const projX = p1.x + t * (p2.x - p1.x);
              const projY = p1.y + t * (p2.y - p1.y);
              hit = Math.hypot(normX - projX, normY - projY) < threshold;
            }
          }
        }

        if (hit) {
          erasedAny = true;
        } else {
          remaining.push(item);
        }
      }

      if (erasedAny) {
        const curHistory = history[targetPage] || { past: [], future: [] };
        setHistory((prev) => ({
          ...prev,
          [targetPage]: {
            past: [...curHistory.past, items],
            future: [],
          },
        }));

        setPageAnnotations((prev) => ({
          ...prev,
          [targetPage]: remaining,
        }));

        triggerAutosave(targetPage, remaining);
      }
    },
    [pageAnnotations, history, triggerAutosave]
  );

  // -------------------------------------------------------------------------
  // 9. Pointer Event Handlers for Drawing & Shapes
  // -------------------------------------------------------------------------
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const normX = Math.max(0, Math.min(1, clientX / rect.width));
    const normY = Math.max(0, Math.min(1, clientY / rect.height));

    return { x: clientX, y: clientY, normX, normY };
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>,
    targetPage: number = currentPage
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    activeDrawingPageRef.current = targetPage;
    const { normX, normY } = getCanvasCoords(e);

    if (activeTool === 'eraser') {
      isDrawingRef.current = true;
      eraseNearPoint(normX, normY, targetPage);
      return;
    }

    if (activeTool === 'text') {
      setTextModal({ x: normX, y: normY, isOpen: true, page: targetPage });
      return;
    }

    isDrawingRef.current = true;
    startPointRef.current = { x: normX, y: normY };

    if (activeTool === 'pen' || activeTool === 'highlighter') {
      currentPointsRef.current = [{ x: normX, y: normY }];
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const { normX, normY } = getCanvasCoords(e);
    const targetPage = activeDrawingPageRef.current;

    if (activeTool === 'eraser') {
      eraseNearPoint(normX, normY, targetPage);
      return;
    }

    const targetCanvas =
      targetPage === currentPage ? drawCanvasRef.current : drawCanvas2Ref.current;
    if (!targetCanvas) return;
    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return;

    if (activeTool === 'pen' || activeTool === 'highlighter') {
      currentPointsRef.current.push({ x: normX, y: normY });

      // Immediate visual preview of the active freehand stroke
      redrawAnnotations();
      renderAnnotationItem(
        ctx,
        {
          id: 'temp',
          type: activeTool,
          points: currentPointsRef.current,
          color: activeTool === 'pen' ? selectedColor : highlighterColor,
          strokeWidth: activeTool === 'pen' ? penWidth : highlighterWidth,
          opacity: activeTool === 'pen' ? 1.0 : 0.35,
        },
        targetCanvas.width,
        targetCanvas.height
      );
      return;
    }

    // Dynamic shape preview while dragging
    if (['rect', 'circle', 'line', 'arrow'].includes(activeTool) && startPointRef.current) {
      redrawAnnotations();

      const start = startPointRef.current;
      let tempItem: AnnotationItem;

      if (activeTool === 'rect') {
        const x = Math.min(start.x, normX);
        const y = Math.min(start.y, normY);
        const width = Math.abs(normX - start.x);
        const height = Math.abs(normY - start.y);
        tempItem = {
          id: 'temp',
          type: 'rect',
          x,
          y,
          width,
          height,
          color: selectedColor,
          strokeWidth: penWidth,
          opacity: 1.0,
        };
      } else if (activeTool === 'circle') {
        const x = Math.min(start.x, normX);
        const y = Math.min(start.y, normY);
        const width = Math.abs(normX - start.x);
        const height = Math.abs(normY - start.y);
        tempItem = {
          id: 'temp',
          type: 'circle',
          x,
          y,
          width,
          height,
          color: selectedColor,
          strokeWidth: penWidth,
          opacity: 1.0,
        };
      } else {
        tempItem = {
          id: 'temp',
          type: activeTool,
          points: [start, { x: normX, y: normY }],
          color: selectedColor,
          strokeWidth: penWidth,
          opacity: 1.0,
        };
      }

      renderAnnotationItem(ctx, tempItem, targetCanvas.width, targetCanvas.height);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const targetPage = activeDrawingPageRef.current;
    const { normX, normY } = getCanvasCoords(e);

    if (activeTool === 'eraser') return;

    if (activeTool === 'pen' || activeTool === 'highlighter') {
      if (currentPointsRef.current.length > 0) {
        pushNewAnnotation(
          {
            id: `anno_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            type: activeTool,
            points: [...currentPointsRef.current],
            color: activeTool === 'pen' ? selectedColor : highlighterColor,
            strokeWidth: activeTool === 'pen' ? penWidth : highlighterWidth,
            opacity: activeTool === 'pen' ? 1.0 : 0.35,
          },
          targetPage
        );
      }
      currentPointsRef.current = [];
      return;
    }

    if (['rect', 'circle', 'line', 'arrow'].includes(activeTool) && startPointRef.current) {
      const start = startPointRef.current;
      startPointRef.current = null;

      if (activeTool === 'rect') {
        const x = Math.min(start.x, normX);
        const y = Math.min(start.y, normY);
        const width = Math.abs(normX - start.x);
        const height = Math.abs(normY - start.y);
        if (width > 0.005 || height > 0.005) {
          pushNewAnnotation(
            {
              id: `anno_${Date.now()}`,
              type: 'rect',
              x,
              y,
              width,
              height,
              color: selectedColor,
              strokeWidth: penWidth,
              opacity: 1.0,
            },
            targetPage
          );
        }
      } else if (activeTool === 'circle') {
        const x = Math.min(start.x, normX);
        const y = Math.min(start.y, normY);
        const width = Math.abs(normX - start.x);
        const height = Math.abs(normY - start.y);
        if (width > 0.005 || height > 0.005) {
          pushNewAnnotation(
            {
              id: `anno_${Date.now()}`,
              type: 'circle',
              x,
              y,
              width,
              height,
              color: selectedColor,
              strokeWidth: penWidth,
              opacity: 1.0,
            },
            targetPage
          );
        }
      } else {
        const dist = Math.hypot(normX - start.x, normY - start.y);
        if (dist > 0.01) {
          pushNewAnnotation(
            {
              id: `anno_${Date.now()}`,
              type: activeTool,
              points: [start, { x: normX, y: normY }],
              color: selectedColor,
              strokeWidth: penWidth,
              opacity: 1.0,
            },
            targetPage
          );
        }
      }
    }
  };

  // Submit text annotation
  const handleAddText = () => {
    if (!textContent.trim()) {
      setTextModal({ x: 0, y: 0, isOpen: false, page: currentPage });
      return;
    }

    const targetPage = textModal.page || currentPage;
    pushNewAnnotation(
      {
        id: `anno_${Date.now()}`,
        type: 'text',
        x: textModal.x,
        y: textModal.y,
        text: textContent.trim(),
        color: selectedColor,
        fontSize: textSize,
        strokeWidth: 2,
        opacity: 1.0,
      },
      targetPage
    );

    setTextContent('');
    setTextModal({ x: 0, y: 0, isOpen: false, page: currentPage });
  };

  // -------------------------------------------------------------------------
  // 10. Export Annotated Document
  // -------------------------------------------------------------------------
  const handleExportAnnotated = async () => {
    setIsExporting(true);
    try {
      const docCanvas = docCanvasRef.current;
      const drawCanvas = drawCanvasRef.current;
      if (!docCanvas || !drawCanvas) return;

      // Merge base canvas + annotation overlay (if two-page mode, merge both pages side by side)
      const exportCanvas = document.createElement('canvas');
      const isTwoPage =
        effectiveViewMode === 'double' &&
        currentPage < numPages &&
        Boolean(docCanvas2Ref.current) &&
        Boolean(drawCanvas2Ref.current);

      if (isTwoPage) {
        const docCanvas2 = docCanvas2Ref.current!;
        const drawCanvas2 = drawCanvas2Ref.current!;
        const gap = 24;
        exportCanvas.width = docCanvas.width + docCanvas2.width + gap;
        exportCanvas.height = Math.max(docCanvas.height, docCanvas2.height);
        const exportCtx = exportCanvas.getContext('2d');
        if (!exportCtx) return;

        // Dark background for book spread
        exportCtx.fillStyle = '#0f172a';
        exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

        // Page 1
        exportCtx.drawImage(docCanvas, 0, 0);
        exportCtx.drawImage(drawCanvas, 0, 0);

        // Page 2
        exportCtx.drawImage(docCanvas2, docCanvas.width + gap, 0);
        exportCtx.drawImage(drawCanvas2, docCanvas.width + gap, 0);
      } else {
        exportCanvas.width = docCanvas.width;
        exportCanvas.height = docCanvas.height;
        const exportCtx = exportCanvas.getContext('2d');
        if (!exportCtx) return;

        exportCtx.drawImage(docCanvas, 0, 0);
        exportCtx.drawImage(drawCanvas, 0, 0);
      }

      // Download as high-resolution PNG
      exportCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const pageLabel = isTwoPage
          ? `Pages${currentPage}-${currentPage + 1}`
          : `Page${currentPage}`;
        a.download = `${note.title}_${pageLabel}_Annotated.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        setIsExporting(false);
      }, 'image/png');
    } catch (e) {
      console.error('Export failed:', e);
      setIsExporting(false);
      alert('Failed to export annotated document.');
    }
  };

  // -------------------------------------------------------------------------
  // 11. Rename Note (Title & Subtitle)
  // -------------------------------------------------------------------------
  const handleSaveRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTitle.trim()) return;

    setIsRenaming(true);
    try {
      const updated = await updateNote(note.id, {
        title: renameTitle.trim(),
        subtitle: renameSubtitle.trim() || undefined,
      });
      if (onUpdate) onUpdate(updated);
      setIsRenameOpen(false);
    } catch (err) {
      alert('Failed to update title and subtitle');
    } finally {
      setIsRenaming(false);
    }
  };

  const canUndo =
    (history[currentPage]?.past?.length || 0) > 0 ||
    (effectiveViewMode === 'double' && (history[currentPage + 1]?.past?.length || 0) > 0);
  const canRedo =
    (history[currentPage]?.future?.length || 0) > 0 ||
    (effectiveViewMode === 'double' && (history[currentPage + 1]?.future?.length || 0) > 0);

  const viewer = (
    <div className="fixed inset-0 z-[var(--z-modal)] flex flex-col overflow-hidden bg-paper pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] font-sans text-ink">
      {/* ================= TOP BAR & ANNOTATION TOOLS ================= */}
      <div className="relative z-[var(--z-sticky)] shrink-0 bg-surface-solid pt-[env(safe-area-inset-top)] shadow-sm">
        {/* Top bar. Phones: a title row, then a status and actions row. */}
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-line px-3 py-2 sm:flex-nowrap sm:gap-x-3 sm:px-4">
          {/* Left: Back, Title & Subtitle */}
          <button
            type="button"
            onClick={() => {
              // Flush pending save before closing
              if (saveTimeoutRef.current) {
                clearTimeout(saveTimeoutRef.current);
                savePageAnnotations(currentPage, pageAnnotations[currentPage] || []);
              }
              onClose();
            }}
            className="btn btn-ghost btn-icon shrink-0"
            title="Back to Notes"
            aria-label="Back to Notes"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex min-w-0 flex-1 items-center gap-1">
            <div className="min-w-0">
              <h2 className="display truncate text-lg text-ink" title={note.title}>
                {note.title}
              </h2>
              {note.subtitle && (
                <p className="truncate text-sm text-ink-soft">{note.subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsRenameOpen(true)}
              className={cn('btn btn-ghost btn-icon btn-sm shrink-0', TOUCH_TARGET)}
              title="Edit Title & Subtitle"
              aria-label="Edit title and subtitle"
            >
              <Edit2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Right: Save Status, Pages, Download & Export */}
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:shrink-0 sm:flex-nowrap sm:gap-3">
            {/* Autosave status */}
            <div className="flex min-w-0 items-center gap-1.5">
              {saveStatus === 'saved' && (
                <span className="tag tag-sage">
                  <CheckCheck weight="bold" aria-hidden="true" />
                  Saved
                </span>
              )}
              {saveStatus === 'saving' && (
                <span className="tag tag-gold">
                  <Loader2 className="animate-spin" weight="bold" aria-hidden="true" />
                  Saving...
                </span>
              )}
              {saveStatus === 'error' && (
                <>
                  <span className="tag tag-berry max-sm:sr-only">Not saved</span>
                  <button
                    type="button"
                    onClick={() =>
                      savePageAnnotations(currentPage, pageAnnotations[currentPage] || [])
                    }
                    className={cn('btn btn-danger-outline btn-sm', TOUCH_TARGET)}
                    title="Annotations were not saved. Retry"
                  >
                    <AlertCircle className="h-4 w-4" weight="fill" aria-hidden="true" />
                    Retry
                  </button>
                </>
              )}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              {/* Pages panel toggle */}
              {isPdf && numPages > 1 && (
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen((v) => !v)}
                  aria-expanded={isSidebarOpen}
                  aria-controls="doc-viewer-pages"
                  className={cn(
                    'btn btn-icon btn-sm',
                    TOUCH_TARGET,
                    isSidebarOpen ? 'btn-ink' : 'btn-outline'
                  )}
                  title="Pages"
                  aria-label="Pages"
                >
                  <Layers
                    className="h-4 w-4"
                    weight={isSidebarOpen ? 'fill' : 'regular'}
                    aria-hidden="true"
                  />
                </button>
              )}

              {/* Download Original File */}
              <a
                href={`/api/notes/${note.id}/file?download=true`}
                download={note.file_name}
                className={cn('btn btn-outline btn-icon btn-sm', TOUCH_TARGET)}
                title="Download Original File"
                aria-label="Download original file"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
              </a>

              {/* Export Annotated Document */}
              <button
                type="button"
                onClick={handleExportAnnotated}
                disabled={isExporting}
                className={cn('btn btn-primary btn-sm', TOUCH_TARGET)}
                title="Export Annotated Page"
              >
                {isExporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Export</span>
              </button>
            </div>
          </div>
        </header>

        {/* Annotation tools. Touch screens scroll this row sideways inside itself;
            with a mouse it wraps instead, so no tool is ever out of reach. */}
        <div
          role="group"
          aria-label="Annotation tools"
          className="flex select-none items-stretch border-b border-line"
        >
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1 overflow-x-auto px-3 py-1.5 scrollbar-none pointer-coarse:flex-nowrap sm:px-4">
            {/* GROUP A: Drawing tools */}
            <div className="flex shrink-0 items-center gap-0.5">
              <ToolButton
                label="Pen"
                active={activeTool === 'pen'}
                aria-pressed={activeTool === 'pen'}
                onClick={() => setActiveTool('pen')}
              >
                <Pen
                  className="h-4 w-4"
                  weight={activeTool === 'pen' ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
              </ToolButton>

              <ToolButton
                label="Highlighter"
                active={activeTool === 'highlighter'}
                aria-pressed={activeTool === 'highlighter'}
                onClick={() => setActiveTool('highlighter')}
              >
                <Highlighter
                  className="h-4 w-4"
                  weight={activeTool === 'highlighter' ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
              </ToolButton>

              <ToolButton
                label="Eraser"
                active={activeTool === 'eraser'}
                aria-pressed={activeTool === 'eraser'}
                onClick={() => setActiveTool('eraser')}
              >
                <Eraser
                  className="h-4 w-4"
                  weight={activeTool === 'eraser' ? 'fill' : 'regular'}
                  aria-hidden="true"
                />
              </ToolButton>
            </div>

            <ToolDivider />

            {/* GROUP B: Shapes & text */}
            <div className="flex shrink-0 items-center gap-0.5">
              {[
                { tool: 'text' as const, Icon: Type, label: 'Text' },
                { tool: 'rect' as const, Icon: Rectangle, label: 'Rectangle' },
                { tool: 'circle' as const, Icon: Circle, label: 'Circle' },
                { tool: 'line' as const, Icon: LineSegment, label: 'Line' },
                { tool: 'arrow' as const, Icon: MoveRight, label: 'Arrow' },
              ].map(({ tool, Icon, label }) => (
                <ToolButton
                  key={tool}
                  label={label}
                  active={activeTool === tool}
                  aria-pressed={activeTool === tool}
                  onClick={() => setActiveTool(tool)}
                >
                  <Icon
                    className="h-4 w-4"
                    weight={activeTool === tool ? 'bold' : 'regular'}
                    aria-hidden="true"
                  />
                </ToolButton>
              ))}
            </div>

            <ToolDivider />

            {/* GROUP C: Color palette + thickness — context-sensitive */}
            {activeTool === 'highlighter' ? (
              <>
                <div
                  role="group"
                  aria-label="Highlighter colour"
                  className="flex min-w-0 flex-wrap items-center pointer-coarse:shrink-0 pointer-coarse:flex-nowrap"
                >
                  {HIGHLIGHTER_COLORS.map((c) => (
                    <SwatchButton
                      key={c.name}
                      name={c.name}
                      hex={c.hex}
                      selected={highlighterColor === c.hex}
                      onSelect={() => setHighlighterColor(c.hex)}
                    />
                  ))}
                </div>
                <ToolDivider />
                <div
                  role="group"
                  aria-label="Highlighter width"
                  className="flex shrink-0 items-center gap-0.5"
                >
                  {HIGHLIGHTER_WIDTHS.map((w) => (
                    <ToolButton
                      key={w}
                      label={`Highlighter width ${w}`}
                      active={highlighterWidth === w}
                      aria-pressed={highlighterWidth === w}
                      onClick={() => setHighlighterWidth(w)}
                      className="num"
                    >
                      {w}
                    </ToolButton>
                  ))}
                </div>
              </>
            ) : activeTool !== 'eraser' ? (
              <>
                <div
                  role="group"
                  aria-label="Colour"
                  className="flex min-w-0 flex-wrap items-center pointer-coarse:shrink-0 pointer-coarse:flex-nowrap"
                >
                  {PALETTE_COLORS.map((c) => (
                    <SwatchButton
                      key={c.name}
                      name={c.name}
                      hex={c.hex}
                      selected={selectedColor === c.hex}
                      onSelect={() => setSelectedColor(c.hex)}
                    />
                  ))}
                </div>
                <ToolDivider />
                <div
                  role="group"
                  aria-label="Stroke width"
                  className="flex shrink-0 items-center gap-0.5"
                >
                  {PEN_WIDTHS.map((w) => (
                    <ToolButton
                      key={w}
                      label={`Stroke width ${w}`}
                      active={penWidth === w}
                      aria-pressed={penWidth === w}
                      onClick={() => setPenWidth(w)}
                      className="num"
                    >
                      {w}
                    </ToolButton>
                  ))}
                </div>
              </>
            ) : (
              <span className="shrink-0 whitespace-nowrap px-1 text-sm text-ink-soft">
                Tap a stroke to erase
              </span>
            )}

            <ToolDivider />

            {/* GROUP D: Clear the page */}
            <ToolButton
              label="Clear Current Page"
              onClick={handleClearPage}
              className="text-berry-ink hover:bg-berry-soft hover:text-berry-ink"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
          </div>

          {/* Undo / redo stay pinned beside the scrolling tools */}
          <div className="flex shrink-0 items-center gap-0.5 border-l border-line px-2 sm:px-3">
            <ToolButton label="Undo" onClick={handleUndo} disabled={!canUndo}>
              <Undo className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
            <ToolButton label="Redo" onClick={handleRedo} disabled={!canRedo}>
              <Redo className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
          </div>
        </div>
      </div>

      {/* ================= MAIN WORKSPACE & PAGES PANEL ================= */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden bg-well">
        {/* Document Canvas Container */}
        <div
          ref={containerRef}
          className="relative min-w-0 flex-1 overflow-auto overscroll-contain p-3 sm:p-6"
        >
          {isLoadingDoc && (
            <div
              role="status"
              className="flex min-h-full flex-col items-center justify-center gap-3 text-center"
            >
              <Loader2 className="h-8 w-8 animate-spin text-rose" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink-soft">Loading document...</p>
            </div>
          )}

          {docLoadError && (
            <div className="flex min-h-full items-center justify-center">
              <div role="alert" className="card w-full max-w-md p-6 text-center sm:p-8">
                <span className="orb tone-berry">
                  <AlertCircle weight="fill" aria-hidden="true" />
                </span>
                <h3 className="display mt-4 text-xl text-ink">Failed to open document</h3>
                <p className="mt-2 text-sm text-ink-soft wrap-anywhere">{docLoadError}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="btn btn-outline mt-5"
                >
                  Reload Athena
                </button>
              </div>
            </div>
          )}

          {/* Canvas Wrapper — single page or two-page side by side.
              Shrink-to-fit with auto margins: centred while it fits, and it
              starts at the left edge once zoomed wider than the viewport, so
              every part of the page stays reachable by scrolling. */}
          <div
            className={cn(
              'mx-auto flex w-max items-start gap-4',
              (isLoadingDoc || docLoadError) && 'hidden'
            )}
            style={{
              cursor: activeTool === 'text' ? 'text' : 'crosshair',
            }}
          >
            {/* Page 1 (Current Page). The sheet is white in both themes: it backs the document itself. */}
            <div className="relative shrink-0 select-none overflow-hidden rounded-sm bg-on-brand shadow-xl">
              <canvas ref={docCanvasRef} className="block pointer-events-none" />
              <canvas
                ref={drawCanvasRef}
                onPointerDown={(e) => handlePointerDown(e, currentPage)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                className="absolute inset-0 touch-none"
              />
            </div>

            {/* Page 2 — rendered in double-page mode when a second page exists */}
            {effectiveViewMode === 'double' && isPdf && currentPage < numPages && (
              <div className="relative shrink-0 select-none overflow-hidden rounded-sm bg-on-brand shadow-xl">
                <canvas ref={docCanvas2Ref} className="block pointer-events-none" />
                <canvas
                  ref={drawCanvas2Ref}
                  onPointerDown={(e) => handlePointerDown(e, currentPage + 1)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className="absolute inset-0 touch-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Collapsible Pages Panel: floats over the canvas on phones and tablets, docks beside it on desktop */}
        <AnimatePresence>
          {isSidebarOpen && isPdf && numPages > 1 && (
            <motion.aside
              id="doc-viewer-pages"
              aria-label="Pages"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="popover absolute inset-y-2 right-2 z-[var(--z-sticky)] flex w-[min(18rem,calc(100%-1rem))] flex-col overflow-hidden lg:static lg:w-72 lg:shrink-0 lg:rounded-none lg:border-y-0 lg:border-r-0 lg:shadow-none"
            >
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line py-2 pl-4 pr-2">
                <h3 className="eyebrow">
                  Pages <span className="num">({numPages})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(false)}
                  className={cn('btn btn-ghost btn-icon btn-sm', TOUCH_TARGET)}
                  title="Close"
                  aria-label="Close pages"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <ul className="grid min-h-0 flex-1 auto-rows-min grid-cols-3 gap-2 overflow-y-auto overscroll-contain p-3">
                {Array.from({ length: numPages }, (_, i) => i + 1).map((p) => {
                  const hasAnnotations = (pageAnnotations[p]?.length || 0) > 0;
                  const isCurrent =
                    currentPage === p || (effectiveViewMode === 'double' && currentPage + 1 === p);
                  return (
                    <li key={p}>
                      <button
                        type="button"
                        onClick={() => {
                          if (effectiveViewMode === 'double' && p % 2 === 0) {
                            setCurrentPage(p - 1);
                          } else {
                            setCurrentPage(p);
                          }
                        }}
                        aria-current={isCurrent ? 'page' : undefined}
                        aria-label={
                          hasAnnotations
                            ? `Page ${p}, ${pageAnnotations[p].length} annotations`
                            : `Page ${p}`
                        }
                        className={cn(
                          'flex min-h-15 w-full flex-col items-center justify-center gap-0.5 rounded-2xl border px-1 py-1.5 text-center transition-colors duration-200',
                          isCurrent
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line bg-surface-solid text-ink hover:border-line-strong hover:bg-well'
                        )}
                      >
                        <span className="figure text-xl">{p}</span>
                        {hasAnnotations && (
                          <span
                            className={cn(
                              'num flex items-center gap-1 text-2xs font-bold',
                              isCurrent ? 'text-paper' : 'text-sage-ink'
                            )}
                          >
                            <Pen className="h-3 w-3" weight="fill" aria-hidden="true" />
                            {pageAnnotations[p].length}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* ================= PAGE NAVIGATION, VIEW MODE & ZOOM ================= */}
      <footer className="shrink-0 select-none border-t border-line bg-surface-solid pb-safe">
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-1.5 py-1.5 sm:gap-x-3 sm:px-4">
          {/* PDF Page Navigation */}
          {isPdf && numPages > 0 && (
            <div
              role="group"
              aria-label="Page navigation"
              className="flex shrink-0 items-center gap-0.5 rounded-full bg-well p-0.5 sm:p-1"
            >
              <ToolButton
                label="Previous Page"
                disabled={currentPage <= 1}
                onClick={() => {
                  const step = effectiveViewMode === 'double' ? 2 : 1;
                  setCurrentPage((p) => Math.max(1, p - step));
                }}
              >
                <ChevronLeft className="h-4 w-4" weight="bold" aria-hidden="true" />
              </ToolButton>
              <span
                aria-live="polite"
                aria-atomic="true"
                className="num min-w-14 whitespace-nowrap px-1 text-center text-sm font-semibold text-ink"
              >
                {effectiveViewMode === 'double' && currentPage < numPages
                  ? `${currentPage}–${currentPage + 1} / ${numPages}`
                  : `${currentPage} / ${numPages}`}
              </span>
              <ToolButton
                label="Next Page"
                disabled={
                  effectiveViewMode === 'double'
                    ? currentPage + 1 >= numPages
                    : currentPage >= numPages
                }
                onClick={() => {
                  const step = effectiveViewMode === 'double' ? 2 : 1;
                  setCurrentPage((p) => Math.min(numPages, p + step));
                }}
              >
                <ChevronRight className="h-4 w-4" weight="bold" aria-hidden="true" />
              </ToolButton>
            </div>
          )}

          {/* View mode toggle (single / two-page) — only for multi-page PDFs, and only
              from 768px up: below that the viewer always shows a single page. */}
          {isPdf && numPages > 1 && (
            <SegmentedControl
              value={effectiveViewMode}
              onChange={(mode) => {
                if (mode === 'single') {
                  setViewMode('single');
                } else {
                  setViewMode('double');
                  // Ensure currentPage is odd so it pairs 1-2, 3-4, 5-6, etc.
                  setCurrentPage((p) => (p % 2 === 0 ? Math.max(1, p - 1) : p));
                }
              }}
              options={[
                { value: 'single', label: 'Single', icon: BookOpen },
                { value: 'double', label: 'Two Pages', icon: Columns2 },
              ]}
              layoutId="doc-viewer-view-mode"
              ariaLabel="Page layout"
              className="hidden shrink-0 md:inline-flex"
            />
          )}

          {/* Zoom controls: the percentage doubles as the reset button */}
          <div
            role="group"
            aria-label="Zoom"
            className="flex shrink-0 items-center gap-0.5 rounded-full bg-well p-0.5 sm:p-1"
          >
            <ToolButton
              label="Zoom Out"
              onClick={() => setZoomScale((s) => Math.max(0.5, +(s - 0.15).toFixed(2)))}
            >
              <ZoomOut className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
            <button
              type="button"
              onClick={() => setZoomScale(1.0)}
              className={cn('btn btn-ghost btn-sm num min-w-12 px-1.5 text-sm text-ink', TOUCH_TARGET)}
              title="Reset Zoom"
              aria-label={`Zoom ${Math.round(zoomScale * 100)}%. Reset Zoom`}
            >
              {Math.round(zoomScale * 100)}%
            </button>
            <ToolButton
              label="Zoom In"
              onClick={() => setZoomScale((s) => Math.min(2.5, +(s + 0.15).toFixed(2)))}
            >
              <ZoomIn className="h-4 w-4" aria-hidden="true" />
            </ToolButton>
          </div>
        </div>
      </footer>

      {/* ================= TEXT NOTE MODAL ================= */}
      {/* Both dialogs below keep their original dismissal rules (their buttons only):
          the viewer's own Escape shortcut listens on the window, so a dialog that
          closed on Escape would take the viewer down with it. */}
      <Modal
        open={textModal.isOpen}
        onClose={() => setTextModal((prev) => ({ ...prev, isOpen: false }))}
        dismissible={false}
        size="sm"
        eyebrow={isPdf ? `Page ${textModal.page}` : undefined}
        title="Add Text Note"
        footer={
          // One row even on phones. This dialog opens on pointer-down, so the same
          // tap's click lands on whatever slides in under the finger; side by side,
          // the actions sit over the page bar instead of over the canvas.
          <div className="flex w-full gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={() => setTextModal((prev) => ({ ...prev, isOpen: false }))}
              className="btn btn-outline flex-1 sm:flex-none"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddText}
              className="btn btn-primary flex-1 sm:flex-none"
            >
              Place Text
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          <div>
            <label htmlFor="doc-viewer-text-note" className="field-label">
              Note
            </label>
            <textarea
              id="doc-viewer-text-note"
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Type your study note here..."
              autoFocus
              rows={3}
              className="field"
            />
          </div>

          <div
            role="group"
            aria-labelledby="doc-viewer-text-size"
            className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
          >
            <span id="doc-viewer-text-size" className="field-label mb-0">
              Font Size
            </span>
            <div className="seg">
              {[14, 18, 22, 28].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTextSize(s)}
                  aria-pressed={textSize === s}
                  className="seg-item seg-item-static num pointer-coarse:min-h-11"
                >
                  {s}px
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* ================= EDIT TITLE & SUBTITLE MODAL ================= */}
      <Modal
        open={isRenameOpen}
        onClose={() => setIsRenameOpen(false)}
        dismissible={false}
        size="sm"
        title="Edit Document Details"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsRenameOpen(false)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doc-viewer-rename-form"
              disabled={isRenaming || !renameTitle.trim()}
              className="btn btn-primary"
            >
              {isRenaming && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Save Changes
            </button>
          </>
        }
      >
        <form id="doc-viewer-rename-form" onSubmit={handleSaveRename} className="space-y-4">
          <div>
            <label htmlFor="doc-viewer-rename-title" className="field-label">
              Document Title *
            </label>
            <input
              id="doc-viewer-rename-title"
              type="text"
              required
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="doc-viewer-rename-subtitle" className="field-label">
              Subtitle / Topic Description
            </label>
            <input
              id="doc-viewer-rename-subtitle"
              type="text"
              value={renameSubtitle}
              onChange={(e) => setRenameSubtitle(e.target.value)}
              placeholder="e.g. Chapter 4 Clinical Notes & Flowcharts"
              className="field"
            />
          </div>
        </form>
      </Modal>
    </div>
  );

  // The app shell's <main> is its own stacking context, so a fixed layer rendered
  // inside it would sit underneath the sticky header and the dock. Rendering on
  // <body> keeps the viewer above the whole shell.
  return typeof document === 'undefined' ? viewer : createPortal(viewer, document.body);
}
