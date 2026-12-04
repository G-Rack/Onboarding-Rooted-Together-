'use client'

import { trackStoreClick } from '@/lib/tracking'

// A small outlined link to one of the app stores. The tap is counted (see trackStoreClick).
export default function StoreLink({ href, store, children }) {
  return (
    <a className="btn btn-o" style={{ minHeight: '44px', padding: '0 18px', fontSize: '14.5px' }} href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackStoreClick(store)}>
      {children}
    </a>
  )
}
