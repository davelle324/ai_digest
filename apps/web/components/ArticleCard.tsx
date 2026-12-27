import Link from 'next/link'
import type { Article } from '@/lib/api'
import { stripHtml, formatDate } from '@/lib/utils'

interface ArticleCardProps {
  article: Article
  backHref?: string
  featured?: boolean
}

function truncate(text: string | null, maxLength: number): string {
  const clean = stripHtml(text)
  if (!clean) return ''
  if (clean.length <= maxLength) return clean
  return clean.slice(0, maxLength).trimEnd() + '…'
}

export default function ArticleCard({ article, backHref, featured }: ArticleCardProps) {
  const preview = truncate(article.summary || article.excerpt, featured ? 280 : 150)
  const displayDate = formatDate(article.published_at || article.fetched_at)
  const articleHref = backHref
    ? `/article/${article.id}?from=${encodeURIComponent(backHref)}`
    : `/article/${article.id}`

  return (
    <div className="bg-gray-800 rounded-lg p-5 flex flex-col gap-3 hover:bg-gray-700 transition-colors border border-gray-700">
      <div className="flex items-start justify-between gap-2">
        <Link
          href={articleHref}
          className={`text-white font-semibold leading-snug hover:text-indigo-400 transition-colors line-clamp-2 ${featured ? 'text-xl' : 'text-base'}`}
        >
          {article.title}
        </Link>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <span className="text-gray-400 font-medium">{article.source.name}</span>
        {displayDate && (
          <span className="text-gray-500">{displayDate}</span>
        )}
      </div>

      {preview && (
        <p className="text-gray-300 text-sm leading-relaxed">{preview}</p>
      )}

      <div className="mt-auto">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-indigo-400 text-sm hover:text-indigo-300 transition-colors font-medium"
        >
          Read more →
        </a>
      </div>
    </div>
  )
}
