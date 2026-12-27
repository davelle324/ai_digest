import type { Metadata } from 'next'
import Link from 'next/link'
import NavBar from '@/components/NavBar'
import ShareButton from '@/components/ShareButton'
import { getArticle, getArticles, getCategories } from '@/lib/api'
import { stripHtml, formatDate } from '@/lib/utils'
import { notFound } from 'next/navigation'

interface ArticlePageProps {
  params: { id: string }
  searchParams: { from?: string }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const id = parseInt(params.id, 10)
  if (isNaN(id)) return {}
  try {
    const article = await getArticle(id)
    const description = stripHtml(article.summary || article.excerpt)?.slice(0, 160) || undefined
    return {
      title: `${article.title} — Today in AI`,
      description,
      openGraph: {
        title: article.title,
        description,
        siteName: 'Today in AI',
        type: 'article',
      },
      twitter: {
        card: 'summary_large_image',
        title: article.title,
        description,
      },
    }
  } catch {
    return {}
  }
}

// Split content into a pull quote (first sentence) + the rest
function splitContent(text: string): { lede: string; body: string } {
  const match = text.match(/^(.{60,220}?[.!?])\s+(.+)$/s)
  if (match) return { lede: match[1], body: match[2] }
  return { lede: '', body: text }
}

function readingTime(text: string): string {
  const words = text.trim().split(/\s+/).length
  const mins = Math.max(1, Math.round(words / 200))
  return `${mins} min read`
}

export default async function ArticlePage({ params, searchParams }: ArticlePageProps) {
  const id = parseInt(params.id, 10)
  if (isNaN(id)) notFound()

  let article
  try {
    article = await getArticle(id)
  } catch {
    notFound()
  }

  // Fetch related articles + categories in parallel
  const [relatedData, categories] = await Promise.all([
    getArticles(1, 7, article.source.id).catch(() => null),
    getCategories().catch(() => []),
  ])
  const related = relatedData?.items.filter(a => a.id !== id).slice(0, 5) ?? []

  const displayDate = formatDate(article.published_at || article.fetched_at, 'long')
  const categoryLabel = categories.find(c => c.key === article.source.category)?.label
  const content = stripHtml(article.summary || article.excerpt) ?? ''
  const { lede, body } = content.length > 80 ? splitContent(content) : { lede: '', body: content }
  const timeToRead = content ? readingTime(content) : null

  // Only accept relative URLs to prevent open redirect
  const backHref = searchParams.from?.startsWith('/') ? searchParams.from : '/'

  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">

        <Link
          href={backHref}
          className="print:hidden inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-300 mb-10 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Today in AI
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-12 lg:gap-16 items-start">

          {/* ── Main article column ── */}
          <article>
            {/* Kicker — section label above headline */}
            {categoryLabel && (
              <p className="text-xs font-bold text-indigo-400 uppercase tracking-[0.2em] mb-3">
                {categoryLabel}
              </p>
            )}

            {/* Byline */}
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-5">
              {article.source.name}
              {displayDate && <span className="text-gray-700"> · {displayDate}</span>}
              {timeToRead && <span className="text-gray-700"> · {timeToRead}</span>}
            </p>

            {/* Headline */}
            <h1 className="font-serif font-black text-white leading-tight mb-8"
                style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
              {article.title}
            </h1>

            <div className="border-t border-gray-700/60 mb-8" />

            {/* Pull quote — first sentence */}
            {lede && (
              <p className="text-xl sm:text-2xl text-gray-200 leading-relaxed font-light mb-6 pl-5 border-l-2 border-indigo-500">
                {lede}
              </p>
            )}

            {/* Body */}
            {body && (
              <p className="text-gray-300 text-base sm:text-lg leading-relaxed mb-10">
                {body}
              </p>
            )}

            {!content && (
              <p className="text-gray-500 italic mb-10">No summary available for this article.</p>
            )}

            <div className="border-t border-gray-700/60 pt-8 flex items-center justify-between flex-wrap gap-4">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-indigo-400 font-semibold hover:text-indigo-300 transition-colors text-base"
              >
                Read full article at {article.source.name}
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
              <ShareButton />
            </div>
          </article>

          {/* ── Sidebar ── */}
          {related.length > 0 && (
            <aside className="print:hidden lg:sticky lg:top-10 border-t lg:border-t-0 lg:border-l border-gray-700/60 pt-8 lg:pt-0 lg:pl-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-6">
                More from {article.source.name}
              </p>
              <div className="space-y-0">
                {related.map((rel) => {
                  const relDate = formatDate(rel.published_at || rel.fetched_at)
                  return (
                    <div key={rel.id} className="border-b border-gray-700/40 pb-4 mb-4 last:border-0 last:mb-0 last:pb-0">
                      <Link
                        href={`/article/${rel.id}?from=${encodeURIComponent(backHref)}`}
                        className="block text-sm font-semibold text-white leading-snug hover:text-indigo-400 transition-colors mb-1"
                      >
                        {rel.title}
                      </Link>
                      {relDate && (
                        <span className="text-xs text-gray-600">{relDate}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </aside>
          )}

        </div>
      </main>
    </div>
  )
}
