import { ImageResponse } from 'next/og'
import { getArticle } from '@/lib/api'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const revalidate = 3600

export default async function Image({ params }: { params: { id: string } }) {
  const id = parseInt(params.id, 10)
  const article = isNaN(id) ? null : await getArticle(id).catch(() => null)

  const title = article?.title ?? 'Today in AI'
  const source = article?.source.name ?? ''
  const fontSize = title.length > 100 ? 42 : title.length > 60 ? 52 : 60

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#030712',
          display: 'flex',
          flexDirection: 'column',
          padding: '56px 64px',
          fontFamily: 'Georgia, serif',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 5,
            background: '#4f46e5',
            display: 'flex',
          }}
        />

        {/* Logo + source row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            marginBottom: 48,
          }}
        >
          <div
            style={{
              background: '#312e81',
              borderRadius: 6,
              padding: '8px 20px',
              display: 'flex',
            }}
          >
            <span style={{ color: '#a5b4fc', fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>
              Today in AI
            </span>
          </div>
          {source && (
            <span style={{ color: '#4b5563', fontSize: 20 }}>{source}</span>
          )}
        </div>

        {/* Headline */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <span
            style={{
              color: '#f9fafb',
              fontSize,
              fontWeight: 900,
              lineHeight: 1.15,
            }}
          >
            {title}
          </span>
        </div>

        {/* Footer rule */}
        <div
          style={{
            borderTop: '1px solid #1f2937',
            paddingTop: 20,
            marginTop: 24,
            display: 'flex',
          }}
        >
          <span style={{ color: '#374151', fontSize: 18 }}>Today in AI</span>
        </div>
      </div>
    ),
    { ...size },
  )
}
