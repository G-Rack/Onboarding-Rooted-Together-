'use client'

import { trackCheckoutClick } from '@/lib/tracking'

// A link button for a Stripe Payment Link. If the link has not been set up yet,
// it shows a quiet "opens soon" button instead of a link that goes nowhere.
// plan + value let the click be counted as a checkout start (see trackCheckoutClick).
export default function ProCta({ href, className, style, children, soon = 'Creator Pro opens soon', plan = 'pro', value = 88 }) {
  if (href) {
    return (
      <a className={className} style={style} href={href} target="_blank" rel="noopener noreferrer" onClick={() => trackCheckoutClick(plan, value)}>
        {children}
      </a>
    )
  }
  return (
    <span className={className} style={{ ...style, opacity: 0.6, cursor: 'default' }} aria-disabled="true">
      {soon}
    </span>
  )
}
