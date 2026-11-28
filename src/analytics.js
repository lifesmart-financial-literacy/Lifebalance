// Suite analytics (see lifesmart-platform docs/adr/0001-analytics.md).
//
// Off unless REACT_APP_GA_MEASUREMENT_ID (GA4) or REACT_APP_CF_BEACON_TOKEN (Cloudflare Web
// Analytics) is set at build time. GA4 only loads after the visitor opts in. When the app is
// embedded in an iframe (for example a classroom lesson) it counts as a pupil surface and no
// third-party analytics run at all.
import { initAnalytics } from './lib/lifesmart-analytics';

export function startAnalytics() {
  return initAnalytics({
    app: 'lifebalance',
    audience: 'public',
    ga4MeasurementId: process.env.REACT_APP_GA_MEASUREMENT_ID,
    cloudflareBeaconToken: process.env.REACT_APP_CF_BEACON_TOKEN,
    privacyUrl: 'https://lifesmartfinance.com/privacy',
  });
}
