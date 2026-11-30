// Analytics event names and tracking helpers (PostHog, cookieless).
// Outbound link clicks are tracked automatically by components/analytics/PostHogInit.
import posthog from 'posthog-js';

export type AnalyticsEvent =
  | 'CTA_Click'
  | 'Project_View'
  | 'Resume_Download'
  | 'Contact_Submit'
  | 'Email_Click'
  | 'GitHub_Click'
  | 'LinkedIn_Click';

interface EventProperties {
  page?: string;
  project?: string;
  cta?: string;
  url?: string;
}

export function trackEvent(event: AnalyticsEvent, properties?: EventProperties): void {
  if (process.env.NODE_ENV === 'development') {
    console.log('[Analytics]', event, properties);
  }
  // No-op until PostHog is initialised (dev, missing key, or opted out)
  if (posthog.__loaded) posthog.capture(event, properties);
}

export const analytics = {
  ctaClick: (cta: string, page: string) => trackEvent('CTA_Click', { cta, page }),
  projectView: (project: string) => trackEvent('Project_View', { project }),
  resumeDownload: () => trackEvent('Resume_Download'),
  contactSubmit: () => trackEvent('Contact_Submit'),
  githubClick: (project?: string) => trackEvent('GitHub_Click', { project }),
  linkedinClick: () => trackEvent('LinkedIn_Click'),
};
