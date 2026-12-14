import { useRef, useState } from 'react'
import { FileText } from 'lucide-react'

const TYPE_STYLES = {
  pdf: 'bg-rose-50 text-rose-400 dark:bg-rose-500/10 dark:text-rose-300',
}

function FileBadge({ label }) {
  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-[9px] font-bold tracking-wide ${TYPE_STYLES.pdf} border-current/20`}
    >
      {label}
    </div>
  )
}

export default function UploadScreen({ onFileSelected, recentName }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFiles = (files) => {
    const file = files?.[0]
    if (file && file.type === 'application/pdf') {
      onFileSelected(file)
    }
  }

  return (
    <div className="flex flex-1 flex-col p-3 sm:p-6">
      <div className="surface-card flex flex-1 flex-col p-5 sm:p-8">
        <p className="label-caps text-center">Upload File</p>

        {recentName && (
          <div className="mt-6 flex items-center gap-3">
            <FileBadge label="PDF" />
            <span className="truncate text-sm text-gray-700 dark:text-gray-200">{recentName}</span>
          </div>
        )}

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragOver(false)
            handleFiles(e.dataTransfer.files)
          }}
          onClick={() => inputRef.current?.click()}
          className={`mt-6 flex flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed transition ${
            dragOver
              ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-950/30'
              : 'border-indigo-200 hover:border-indigo-300 dark:border-slate-600 dark:hover:border-slate-500'
          }`}
        >
          <FileText className="h-8 w-8 text-indigo-300 dark:text-slate-500" strokeWidth={1.5} />
          <p className="label-caps text-gray-400 dark:text-gray-500">
            Drag file here
            <br />
            or{' '}
            <span className="text-indigo-400 dark:text-indigo-300">browse</span>
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>
    </div>
  )
}
