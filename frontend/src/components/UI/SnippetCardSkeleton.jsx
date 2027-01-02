export function SnippetCardSkeleton() {
  const base = 'bg-neutral-200 dark:bg-bg-tertiary animate-pulse';
  return (
    <div className="card p-5" aria-hidden="true">
      <div className="mb-3 flex items-start justify-between gap-3"><div className={`${base} h-4 w-2/3 rounded`} /><div className={`${base} h-4 w-20 rounded`} /></div>
      <div className="mb-3 space-y-2"><div className={`${base} h-3.5 w-full rounded`} /><div className={`${base} h-3.5 w-3/4 rounded`} /></div>
      <div className="mb-4 flex gap-2"><div className={`${base} h-5 w-16 rounded`} /><div className={`${base} h-5 w-12 rounded`} /></div>
      <div className="flex items-center justify-between pt-3"><div className={`${base} h-3 w-24 rounded`} /><div className={`${base} h-8 w-28 rounded-lg`} /></div>
    </div>
  );
}

const SKELETON_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11', 's12'];

export function SnippetSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading snippets">
      {SKELETON_KEYS.slice(0, count).map((key) => (
        <SnippetCardSkeleton key={key} />
      ))}
    </div>
  );
}