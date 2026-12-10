/** Placeholder cards shown while the event list loads. */
export function LoadingSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading events">
      {[0, 1, 2].map((key) => (
        <div key={key} className="animate-pulse rounded-lg border border-neutral/10 bg-white p-4">
          <div className="h-5 w-2/3 rounded bg-neutral/10" />
          <div className="mt-3 h-4 w-1/2 rounded bg-neutral/10" />
          <div className="mt-3 h-4 w-1/3 rounded bg-neutral/10" />
        </div>
      ))}
    </div>
  );
}
