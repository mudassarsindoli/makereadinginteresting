import * as pdfjsLib from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker

// PDFDocumentProxy itself has no destroy(); clean up with its `loadingTask`
// getter instead, e.g. `pdfDoc.loadingTask.destroy()`.
export async function loadPdf(fileOrUrl) {
  const loadingTask = pdfjsLib.getDocument(fileOrUrl)
  return loadingTask.promise
}

// pdf.js allows only one render() per canvas at a time. React (especially
// StrictMode, which double-invokes effects) can trigger overlapping calls
// for the same canvas before either finishes. A generation counter stamped
// on the canvas lets a stale call detect it has been superseded and bail
// out instead of racing the newer one onto the same canvas.
export async function renderPageToCanvas(pdfDoc, pageNumber, canvas, { scale = 1, rotation = 0 } = {}) {
  const gen = (canvas._pdfRenderGen || 0) + 1
  canvas._pdfRenderGen = gen
  canvas._pdfRenderTask?.cancel()

  const page = await pdfDoc.getPage(pageNumber)
  if (canvas._pdfRenderGen !== gen) return null

  const viewport = page.getViewport({ scale, rotation })
  const context = canvas.getContext('2d')
  canvas.width = viewport.width
  canvas.height = viewport.height

  const renderTask = page.render({ canvasContext: context, viewport })
  canvas._pdfRenderTask = renderTask
  try {
    await renderTask.promise
  } catch (err) {
    if (err?.name === 'RenderingCancelledException') return viewport
    throw err
  } finally {
    if (canvas._pdfRenderTask === renderTask) canvas._pdfRenderTask = null
  }
  return viewport
}
