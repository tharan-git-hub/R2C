export function SnippetCardSkeleton({ isDark = false }) {
  const surface = isDark
    ? 'bg-[#0f1626]/80 border-[#1e2942]/60'
    : 'bg-white border-gray-200';
  const bar = isDark ? 'bg-[#1e2942]/80' : 'bg-gray-200';

  return (
    <div className={`rounded-2xl border p-6 shadow-sm animate-pulse ${surface}`} aria-hidden="true">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className={`h-5 w-2/3 rounded ${bar}`} />
        <div className={`h-5 w-16 rounded-full ${bar}`} />
      </div>
      <div className="mb-4 space-y-2">
        <div className={`h-3.5 w-full rounded ${bar}`} />
        <div className={`h-3.5 w-4/5 rounded ${bar}`} />
      </div>
      <div className="mb-5 flex gap-2">
        <div className={`h-5 w-14 rounded-full ${bar}`} />
        <div className={`h-5 w-12 rounded-full ${bar}`} />
      </div>
      <div className="flex items-center justify-between pt-2">
        <div className={`h-3.5 w-28 rounded ${bar}`} />
        <div className={`h-8 w-24 rounded-lg ${bar}`} />
      </div>
    </div>
  );
}

export function SnippetSkeletonGrid({ count = 6, isDark = false }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading snippets">
      {Array.from({ length: count }).map((_, index) => (
        <SnippetCardSkeleton key={index} isDark={isDark} />
      ))}
    </div>
  );
}
