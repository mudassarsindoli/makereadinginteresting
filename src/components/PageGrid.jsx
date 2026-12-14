import PageThumbnail from './PageThumbnail'

export default function PageGrid({ numPages, checkpoints, currentPage, onOpenPage }) {
  return (
    <div
      className="grid gap-1.5 p-4"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(2.5rem, 2.5rem))' }}
    >
      {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNumber) => (
        <PageThumbnail
          key={pageNumber}
          pageNumber={pageNumber}
          isCheckpoint={checkpoints.has(pageNumber)}
          isCurrent={pageNumber === currentPage}
          onOpen={onOpenPage}
        />
      ))}
    </div>
  )
}
