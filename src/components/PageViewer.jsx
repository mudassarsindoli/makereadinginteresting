import { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize,
  Bookmark,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { renderPageToCanvas } from "../lib/pdf";
import { loadViewerSettings, saveViewerSettings } from "../lib/storage";

const MIN_SCALE = 0.25;
const MAX_SCALE = 4;
const MOBILE_BREAKPOINT = 768; // matches Tailwind's `md` breakpoint
const DESKTOP_DEFAULT_SCALE = 2.15;
const MOBILE_DEFAULT_SCALE = 1.14;

function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < MOBILE_BREAKPOINT;
}

function getDefaultScale() {
  return isMobileViewport() ? MOBILE_DEFAULT_SCALE : DESKTOP_DEFAULT_SCALE;
}

export default function PageViewer({
  pdfDoc,
  pageNumber,
  numPages,
  isCheckpoint,
  onToggleCheckpoint,
  onNavigate,
  onClose,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const previousPageRef = useRef(pageNumber);
  const [scale, setScale] = useState(
    () => loadViewerSettings()?.scale ?? getDefaultScale(),
  );
  const [rotation, setRotation] = useState(() => {
    const saved = loadViewerSettings()?.rotation;
    return saved ?? (isMobileViewport() ? 90 : 0);
  });
  const [loading, setLoading] = useState(true);

  // Remember whatever zoom/rotation the reader last set, so it survives
  // page turns and app restarts instead of snapping back to the default.
  useEffect(() => {
    saveViewerSettings({ scale, rotation });
  }, [scale, rotation]);

  const fitToScreen = useCallback(
    async (rotationOverride = rotation) => {
      if (!pdfDoc || !containerRef.current) return;
      const page = await pdfDoc.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1, rotation: rotationOverride });
      const { clientWidth, clientHeight } = containerRef.current;
      const padding = 32;
      const fitScale = Math.min(
        (clientWidth - padding) / baseViewport.width,
        (clientHeight - padding) / baseViewport.height,
      );
      setScale(Math.max(MIN_SCALE, Math.min(MAX_SCALE, fitScale)));
    },
    [pdfDoc, pageNumber, rotation],
  );

  // On mobile every page defaults to landscape at a fixed 114% zoom —
  // portrait pages read small and cramped on a phone. Desktop instead keeps
  // whatever zoom level the reader is already at constant across pages.
  // Either way, a zoom/rotation the reader has deliberately set is saved and
  // takes over as that default instead of being reset on the next page.
  useEffect(() => {
    const saved = loadViewerSettings();
    if (isMobileViewport()) {
      setRotation(saved?.rotation ?? 90);
      setScale(saved?.scale ?? MOBILE_DEFAULT_SCALE);
    } else {
      setRotation(saved?.rotation ?? 0);
    }
    // Only snap back to the top of the page when moving forward — paging
    // backward keeps whatever scroll position the reader was at.
    if (pageNumber > previousPageRef.current) {
      containerRef.current?.scrollTo({ top: 0, left: 0 });
    }
    previousPageRef.current = pageNumber;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNumber]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    renderPageToCanvas(pdfDoc, pageNumber, canvasRef.current, {
      scale,
      rotation,
    }).then(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber, scale, rotation]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNavigate(1);
      if (e.key === "ArrowLeft") onNavigate(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onNavigate]);

  const zoomIn = () =>
    setScale((s) => Math.min(MAX_SCALE, +(s + 0.25).toFixed(2)));
  const zoomOut = () =>
    setScale((s) => Math.max(MIN_SCALE, +(s - 0.25).toFixed(2)));
  const rotate = () => setRotation((r) => (r + 90) % 360);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90">
      <div className="m-1.5 mb-0 flex items-center justify-between gap-1 rounded-xl bg-slate-800/90 px-1.5 py-1.5 text-gray-100 shadow-xl backdrop-blur sm:m-4 sm:gap-2 sm:rounded-2xl sm:px-4 sm:py-3">
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-white/10"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>
          <span className="label-caps text-[10px] text-gray-300 sm:text-xs">
            {pageNumber}/{numPages}
          </span>
        </div>

        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            onClick={zoomOut}
            className="rounded-full p-2 hover:bg-white/10"
            title="Zoom out"
          >
            <ZoomOut className="h-5 w-5" />
          </button>
          <span className="hidden w-12 text-center text-sm tabular-nums sm:inline">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={zoomIn}
            className="rounded-full p-2 hover:bg-white/10"
            title="Zoom in"
          >
            <ZoomIn className="h-5 w-5" />
          </button>
          <button
            onClick={() => fitToScreen()}
            className="rounded-full p-2 hover:bg-white/10"
            title="Fit to screen"
          >
            <Maximize className="h-5 w-5" />
          </button>
          <button
            onClick={rotate}
            className="rounded-full p-2 hover:bg-white/10"
            title="Rotate"
          >
            <RotateCw className="h-5 w-5" />
          </button>
          <button
            onClick={() => onToggleCheckpoint(pageNumber)}
            className={`rounded-full p-2 hover:bg-white/10 ${isCheckpoint ? "text-amber-400" : ""}`}
            title="Mark checkpoint"
          >
            <Bookmark
              className={`h-5 w-5 ${isCheckpoint ? "fill-amber-400" : ""}`}
            />
          </button>
        </div>
      </div>

      <button
        onClick={() => onNavigate(-1)}
        disabled={pageNumber <= 1}
        className="fixed top-1/2 left-2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-white/15 p-2 text-white shadow-lg backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-20 sm:left-4 sm:p-3"
        title="Previous page"
      >
        <ChevronLeft className="h-5 w-5 sm:h-7 sm:w-7" />
      </button>

      <button
        onClick={() => onNavigate(1)}
        disabled={pageNumber >= numPages}
        className="fixed top-1/2 right-2 z-10 -translate-y-1/2 rounded-full border border-white/20 bg-white/15 p-2 text-white shadow-lg backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-20 sm:right-4 sm:p-3"
        title="Next page"
      >
        <ChevronRight className="h-5 w-5 sm:h-7 sm:w-7" />
      </button>

      <div ref={containerRef} className="relative flex flex-1 overflow-auto">
        {loading && (
          <div className="absolute top-1/2 left-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 animate-spin rounded-full border-4 border-gray-500 border-t-blue-400" />
        )}
        <canvas
          ref={canvasRef}
          className={`m-auto shadow-2xl ${loading ? "opacity-0" : ""}`}
        />
      </div>
    </div>
  );
}
