import { getArticles } from '@/lib/api'
import { stripHtml } from '@/lib/utils'

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

export const revalidate = 3600

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export async function GET() {
  const data = await getArticles(1, 20).catch(() => null)
  const articles = data?.items ?? []

  const items = articles.map(article => {
    const description = esc(stripHtml(article.summary || article.excerpt))
    const pubDate = new Date(article.published_at || article.fetched_at).toUTCString()
    return `    <item>
      <title>${esc(article.title)}</title>
      <link>${article.url}</link>
      <guid isPermaLink="true">${article.url}</guid>
      <description>${description}</description>
      <pubDate>${pubDate}</pubDate>
      <source url="${esc(SITE_URL)}">${esc(article.source.name)}</source>
    </item>`
  }).join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Today in AI</title>
    <link>${SITE_URL}</link>
    <description>Your daily AI &amp; ML briefing</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    },
  })
}
