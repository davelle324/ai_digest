import { Suspense } from 'react'
import Masthead from '@/components/Masthead'
import ArticleGrid from '@/components/ArticleGrid'
import ArticleGridSkeleton from '@/components/ArticleGridSkeleton'
import { getCategories, getSources } from '@/lib/api'

interface HomePageProps {
  searchParams: {
    page?: string
    source?: string
    category?: string
    q?: string
    confirmed?: string
    unsubscribed?: string
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const page = Math.max(1, parseInt(searchParams.page || '1', 10))
  const sourceId = searchParams.source ? parseInt(searchParams.source, 10) : undefined
  const category = searchParams.category
  const q = searchParams.q
  const confirmed = searchParams.confirmed
  const unsubscribed = searchParams.unsubscribed

  let sources, categories
  try {
    ;[sources, categories] = await Promise.all([getSources(), getCategories()])
  } catch {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-red-400 text-lg">Failed to load. Is the API running?</p>
      </div>
    )
  }

  const now = new Date()
  const editionNo = Math.max(1, Math.floor(
    (now.getTime() - new Date('2026-06-27').getTime()) / 86_400_000
  ) + 1)
  const date = `Vol. 1, No. ${editionNo}  ·  ${now.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  }).toUpperCase()}`

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead
        date={date}
        sources={sources}
        categories={categories}
        sourceId={sourceId}
        category={category}
        q={q}
      />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-16">
        {confirmed === '1' && (
          <div className="mb-8 p-4 rounded-md bg-green-900/40 border border-green-700 text-green-300 text-sm">
            Your subscription is confirmed! You will start receiving digests.
          </div>
        )}
        {confirmed === 'invalid' && (
          <div className="mb-8 p-4 rounded-md bg-red-900/40 border border-red-700 text-red-300 text-sm">
            Invalid or expired confirmation link.
          </div>
        )}
        {unsubscribed === '1' && (
          <div className="mb-8 p-4 rounded-md bg-gray-800/60 border border-gray-700 text-gray-300 text-sm">
            You&rsquo;ve been unsubscribed. You won&rsquo;t receive any more digests.
          </div>
        )}
        {unsubscribed === 'invalid' && (
          <div className="mb-8 p-4 rounded-md bg-red-900/40 border border-red-700 text-red-300 text-sm">
            Invalid or expired unsubscribe link.
          </div>
        )}

        <Suspense fallback={<ArticleGridSkeleton />}>
          <ArticleGrid page={page} sourceId={sourceId} category={category} q={q} categories={categories} />
        </Suspense>
      </main>
    </div>
  )
}
