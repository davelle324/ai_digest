import { getStats } from '@/lib/api'
import StatsCharts from './StatsCharts'

export default async function StatsContent() {
  let stats
  try {
    stats = await getStats()
  } catch {
    return (
      <p className="text-red-400 text-center py-10">
        Failed to load stats. Is the API running?
      </p>
    )
  }
  return <StatsCharts stats={stats} />
}
