import type { User } from '@/types'

type CommandQueue = ((...args: unknown[]) => void) & { q?: unknown[] }

declare global {
  interface Window {
    clarity?: CommandQueue
    dataLayer?: unknown[]
  }
}

export type AnalyticsConsent = 'granted' | 'denied'

export type AnalyticsEvent =
  | 'instagram_connect_started'
  | 'configuration_created'
  | 'scheduling_created'
  | 'scheduling_updated'
  | 'upgrade_clicked'

const CLARITY_PROJECT_ID = process.env.VUE_APP_CLARITY_ID
const TAG_MANAGER_CONTAINER_ID = process.env.VUE_APP_GTM_ID
const CONSENT_STORAGE_KEY = 'mirra_analytics_consent'

export const isAnalyticsEnabled = Boolean(CLARITY_PROJECT_ID || TAG_MANAGER_CONTAINER_ID)

// Google only recognizes consent commands when the Arguments object itself is pushed, not an array
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments)
}

function clarity(...args: unknown[]): void {
  window.clarity?.(...args)
}

function appendScript(src: string): void {
  const script = document.createElement('script')
  script.async = true
  script.src = src
  document.head.appendChild(script)
}

// EEA, UK and Switzerland require opt-in before analytics cookies; everywhere else they are on until the user declines
const OPT_IN_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT',
  'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO',
  'GB', 'CH'
]

function googleConsentState(analyticsStorage: AnalyticsConsent): Record<string, AnalyticsConsent> {
  return {
    analytics_storage: analyticsStorage,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  }
}

function loadTagManager(containerId: string, consent: AnalyticsConsent | null): void {
  window.dataLayer = window.dataLayer || []
  gtag('consent', 'default', googleConsentState(consent ?? 'granted'))
  if (consent === null) {
    gtag('consent', 'default', { ...googleConsentState('denied'), region: OPT_IN_REGIONS })
  }
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  appendScript(`https://www.googletagmanager.com/gtm.js?id=${containerId}`)
}

// Without an explicit consent call, Clarity itself keeps cookies off in opt-in regions
function loadClarity(projectId: string, consent: AnalyticsConsent | null): void {
  const queue: CommandQueue = function (...args: unknown[]) {
    (queue.q = queue.q || []).push(args)
  }
  window.clarity = window.clarity || queue
  appendScript(`https://www.clarity.ms/tag/${projectId}`)
  if (consent === 'granted') grantClarityConsent()
}

function grantClarityConsent(): void {
  clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
}

export function getStoredConsent(): AnalyticsConsent | null {
  try {
    const stored = localStorage.getItem(CONSENT_STORAGE_KEY)
    return stored === 'granted' || stored === 'denied' ? stored : null
  } catch {
    return null
  }
}

export function saveConsent(consent: AnalyticsConsent): void {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, consent)
  } catch {
    // Without storage the banner simply shows again on the next visit
  }
  gtag('consent', 'update', googleConsentState(consent))
  if (consent === 'granted') {
    grantClarityConsent()
  } else {
    clarity('stop')
  }
}

export function identifyUser(user: User): void {
  clarity('identify', String(user.Id), undefined, undefined, `${user.Name} (#${user.Id})`)
  // Asks Clarity to keep this session's recording even if it ever starts sampling traffic
  clarity('upgrade', 'authenticated')
  window.dataLayer?.push({ event: 'user_identified', user_id: String(user.Id) })
}

export function forgetUser(): void {
  window.dataLayer?.push({ user_id: undefined })
}

export function trackEvent(name: AnalyticsEvent): void {
  clarity('event', name)
  window.dataLayer?.push({ event: name })
}

export function initAnalytics(currentUser: User | null): void {
  const consent = getStoredConsent()
  if (TAG_MANAGER_CONTAINER_ID) loadTagManager(TAG_MANAGER_CONTAINER_ID, consent)
  if (CLARITY_PROJECT_ID && consent !== 'denied') loadClarity(CLARITY_PROJECT_ID, consent)
  if (currentUser) identifyUser(currentUser)
}
