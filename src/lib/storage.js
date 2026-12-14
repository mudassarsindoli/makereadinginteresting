const DB_NAME = 'reading-companion'
const STORE = 'files'
const FILE_KEY = 'last-pdf'
const META_KEY = 'reading-companion:meta'
const VIEWER_KEY = 'reading-companion:viewer'

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

// The PDF's bytes go in IndexedDB — localStorage's ~5-10MB quota is too
// small for most real files. Only small, synchronous metadata (last page,
// checkpoints) lives in localStorage.
export async function savePdfFile(file) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).put({ name: file.name, blob: file }, FILE_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function loadPdfFile() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly')
    const req = tx.objectStore(STORE).get(FILE_KEY)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

export async function clearPdfFile() {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite')
    tx.objectStore(STORE).delete(FILE_KEY)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export function saveMeta(meta) {
  localStorage.setItem(META_KEY, JSON.stringify(meta))
}

export function loadMeta() {
  try {
    return JSON.parse(localStorage.getItem(META_KEY))
  } catch {
    return null
  }
}

export function clearMeta() {
  localStorage.removeItem(META_KEY)
}

// The reader's last-chosen zoom/rotation in the page viewer, kept separate
// from `meta` so it survives independently of the current PDF/checkpoints.
export function saveViewerSettings(settings) {
  localStorage.setItem(VIEWER_KEY, JSON.stringify(settings))
}

export function loadViewerSettings() {
  try {
    return JSON.parse(localStorage.getItem(VIEWER_KEY))
  } catch {
    return null
  }
}
