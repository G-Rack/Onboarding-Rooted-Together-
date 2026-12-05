// Google Ads / Google tag helpers, shared by both Rooted Together sites.
//
// Nothing here is a secret, but nothing is written into the code either. The tag ID and the
// conversion labels come from Vercel environment variables. While NEXT_PUBLIC_GOOGLE_TAG_ID is
// empty, no Google script loads and every function below quietly does nothing.
//
//   NEXT_PUBLIC_GOOGLE_TAG_ID                 e.g. AW-1234567890
//   NEXT_PUBLIC_GA4_ID                        e.g. G-ABC123XYZ4 (Google Analytics 4; same value as the main site)
//   NEXT_PUBLIC_GADS_PURCHASE_LABEL           conversion label for the "purchase" conversion
//   NEXT_PUBLIC_GADS_SIGNUP_LABEL             conversion label for the "sign_up" conversion
//   (optional) NEXT_PUBLIC_GADS_PURCHASE_LABEL_MEMBERSHIP / _PRO / _OFFERING
//             a separate label for one kind of purchase; it wins over the general purchase label.

const RAW_TAG = (process.env.NEXT_PUBLIC_GOOGLE_TAG_ID || '').trim();
// Only accept the shapes Google really uses, so a typo can never put odd text into a script.
export const GOOGLE_TAG_ID = /^(AW|G|GT)-[A-Za-z0-9]{4,}$/.test(RAW_TAG) ? RAW_TAG : '';

// Google Analytics 4 measurement ID (NEXT_PUBLIC_GA4_ID), the same property as the main site. The Google tag
// loads once for both this and the Google Ads tag above. Either can be set on its own.
const RAW_GA4 = (process.env.NEXT_PUBLIC_GA4_ID || '').trim();
export const GA4_ID = /^G-[A-Za-z0-9]{4,}$/.test(RAW_GA4) ? RAW_GA4 : '';
export const GOOGLE_IDS = [...new Set([GA4_ID, GOOGLE_TAG_ID].filter(Boolean))];
export const GOOGLE_ENABLED = GOOGLE_IDS.length > 0;
export const GOOGLE_PRIMARY_ID = GOOGLE_IDS[0] || '';

// The inline script that configures every Google ID once the tag has loaded.
export function googleConfigJs(linkedSites = []) {
  const linker = linkedSites.length ? `,{linker:{domains:${JSON.stringify(linkedSites)}}}` : '';
  return `gtag('js',new Date());${GOOGLE_IDS.map((id) => `gtag('config','${id}'${linker});`).join('')}`;
}

const clean = (v) => ((v || '').trim().match(/^[A-Za-z0-9_-]{6,}$/) ? v.trim() : '');
const PURCHASE_LABELS = {
  default: clean(process.env.NEXT_PUBLIC_GADS_PURCHASE_LABEL),
  membership: clean(process.env.NEXT_PUBLIC_GADS_PURCHASE_LABEL_MEMBERSHIP),
  pro: clean(process.env.NEXT_PUBLIC_GADS_PURCHASE_LABEL_PRO),
  offering: clean(process.env.NEXT_PUBLIC_GADS_PURCHASE_LABEL_OFFERING),
};
export const SIGNUP_LABEL = clean(process.env.NEXT_PUBLIC_GADS_SIGNUP_LABEL);

// Meta (Facebook / Instagram) and TikTok advert pixels. These IDs are public by design.
export const META_PIXEL_ID = '2170035307059187';
export const TIKTOK_PIXEL_ID = 'DBQPKQJC77UFHI4PL5TG';

export const CONSENT_KEY = 'rt_consent'; // 'granted' | 'denied', set when the visitor chooses

// Countries where consent is required before ad cookies: the EU/EEA, the UK and Switzerland.
export const CONSENT_COUNTRIES = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT',
  'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH',
];
export const REGION_COOKIE = 'rt_cr'; // '1' = ask first, '0' = no banner needed (set by proxy.js)

function gtagReady() {
  return typeof window !== 'undefined' && GOOGLE_ENABLED && typeof window.gtag === 'function';
}

function once(key) {
  try {
    if (window.localStorage.getItem(key)) return false;
    window.localStorage.setItem(key, '1');
  } catch {
    /* storage blocked: fine, the transaction id still lets Google ignore a repeat */
  }
  return true;
}

