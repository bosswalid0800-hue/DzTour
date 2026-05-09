export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-pulse ${className}`}>
      <div className="h-44 bg-gray-200 dark:bg-gray-700" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-3/4" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-full" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-2/3" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-20" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-24" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonHotelCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700 animate-pulse">
      <div className="h-36 bg-gray-200 dark:bg-gray-700" />
      <div className="p-3 space-y-2">
        <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded-full w-4/5" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-1/2" />
        <div className="flex gap-1 pt-1">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="w-3 h-3 bg-gray-200 dark:bg-gray-700 rounded-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonRestaurantCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 flex gap-4 animate-pulse">
      <div className="w-20 h-20 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded-full w-3/4" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-1/2" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-full" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-full w-16" />
      </div>
    </div>
  );
}

export function SkeletonCityCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-pulse">
      <div className="h-32 bg-gray-200 dark:bg-gray-700" />
      <div className="p-3 space-y-2">
        <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded-full w-2/3" />
        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-1/2" />
      </div>
    </div>
  );
}

export function SkeletonStatCard() {
  return (
    <div className="p-4 text-center animate-pulse">
      <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-3" />
      <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded-full w-20 mx-auto mb-2" />
      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full w-24 mx-auto" />
    </div>
  );
}
