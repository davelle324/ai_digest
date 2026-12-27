export default function StatsChartsSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="bg-gray-800 rounded-lg border border-gray-700 p-5">
            <div className="h-3 bg-gray-700 rounded w-24 mb-3" />
            <div className="h-8 bg-gray-700 rounded w-16" />
          </div>
        ))}
      </div>
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-5">
        <div className="h-3 bg-gray-700 rounded w-48 mb-4" />
        <div className="h-[220px] bg-gray-700 rounded" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[0, 1].map((i) => (
          <div key={i} className="bg-gray-800 rounded-lg border border-gray-700 p-5">
            <div className="h-3 bg-gray-700 rounded w-36 mb-4" />
            <div className="h-[280px] bg-gray-700 rounded" />
          </div>
        ))}
      </div>
    </div>
  )
}
