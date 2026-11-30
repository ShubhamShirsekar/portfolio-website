'use client';

import { useEffect } from 'react';
import posthog from 'posthog-js';
import { trackEvent, type AnalyticsEvent } from '@/lib/analytics';

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com';

// Visit any page with ?notrack=1 once on your own devices to stop counting
// your own visits there (?notrack=0 undoes it).
const OPT_OUT_KEY = 'ph_notrack';

function isOptedOut(): boolean {
  const flag = new URLSearchParams(window.location.search).get('notrack');
  try {
    if (flag === '1') localStorage.setItem(OPT_OUT_KEY, '1');
    if (flag === '0') localStorage.removeItem(OPT_OUT_KEY);
    return localStorage.getItem(OPT_OUT_KEY) === '1';
  } catch {
    return flag === '1';
  }
}

// Map outbound link clicks to named events, so the buttons themselves
// don't need any tracking code.
function eventForLink(href: string): AnalyticsEvent | null {
  if (href.startsWith('mailto:')) return 'Email_Click';
  let url: URL;
  try {
    url = new URL(href, window.location.origin);
  } catch {
    return null;
  }
  if (url.origin === window.location.origin && (url.pathname === '/cv' || url.pathname === '/resume')) {
    return 'Resume_Download';
  }
  if (url.hostname.endsWith('linkedin.com')) return 'LinkedIn_Click';
  if (url.hostname.endsWith('github.com')) return 'GitHub_Click';
  return null;
}

export function PostHogInit() {
  useEffect(() => {
    if (!KEY || process.env.NODE_ENV !== 'production' || isOptedOut()) return;

    posthog.init(KEY, {
      api_host: HOST,
      defaults: '2026-08-30',
      // No cookies or local storage, so no consent banner is needed.
      // Requires "Cookieless server hash mode" to be enabled in the PostHog project settings.
      cookieless_mode: 'always',
      capture_pageview: 'history_change',
      disable_session_recording: true,
      person_profiles: 'identified_only',
    });

    // Links like shubhamshirsekar.dev/for/acme arrive as ?utm_source=acme.
    // Tag every event in this visit with the application it came from.
    const source = new URLSearchParams(window.location.search).get('utm_source');
    if (source) posthog.register({ application: source });

    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') ?? '';
      const event = eventForLink(href);
      if (event) trackEvent(event, { page: window.location.pathname, url: href });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  return null;
}
