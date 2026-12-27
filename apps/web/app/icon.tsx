import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

// Newspaper-style icon: broadcast dot + 3 diminishing lines = "live news feed"
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
          borderRadius: 7,
          padding: '0 6px',
          gap: 5,
        }}
      >
        {/* Live signal dot */}
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: '#a5b4fc',
            flexShrink: 0,
          }}
        />
        {/* Three lines suggesting article headlines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3.5, flex: 1 }}>
          <div style={{ background: '#ffffff', height: 2.5, borderRadius: 2 }} />
          <div style={{ background: 'rgba(255,255,255,0.6)', height: 2, borderRadius: 2, width: '85%' }} />
          <div style={{ background: '#818cf8', height: 2, borderRadius: 2, width: '55%' }} />
        </div>
      </div>
    ),
    { ...size }
  )
}
