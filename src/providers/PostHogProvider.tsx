'use client'

import { Suspense, useEffect } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import analytics, { startTracking } from '@/lib/track'

function PostHogPageView() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  useEffect(() => {
    if (!pathname) return
    const query = searchParams?.toString()
    analytics.capture('$pageview', { $current_url: window.origin + pathname + (query ? `?${query}` : ''), $pathname: pathname })
  }, [pathname, searchParams])

  return null
}

async function load() {
  const key = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key) return
  const { default: posthog } = await import('posthog-js')
  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-01-30',
    capture_pageview: false, // Disable automatic pageview capture, as we capture manually
    capture_pageleave: true,
    autocapture: true,
    capture_exceptions: true,
    debug: process.env.NODE_ENV === 'development',
  })
  startTracking(posthog)
}

let asked = false

/** Fetches analytics once the page has loaded and the browser is free, or straight away if the visitor is leaving. */
export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (asked) return
    asked = true
    const start = () => void load().catch((error) => console.warn('Analytics did not load:', error))
    const whenFree = () => ('requestIdleCallback' in window ? window.requestIdleCallback(start, { timeout: 3000 }) : setTimeout(start, 1500))
    if (document.readyState === 'complete') whenFree()
    else window.addEventListener('load', whenFree, { once: true })
  }, [])

  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </>
  )
}
