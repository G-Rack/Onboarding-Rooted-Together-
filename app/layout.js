import '@fontsource/playfair-display/500.css'
import '@fontsource/playfair-display/600.css'
import '@fontsource/playfair-display/700.css'
import '@fontsource/playfair-display/500-italic.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import './globals.css'
import './pro.css'
import './hub.css'
import { SITE_NAME, SITE_URL, MAIN_SITE_URL } from '@/lib/config'
import GoogleTag from '@/components/GoogleTag'
import Pixels from '@/components/Pixels'
import ConsentBanner from '@/components/ConsentBanner'

const title = 'Rooted Together for Leaders, Churches and Ministries: open your storefront and earn from what you teach'
const description =
  'A marketplace for spiritual mothers, pastors, churches and ministries. Open your storefront, sell courses, ebooks, audiobooks, printables, templates, routines and 1:1 calls, add prayer and meditation requests with Creator Pro, and get paid to your bank through Stripe.'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { title, description, siteName: SITE_NAME, type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
  alternates: { canonical: '/' },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FBF6EF',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <GoogleTag />
        <Pixels />
        {children}
        <ConsentBanner privacyHref={`${MAIN_SITE_URL}/privacy`} />
      </body>
    </html>
  )
}
