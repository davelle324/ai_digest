export function stripHtml(text: string | null): string {
  if (!text) return ''
  return text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function formatDate(dateStr: string | null, month: 'short' | 'long' = 'short'): string {
  if (!dateStr) return ''
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return ''

    if (month === 'short') {
      const diffMs = Date.now() - date.getTime()
      const mins = Math.floor(diffMs / 60_000)
      const hours = Math.floor(diffMs / 3_600_000)
      const days = Math.floor(diffMs / 86_400_000)

      if (mins < 2)   return 'just now'
      if (mins < 60)  return `${mins}m ago`
      if (hours < 24) return `${hours}h ago`
      if (days === 1) return 'yesterday'
      if (days < 7)   return `${days}d ago`
    }

    return date.toLocaleDateString('en-US', { year: 'numeric', month, day: 'numeric' })
  } catch {
    return ''
  }
}
