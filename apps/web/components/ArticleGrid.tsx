import Link from 'next/link'
import { getArticles } from '@/lib/api'
import type { Article, Category } from '@/lib/api'
import { stripHtml, formatDate } from '@/lib/utils'

interface Props {
  page: number
  sourceId?: number
  category?: string
  q?: string
  categories?: Category[]
}

function pageHref(p: number, sourceId?: number, category?: string, q?: string) {
  const params = new URLSearchParams({ page: String(p) })
  if (sourceId !== undefined) params.set('source', String(sourceId))
  if (category) params.set('category', category)
  if (q) params.set('q', q)
  return `/?${params.toString()}`
}

function excerpt(article: Article, max: number): string {
  const text = stripHtml(article.summary || article.excerpt)
  if (!text) return ''
  return text.length <= max ? text : text.slice(0, max).trimEnd() + '…'
}

function byline(article: Article): string {
  const date = formatDate(article.published_at || article.fetched_at)
  return date ? `${article.source.name} · ${date}` : article.source.name
}

function href(article: Article, backHref: string): string {
  return `/article/${article.id}?from=${encodeURIComponent(backHref)}`
}

export default async function ArticleGrid({ page, sourceId, category, q, categories = [] }: Props) {
  let data
  try {
    data = await getArticles(page, 20, sourceId, category, q)
  } catch {
    return (
      <p className="text-red-400 text-center py-10">
        Failed to load articles. Is the API running?
      </p>
    )
  }

  const { items, total, pages } = data

  if (items.length === 0) {
    return (
      <p className="text-gray-400 text-center py-20">No articles yet. Check back soon.</p>
    )
  }

  const backParams = new URLSearchParams()
  if (page > 1) backParams.set('page', String(page))
  if (sourceId !== undefined) backParams.set('source', String(sourceId))
  if (category) backParams.set('category', category)
  if (q) backParams.set('q', q)
  const backHref = backParams.toString() ? `/?${backParams.toString()}` : '/'

  const [lead, ...rest] = items
  const secondary = rest.slice(0, 2)
  const briefs = rest.slice(2)

  return (
    <div>
      <p className="text-xs text-gray-600 uppercase tracking-wider mb-6">
        {total.toLocaleString()} articles
      </p>

      {/* Lead story */}
      <div className="border-b border-gray-700/60 pb-8 mb-8">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
          {byline(lead)}
        </p>
        <Link href={href(lead, backHref)}>
          <h2 className="font-serif font-black text-white leading-tight hover:text-indigo-400 transition-colors mb-4 max-w-3xl"
              style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)' }}>
            {lead.title}
          </h2>
        </Link>
        {excerpt(lead, 320) && (
          <p className="text-gray-300 leading-relaxed max-w-2xl mb-4">
            {excerpt(lead, 320)}
          </p>
        )}
        <a
          href={lead.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 text-sm font-medium hover:text-indigo-300 transition-colors"
        >
          Read original →
        </a>
      </div>

      {/* Secondary stories */}
      {secondary.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 sm:divide-x divide-gray-700/60 border-b border-gray-700/60 pb-8 mb-8">
          {secondary.map((article, i) => (
            <div
              key={article.id}
              className={
                i === 0
                  ? 'pb-6 sm:pb-0 sm:pr-8 border-b border-gray-700/60 sm:border-b-0 mb-6 sm:mb-0'
                  : 'sm:pl-8'
              }
            >
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                {byline(article)}
              </p>
              <Link href={href(article, backHref)}>
                <h3 className="font-serif font-bold text-xl text-white leading-tight hover:text-indigo-400 transition-colors mb-3">
                  {article.title}
                </h3>
              </Link>
              {excerpt(article, 160) && (
                <p className="text-gray-400 text-sm leading-relaxed mb-3">
                  {excerpt(article, 160)}
                </p>
              )}
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 text-xs font-medium hover:text-indigo-300 transition-colors"
              >
                Read original →
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Briefs — grouped by category with section headers */}
      {briefs.length > 0 && (() => {
        // Group briefs by source category
        const sectionMap = new Map<string, Article[]>()
        for (const article of briefs) {
          const key = article.source.category ?? '__other'
          if (!sectionMap.has(key)) sectionMap.set(key, [])
          sectionMap.get(key)!.push(article)
        }

        // Order by the canonical category list, then any uncategorised
        const ordered: Array<{ label: string; articles: Article[] }> = []
        for (const cat of categories) {
          const arts = sectionMap.get(cat.key)
          if (arts?.length) ordered.push({ label: cat.label, articles: arts })
        }
        const other = sectionMap.get('__other')
        if (other?.length) ordered.push({ label: 'Other', articles: other })

        // Fall back to flat list if no category info
        if (ordered.length === 0) {
          ordered.push({ label: '', articles: briefs })
        }

        return ordered.map(({ label, articles }) => (
          <div key={label}>
            {label && (
              <div className="flex items-center gap-4 mt-8 mb-5">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em] whitespace-nowrap">
                  {label}
                </span>
                <div className="flex-1 h-px bg-gray-700/60" />
              </div>
            )}
            <div
              className="columns-1 sm:columns-2 lg:columns-3"
              style={{ columnGap: '1px', columnRule: '1px solid rgba(55, 65, 81, 0.6)' }}
            >
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="break-inside-avoid sm:px-5 border-b border-gray-700/40 pb-4 mb-4"
                >
                  <p className="text-xs text-gray-600 uppercase tracking-wider mb-1">
                    {article.source.name}
                  </p>
                  <Link href={href(article, backHref)}>
                    <h4 className="font-serif font-bold text-sm text-white leading-snug hover:text-indigo-400 transition-colors mb-1">
                      {article.title}
                    </h4>
                  </Link>
                  <span className="text-xs text-gray-600">
                    {formatDate(article.published_at || article.fetched_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))
      })()}

      {/* Pagination — hidden in print */}
      {pages > 1 && (
        <div className="print:hidden mt-10 pt-6 border-t border-gray-700/60 flex items-center justify-center gap-4">
          {page > 1 && (
            <Link
              href={pageHref(page - 1, sourceId, category, q)}
              className="px-4 py-2 rounded-md bg-gray-800 text-white hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              ← Previous
            </Link>
          )}
          <span className="text-gray-500 text-sm">Page {page} of {pages}</span>
          {page < pages && (
            <Link
              href={pageHref(page + 1, sourceId, category, q)}
              className="px-4 py-2 rounded-md bg-gray-800 text-white hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              Next →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
