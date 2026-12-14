import { useCallback, useEffect, useState } from "react";
import { Moon, Sun, RotateCcw } from "lucide-react";
import { loadPdf } from "./lib/pdf";
import {
  clearMeta,
  clearPdfFile,
  loadMeta,
  loadPdfFile,
  saveMeta,
  savePdfFile,
} from "./lib/storage";
import { useDarkMode } from "./hooks/useDarkMode";
import UploadScreen from "./components/UploadScreen";
import PageGrid from "./components/PageGrid";
import PageViewer from "./components/PageViewer";
import MusicToggle from "./components/MusicToggle";

export default function App() {
  const [dark, setDark] = useDarkMode();
  const [fileName, setFileName] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [activePage, setActivePage] = useState(null);
  const [lastViewedPage, setLastViewedPage] = useState(null);
  const [checkpoints, setCheckpoints] = useState(new Set());
  const [error, setError] = useState(null);
  const [restoring, setRestoring] = useState(true);

  const openDoc = useCallback((doc, name) => {
    setPdfDoc(doc);
    setNumPages(doc.numPages);
    setFileName(name);
  }, []);

  const handleFileSelected = useCallback(
    async (file) => {
      setError(null);
      try {
        const buffer = await file.arrayBuffer();
        const doc = await loadPdf({ data: buffer });
        openDoc(doc, file.name);
        setCheckpoints(new Set());
        setActivePage(null);
        setLastViewedPage(null);
        await savePdfFile(file);
        saveMeta({ lastPage: null, checkpoints: [] });
      } catch {
        setError("Could not read that PDF. Please try a different file.");
      }
    },
    [openDoc],
  );

  // Restore the last uploaded PDF and the page it was left on, so a
  // refresh drops the reader back where they were instead of the
  // upload screen.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await loadPdfFile();
        if (!stored || cancelled) return;
        const meta = loadMeta();
        const buffer = await stored.blob.arrayBuffer();
        const doc = await loadPdf({ data: buffer });
        if (cancelled) return;
        openDoc(doc, stored.name);
        setCheckpoints(new Set(meta?.checkpoints || []));
        if (meta?.lastPage) {
          setActivePage(meta.lastPage);
          setLastViewedPage(meta.lastPage);
        }
      } catch {
        await clearPdfFile();
        clearMeta();
      } finally {
        if (!cancelled) setRestoring(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [openDoc]);

  const reset = () => {
    setPdfDoc(null);
    setNumPages(0);
    setFileName(null);
    setActivePage(null);
    setLastViewedPage(null);
    setCheckpoints(new Set());
    clearPdfFile();
    clearMeta();
  };

  const toggleCheckpoint = useCallback((pageNumber) => {
    setCheckpoints((prev) => {
      const next = new Set(prev);
      if (next.has(pageNumber)) next.delete(pageNumber);
      else next.add(pageNumber);
      return next;
    });
  }, []);

  const navigate = useCallback(
    (delta) => {
      setActivePage((p) => {
        const next = p + delta;
        if (next < 1 || next > numPages) return p;
        return next;
      });
    },
    [numPages],
  );

  useEffect(() => {
    if (!pdfDoc) return;
    return () => pdfDoc.loadingTask.destroy();
  }, [pdfDoc]);

  // Remember whichever page was last opened in the fullscreen viewer.
  useEffect(() => {
    if (activePage) setLastViewedPage(activePage);
  }, [activePage]);

  // Persist the reading position and checkpoints for next time.
  useEffect(() => {
    if (!pdfDoc || restoring) return;
    saveMeta({
      lastPage: lastViewedPage,
      checkpoints: Array.from(checkpoints),
    });
  }, [pdfDoc, restoring, lastViewedPage, checkpoints]);

  return (
    <div className="flex min-h-screen flex-col bg-indigo-400 dark:bg-slate-900">
      <header className="m-2 mb-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 surface-card px-4 py-3 sm:m-4 sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <img src="/logo.png" alt="" className="h-7 w-7 shrink-0 rounded-md" />
          <h1 className="label-caps shrink-0 text-gray-600 dark:text-gray-300">
            MRINT
          </h1>
          {fileName && (
            <span className="hidden min-w-0 truncate text-sm text-gray-400 sm:inline dark:text-gray-500">
              {fileName} · {numPages} pages · {checkpoints.size} checkpoint
              {checkpoints.size === 1 ? "" : "s"}
            </span>
          )}
        </div>

        <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
          {pdfDoc && (
            <button
              onClick={reset}
              className="btn-pill bg-gray-50 text-gray-500 hover:bg-gray-100 dark:bg-slate-700 dark:text-gray-300 dark:hover:bg-slate-600"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">New PDF</span>
            </button>
          )}
          <MusicToggle />
          <button
            onClick={() => setDark((d) => !d)}
            className="icon-btn"
            title="Toggle dark mode"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {error && (
          <p className="surface-card mx-auto mt-4 px-4 py-2 text-sm text-rose-500 dark:text-rose-300">
            {error}
          </p>
        )}

        {restoring ? null : !pdfDoc ? (
          <UploadScreen onFileSelected={handleFileSelected} />
        ) : (
          <PageGrid
            numPages={numPages}
            checkpoints={checkpoints}
            currentPage={lastViewedPage}
            onOpenPage={setActivePage}
          />
        )}
      </main>

      {pdfDoc && activePage && (
        <PageViewer
          pdfDoc={pdfDoc}
          pageNumber={activePage}
          numPages={numPages}
          isCheckpoint={checkpoints.has(activePage)}
          onToggleCheckpoint={toggleCheckpoint}
          onNavigate={navigate}
          onClose={() => setActivePage(null)}
        />
      )}
    </div>
  );
}
