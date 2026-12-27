import { Suspense } from 'react'
import NavBar from '@/components/NavBar'
import StatsContent from '@/components/StatsContent'
import StatsChartsSkeleton from '@/components/StatsChartsSkeleton'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Stats — AI Digest' }

export default function StatsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Stats</h1>
          <p className="mt-1 text-gray-400">An overview of your digest</p>
        </div>
        <Suspense fallback={<StatsChartsSkeleton />}>
          <StatsContent />
        </Suspense>
      </main>
    </div>
  )
}
