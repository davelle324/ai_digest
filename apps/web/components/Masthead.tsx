import Link from 'next/link'
import { Suspense } from 'react'
import FilterDropdown from './FilterDropdown'
import SearchBar from './SearchBar'
import type { Source, Category } from '@/lib/api'

interface MastheadProps {
  date: string
  sources: Source[]
  categories: Category[]
  sourceId?: number
  category?: string
  q?: string
}

export default function Masthead({ date, sources, categories, sourceId, category, q }: MastheadProps) {
  return (
    <header className="mb-10 border-b border-gray-700/60">
      {/* Edition line */}
      <div className="py-2 text-center border-b border-gray-700/40">
        <span className="text-xs text-gray-600 uppercase tracking-widest">{date}</span>
      </div>

      {/* Title */}
      <div className="py-8 sm:py-10 text-center border-b border-gray-700/60 px-4">
        <h1 className="font-serif font-black text-white leading-none tracking-tight"
            style={{ fontSize: 'clamp(3rem, 8vw, 6rem)' }}>
          Today in AI
        </h1>
        <p className="mt-3 text-xs text-gray-600 uppercase tracking-widest">
          Your daily AI &amp; ML briefing
        </p>
      </div>

      {/* Nav / filter bar — hidden in print */}
      <div className="print:hidden px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2.5">
          {!q && (
            <FilterDropdown
              sources={sources}
              categories={categories}
              sourceId={sourceId}
              category={category}
            />
          )}
          <Suspense>
            <SearchBar defaultValue={q} />
          </Suspense>
          {q && (
            <span className="text-sm text-gray-500">Results for &ldquo;{q}&rdquo;</span>
          )}
        </div>
        <nav className="flex items-center gap-5">
          <Link
            href="/stats"
            className="text-sm text-gray-500 hover:text-gray-200 transition-colors"
          >
            Stats
          </Link>
          <Link
            href="/subscribe"
            className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-4 py-1.5 rounded-full transition-colors"
          >
            Subscribe
          </Link>
        </nav>
      </div>
    </header>
  )
}
