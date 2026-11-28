import { startAnalytics } from './analytics';
import { resetAnalytics } from './lib/lifesmart-analytics';

afterEach(() => resetAnalytics());

test('analytics is a no-op when no IDs are configured', () => {
  const client = startAnalytics();
  expect(client.enabled).toBe(false);
  expect(document.querySelector('script[src*="googletagmanager"]')).toBeNull();
  expect(document.getElementById('ls-consent-banner')).toBeNull();
});
