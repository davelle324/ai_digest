import { ImageResponse } from 'next/og'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: '#030712',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '64px',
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
            height: 6,
            background: '#4f46e5',
            display: 'flex',
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <span
            style={{
              color: '#818cf8',
              fontSize: 22,
              letterSpacing: 8,
              textTransform: 'uppercase',
            }}
          >
            Today in AI
          </span>
          <div
            style={{
              width: 60,
              height: 3,
              background: '#4f46e5',
              display: 'flex',
            }}
          />
          <span
            style={{
              color: '#ffffff',
              fontSize: 76,
              fontWeight: 900,
              lineHeight: 1.1,
              textAlign: 'center',
            }}
          >
            Your daily AI &amp; ML briefing
          </span>
          <span style={{ color: '#374151', fontSize: 24, marginTop: 8 }}>
            {today}
          </span>
        </div>
      </div>
    ),
    { ...size },
  )
}