// kind: 'membership' | 'pro' | 'offering' | 'service' (prayer and meditation requests). transactionId must be unique per payment (the Stripe
// session id, or the purchase row id) so a refresh never counts a sale twice.
export function trackPurchase({ value, currency = 'USD', transactionId, kind = 'offering' }) {
  if (!gtagReady() || !transactionId) return;
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) return;
  if (!once(`rt_conv_purchase_${transactionId}`)) return;
  const payload = { value: amount, currency, transaction_id: String(transactionId) };
  window.gtag('event', 'purchase', { ...payload, items: [{ item_id: kind, item_name: kind }] });
  const label = PURCHASE_LABELS[kind] || PURCHASE_LABELS.default;
  if (label && GOOGLE_TAG_ID) window.gtag('event', 'conversion', { send_to: `${GOOGLE_TAG_ID}/${label}`, ...payload });
}

// A "Join for $49" / "Get Creator Pro" button was tapped (the person is heading to Stripe checkout).
// Counted so ad spend can be judged on checkout starts, not just page views.
// plan: 'creator' | 'pro' | 'upgrade'; value: the price in USD.
export function trackCheckoutClick(plan, value) {
  try {
    if (gtagReady()) window.gtag('event', 'begin_checkout', { currency: 'USD', value, items: [{ item_id: plan, item_name: plan, price: value, quantity: 1 }] });
    if (typeof window !== 'undefined') {
      if (typeof window.fbq === 'function') window.fbq('track', 'InitiateCheckout', { value, currency: 'USD', content_name: plan });
      if (window.ttq && typeof window.ttq.track === 'function') window.ttq.track('InitiateCheckout', { value, currency: 'USD', content_name: plan });
    }
  } catch { /* never block the click */ }
}

// An App Store / Google Play button was tapped. store: 'ios' | 'android'
export function trackStoreClick(store) {
  try {
    if (gtagReady()) window.gtag('event', 'store_click', { store, click_location: 'onboarding' });
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') window.fbq('trackCustom', 'StoreClick', { content_name: store });
  } catch { /* never block the click */ }
}

// method: 'creator' | 'buyer' | 'social' | 'waitlist'
export function trackSignUp(method) {
  if (!gtagReady()) return;
  window.gtag('event', 'sign_up', { method });
  if (SIGNUP_LABEL && GOOGLE_TAG_ID) window.gtag('event', 'conversion', { send_to: `${GOOGLE_TAG_ID}/${SIGNUP_LABEL}` });
}

// The consent set-up that must run before the Google tag. Kept as a string so the standalone
// coming-soon page can use the very same logic. It sets everything to "denied" first for anyone
// who must be asked (EU/EEA, UK, Switzerland, unknown location) or who sends a Global Privacy
// Control signal, unless they already made a choice on this device.
export const CONSENT_INIT = `
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;
(function(){
  var need=/(?:^|; )${REGION_COOKIE}=0/.test(document.cookie)?false:true,
      gpc=navigator.globalPrivacyControl===true,saved=null;
  try{saved=window.localStorage.getItem('${CONSENT_KEY}')}catch(e){}
  var ok=saved==='granted'?true:saved==='denied'?false:(!need&&!gpc),v=ok?'granted':'denied';
  gtag('consent','default',{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v,wait_for_update:500});
  gtag('set','ads_data_redaction',true);
  gtag('set','url_passthrough',true);
  window.__rtAskConsent=(!saved&&need);
})();`;

