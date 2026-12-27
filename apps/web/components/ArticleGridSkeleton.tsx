function Skel({ w = 'w-full', h = 'h-3' }: { w?: string; h?: string }) {
  return <div className={`${h} ${w} bg-gray-800 rounded animate-pulse`} />
}

export default function ArticleGridSkeleton() {
  return (
    <div>
      <Skel w="w-20" h="h-3" />

      {/* Lead story skeleton */}
      <div className="border-b border-gray-700/60 pb-8 mb-8 mt-6 space-y-4">
        <Skel w="w-32" h="h-3" />
        <div className="space-y-2 max-w-3xl">
          <Skel h="h-9" />
          <Skel w="w-2/3" h="h-9" />
        </div>
        <div className="space-y-2 max-w-2xl">
          <Skel />
          <Skel />
          <Skel w="w-3/4" />
        </div>
        <Skel w="w-24" h="h-3" />
      </div>

      {/* Secondary stories skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-gray-700/60 pb-8 mb-8 gap-8">
        {[0, 1].map((i) => (
          <div key={i} className="space-y-3">
            <Skel w="w-32" />
            <div className="space-y-2">
              <Skel h="h-5" />
              <Skel w="w-5/6" h="h-5" />
            </div>
            <div className="space-y-1.5">
              <Skel />
              <Skel w="w-4/5" />
            </div>
            <Skel w="w-20" />
          </div>
        ))}
      </div>

      {/* Briefs skeleton */}
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-px">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="break-inside-avoid sm:px-5 border-b border-gray-700/40 pb-4 mb-4 space-y-2">
            <Skel w="w-24" />
            <Skel />
            <Skel w="w-5/6" />
            <Skel w="w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
