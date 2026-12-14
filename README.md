# MakeReadingInteresting

A client-only PDF reader for the browser. Drop in a PDF and read it page by page in a distraction-free, fullscreen viewer — nothing is uploaded anywhere, the file and your reading position stay entirely on your device.

## Features

- **Drag-and-drop or browse** to open a PDF — parsing and rendering happen entirely in-browser via `pdfjs-dist`.
- **Page grid** — a compact overview of every page in the document to jump to any page instantly.
- **Fullscreen page viewer** with:
  - Zoom in/out and fit-to-screen
  - Rotate in 90° steps (mobile pages default to a landscape-friendly rotation)
  - Checkpoints — bookmark any page and see bookmarked/current pages highlighted in the grid
  - Prev/next navigation via on-screen arrows, swipe, or the arrow keys (Esc closes the viewer)
- **Resume where you left off** — the PDF file and your last-viewed page/checkpoints are persisted (IndexedDB for the file, `localStorage` for reading position) so a page refresh drops you back where you were.
- **Dark mode**, following your system preference by default and toggleable, persisted across visits.
- **Ambient background sounds** (rain, wind, waves, fireplace, birds, cafe, grass) to read to, with a quick on/off toggle.

## Tech stack

- [React 19](https://react.dev/) + [Vite](https://vite.dev/)
- [pdfjs-dist](https://github.com/mozilla/pdf.js) for PDF parsing and canvas rendering
- [Tailwind CSS v4](https://tailwindcss.com/) via the `@tailwindcss/vite` plugin
- [lucide-react](https://lucide.dev/) for icons
- [oxlint](https://oxc.rs/) for linting

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL in your browser.

### Other commands

```bash
npm run build     # production build (outputs to dist/)
npm run preview   # serve the production build locally
npm run lint       # lint the project with oxlint
```

## Project structure

```
src/
  App.jsx                 # top-level state & screen flow (upload → grid → viewer)
  components/
    UploadScreen.jsx       # drag-and-drop / file picker
    PageGrid.jsx            # grid of page numbers for the loaded PDF
    PageThumbnail.jsx       # a single page-number card in the grid
    PageViewer.jsx           # fullscreen page view: zoom, rotate, checkpoint, navigation
    MusicToggle.jsx          # ambient background sound picker
  lib/
    pdf.js                  # pdfjs-dist wrapper: loading docs, rendering pages to canvas
    storage.js               # persistence: PDF bytes in IndexedDB, reading position in localStorage
    music.js                  # ambient soundscape definitions
  hooks/
    useDarkMode.js            # dark mode state, persisted + prefers-color-scheme fallback
  index.css                   # Tailwind v4 config + shared component styles (@layer components)
```

Page thumbnails in the grid are intentionally plain numbered cards rather than rendered previews — rendering a canvas per page up front would be expensive for large PDFs. Only the fullscreen viewer renders a page to canvas, one page at a time.

## Adding ambient sounds

Drop an audio file (mp3/ogg) into `public/music/` and add an entry to `SOUNDSCAPES` in `src/lib/music.js` pointing at it. No other code changes are needed.

## Privacy

Everything happens locally in your browser. The PDF you open is never uploaded to a server — it's stored in your browser's IndexedDB only so you can resume reading after a refresh.