// Loads the Meta and TikTok pixels (page view on load) for everyone allowed to be measured: the same
// rule as the Google tag. Visitors in the EU/EEA, UK, Switzerland, with an unknown location, or with a
// Global Privacy Control signal get no pixel until they press Accept. rtTrackSignup() fires the
// sign-up events (Meta: Lead, TikTok: CompleteRegistration) and does nothing if the pixels are not
// loaded. Kept as a string so the standalone coming-soon page can use the very same code.
export const PIXELS_INIT = `
(function(){
  if(window.rtLoadPixels)return;
  var need=/(?:^|; )${REGION_COOKIE}=0/.test(document.cookie)?false:true,
      gpc=navigator.globalPrivacyControl===true,saved=null,loaded=false;
  try{saved=window.localStorage.getItem('${CONSENT_KEY}')}catch(e){}
  window.rtLoadPixels=function(){
    if(loaded)return;loaded=true;
    try{
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq('init','${META_PIXEL_ID}');fbq('track','PageView');
    }catch(e){}
    try{
      !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
      ttq.load('${TIKTOK_PIXEL_ID}');ttq.page();}(window,document,'ttq');
    }catch(e){}
  };
  window.rtTrackSignup=function(){
    if(!loaded)return;
    try{if(window.fbq)window.fbq('track','Lead')}catch(e){}
    try{if(window.ttq)window.ttq.track('CompleteRegistration')}catch(e){}
  };
  if(saved==='granted'||(saved!=='denied'&&!need&&!gpc))window.rtLoadPixels();
})();`;

// Works out whether this visitor must be asked, WITHOUT relying on the proxy cookie having arrived with
// the page (a first-time visitor's cookie can be late). It asks /rt-region (answered by proxy.js from the
// country header) and then, for anyone outside the UK, EEA and Switzerland who has not chosen and sends no
// Global Privacy Control signal, grants consent and loads the pixels. Until it answers, everyone stays on
// "denied", so nobody who must be asked is ever measured early.
export const REGION_INIT = `
(function(){
  if(window.__rtRegionStarted)return;window.__rtRegionStarted=true;
  if(/(?:^|; )${REGION_COOKIE}=[01]/.test(document.cookie))return;
  var saved=null;try{saved=window.localStorage.getItem('${CONSENT_KEY}')}catch(e){}
  if(saved)return;
  window.__rtRegionPending=true;
  var done=function(){window.__rtRegionPending=false;try{window.dispatchEvent(new Event('rt-region-ready'))}catch(e){}};
  fetch('/rt-region',{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){
    var open=!!j&&j.ask===false;
    try{document.cookie='${REGION_COOKIE}='+(open?'0':'1')+'; path=/; max-age=86400; samesite=lax'}catch(e){}
    if(open&&navigator.globalPrivacyControl!==true){
      var s=null;try{s=window.localStorage.getItem('${CONSENT_KEY}')}catch(e){}
      if(!s){
        if(typeof window.gtag==='function')window.gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
        if(window.rtLoadPixels)window.rtLoadPixels();
      }
    }
    done();
  }).catch(done);
})();`;

// True when this visitor must be asked (UK, EEA, Switzerland, or location unknown) and has not chosen yet.
// While the region check is still running (first visit) it says no, unless ignorePending is set.
export function needsConsentChoice(ignorePending = false) {
  try {
    if (window.localStorage.getItem(CONSENT_KEY)) return false;
  } catch {
    /* storage blocked: ask */
  }
  if (new RegExp(`(?:^|; )${REGION_COOKIE}=0`).test(document.cookie)) return false;
  if (!ignorePending && window.__rtRegionPending) return false;
  return true;
}

// True once we know the answer for this visitor (a region cookie exists, or they already chose).
export function regionKnown() {
  try {
    if (window.localStorage.getItem(CONSENT_KEY)) return true;
  } catch {
    /* ignore */
  }
  return new RegExp(`(?:^|; )${REGION_COOKIE}=[01]`).test(document.cookie);
}

// The footer "Cookie settings" link calls this; the cookie bar listens for it and opens again.
export const OPEN_CONSENT_EVENT = 'rt-open-consent';
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

// Records the visitor's choice and tells Google, Meta and TikTok.
export function setConsent(granted) {
  const v = granted ? 'granted' : 'denied';
  try {
    window.localStorage.setItem(CONSENT_KEY, v);
    if (!granted) window.localStorage.removeItem('rt_attr');
  } catch {
    /* ignore */
  }
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
  }
  try {
    if (typeof window.fbq === 'function') window.fbq('consent', granted ? 'grant' : 'revoke');
    if (window.ttq) {
      if (granted && typeof window.ttq.grantConsent === 'function') window.ttq.grantConsent();
      if (!granted && typeof window.ttq.revokeConsent === 'function') window.ttq.revokeConsent();
    }
  } catch {
    /* never break the page */
  }
  if (granted && typeof window.rtLoadPixels === 'function') window.rtLoadPixels();
}

export function readConsent() {
  try {
    return window.localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}
