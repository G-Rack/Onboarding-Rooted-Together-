import { ImageResponse } from 'next/og'

// The preview card shown when the creator page is shared (iMessage, WhatsApp, Facebook, Instagram DMs, X).
export const alt = 'Rooted Together for leaders, churches and ministries: open your storefront and earn from what you teach.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 90px', background: '#FBF6EF', color: '#2E1B10' }}>
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: 6, textTransform: 'uppercase', color: '#6B4226', fontWeight: 700 }}>Rooted Together for Creators</div>
        <div style={{ display: 'flex', marginTop: 28, fontSize: 72, lineHeight: 1.08, fontWeight: 700, letterSpacing: -2, fontFamily: 'Georgia, serif' }}>
          Open your storefront. Earn from what you teach.
        </div>
        <div style={{ display: 'flex', marginTop: 36, fontSize: 32, color: '#6F5846' }}>
          For spiritual mothers, pastors, churches and ministries.
        </div>
        <div style={{ display: 'flex', marginTop: 44 }}>
          <div style={{ display: 'flex', padding: '16px 34px', borderRadius: 999, background: '#6B4226', color: '#FBF6EF', fontSize: 30, fontWeight: 700 }}>
            One payment of $49. No monthly storefront fee.
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
