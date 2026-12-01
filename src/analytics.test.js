import { startAnalytics } from './analytics';
import { resetAnalytics } from './lib/lifesmart-analytics';

afterEach(() => {
  resetAnalytics();
  document.getElementById('ls-consent-banner')?.remove();
  document.getElementById('ls-consent-settings')?.remove();
  document.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  document.querySelectorAll('script[src*="cloudflareinsights"]').forEach((s) => s.remove());
});

test('analytics is a no-op when no IDs are configured', () => {
  const client = startAnalytics();
  expect(client.enabled).toBe(false);
  expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  expect(document.getElementById('ls-consent-banner')).toBeNull();
});

test('production GA4 measurement ID shape is accepted by the helper', () => {
  const previous = process.env.REACT_APP_GA_MEASUREMENT_ID;
  process.env.REACT_APP_GA_MEASUREMENT_ID = 'G-GRWNK02CK5';
  try {
    // Re-import is unnecessary: startAnalytics reads process.env at call time.
    const { initAnalytics, resetAnalytics: reset } = require('./lib/lifesmart-analytics');
    reset();
    const client = initAnalytics({
      app: 'lifebalance',
      audience: 'public',
      ga4MeasurementId: 'G-GRWNK02CK5',
      privacyUrl: 'https://lifesmartfinance.com/privacy',
    });
    expect(client.enabled).toBe(true);
    // Basic consent mode: gtag.js is not injected until opt-in.
    expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
    expect(document.getElementById('ls-consent-banner')).not.toBeNull();
  } finally {
    process.env.REACT_APP_GA_MEASUREMENT_ID = previous;
  }
});

test('pupil audience never loads GA or the consent banner', () => {
  const { initAnalytics, resetAnalytics: reset } = require('./lib/lifesmart-analytics');
  reset();
  initAnalytics({
    app: 'lifebalance',
    audience: 'pupil',
    ga4MeasurementId: 'G-GRWNK02CK5',
    privacyUrl: 'https://lifesmartfinance.com/privacy',
  });
  // ADR 0001: pupil surfaces get no third-party analytics at all.
  expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  expect(document.getElementById('ls-consent-banner')).toBeNull();
});
