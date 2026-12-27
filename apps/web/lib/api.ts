const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

// 8-second timeout — fast enough to fail before Vercel's function limit,
// avoids hanging indefinitely when the API is cold-starting on Render free tier.
function timedFetch(url: string, init?: RequestInit): Promise<Response> {
  return fetch(url, { signal: AbortSignal.timeout(8000), ...init })
}

export interface Source {
  id: number
  name: string
  source_type: string
  url: string
  category: string | null
  enabled: boolean
}

export interface Category {
  key: string
  label: string
}

export interface Article {
  id: number
  title: string
  url: string
  excerpt: string | null
  summary: string | null
  published_at: string | null
  fetched_at: string
  source: Source
}

export interface ArticleListResponse {
  items: Article[]
  total: number
  page: number
  pages: number
}

export async function getArticles(
  page = 1,
  limit = 20,
  sourceId?: number,
  category?: string,
  q?: string
): Promise<ArticleListResponse> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) })
  if (sourceId !== undefined) params.set('source_id', String(sourceId))
  if (category !== undefined) params.set('category', category)
  if (q) params.set('q', q)
  const res = await timedFetch(`${API_URL}/articles?${params.toString()}`, {
    next: { revalidate: 60 },
  })
  if (!res.ok) throw new Error(`Failed to fetch articles: ${res.status}`)
  return res.json()
}

export async function getCategories(): Promise<Category[]> {
  const res = await timedFetch(`${API_URL}/sources/categories`, { next: { revalidate: 3600 } })
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`)
  return res.json()
}

export interface Stats {
  total_articles: number
  total_sources: number
  total_subscribers: number
  articles_per_source: { name: string; count: number }[]
  articles_per_category: { category: string; label: string; count: number }[]
  articles_per_day: { date: string; count: number }[]
}

export async function getStats(): Promise<Stats> {
  const res = await timedFetch(`${API_URL}/stats`, { next: { revalidate: 60 } })
  if (!res.ok) throw new Error(`Failed to fetch stats: ${res.status}`)
  return res.json()
}

export async function getArticle(id: number): Promise<Article> {
  const res = await timedFetch(`${API_URL}/articles/${id}`, {
    next: { revalidate: 60 },
  })
  if (!res.ok) throw new Error(`Failed to fetch article ${id}: ${res.status}`)
  return res.json()
}

export async function getSources(): Promise<Source[]> {
  const res = await timedFetch(`${API_URL}/sources`, { next: { revalidate: 300 } })
  if (!res.ok) throw new Error(`Failed to fetch sources: ${res.status}`)
  return res.json()
}

export async function requestUnsubscribe(email: string): Promise<{ message: string }> {
  const res = await fetch(`${API_URL}/unsubscribe/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data?.detail || 'Request failed')
  }
  return res.json()
}

export async function subscribe(
  email: string,
  cadence: 'daily' | 'weekly'
): Promise<{ message: string }> {
  const res = await fetch(`${API_URL}/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, cadence }),
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data?.detail || `Subscription failed: ${res.status}`)
  }
  return res.json()
}
