import { Bookmark } from 'lucide-react'

export default function PageThumbnail({ pageNumber, isCheckpoint, isCurrent, onOpen }) {
  return (
    <button
      onClick={() => onOpen(pageNumber)}
      className={`surface-card relative flex aspect-square items-center justify-center p-1 transition hover:-translate-y-0.5 hover:shadow-md ${
        isCurrent ? '!bg-yellow-400' : ''
      }`}
    >
      {isCheckpoint && (
        <Bookmark
          className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 fill-amber-400 text-amber-500"
          strokeWidth={1.5}
        />
      )}
      <span
        className={`text-sm font-medium ${
          isCurrent ? 'text-gray-900' : 'text-gray-500 dark:text-gray-300'
        }`}
      >
        {pageNumber}
      </span>
    </button>
  )
}
