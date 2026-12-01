import assert from 'node:assert/strict';
import { describe, it, beforeEach } from 'node:test';
import {
  authorizeAnalyticsRequest,
  clearIntrospectCache,
  extractPresentedKey,
  parseApiKeys,
  timingSafeEqualString,
} from './auth.js';

function req(headers = {}) {
  return new Request('https://lifebalance.lifesmartfinance.com/api/analytics/v1/summary', {
    headers,
  });
}

describe('timingSafeEqualString', () => {
  it('matches equal strings', () => {
    assert.equal(timingSafeEqualString('abc', 'abc'), true);
  });
  it('rejects unequal strings', () => {
    assert.equal(timingSafeEqualString('abc', 'abd'), false);
    assert.equal(timingSafeEqualString('abc', 'ab'), false);
  });
});

describe('parseApiKeys', () => {
  it('splits comma-separated keys for rotation', () => {
    assert.deepEqual(parseApiKeys(' one,two , three '), ['one', 'two', 'three']);
  });
  it('treats empty as no keys', () => {
    assert.deepEqual(parseApiKeys(''), []);
    assert.deepEqual(parseApiKeys(undefined), []);
  });
});

describe('extractPresentedKey', () => {
  it('reads Bearer and X-API-Key', () => {
    assert.equal(extractPresentedKey(req({ Authorization: 'Bearer secret-a' })), 'secret-a');
    assert.equal(extractPresentedKey(req({ 'X-API-Key': 'secret-b' })), 'secret-b');
  });
});

describe('authorizeAnalyticsRequest', () => {
  beforeEach(() => clearIntrospectCache());

  it('returns 503 when ANALYTICS_API_KEY is unset (fail closed)', async () => {
    const result = await authorizeAnalyticsRequest(req({ Authorization: 'Bearer x' }), {});
    assert.deepEqual(result, { ok: false, status: 503, error: 'analytics_api_disabled' });
  });

  it('returns 401 when key is missing or wrong', async () => {
    const env = { ANALYTICS_API_KEY: 'good-key' };
    assert.deepEqual(await authorizeAnalyticsRequest(req(), env), {
      ok: false,
      status: 401,
      error: 'unauthorized',
    });
    assert.deepEqual(
      await authorizeAnalyticsRequest(req({ Authorization: 'Bearer bad-key' }), env),
      { ok: false, status: 401, error: 'unauthorized' },
    );
  });

  it('returns ok for a matching Bearer key and rotation peers', async () => {
    const env = { ANALYTICS_API_KEY: 'old-key,new-key' };
    assert.deepEqual(
      await authorizeAnalyticsRequest(req({ Authorization: 'Bearer new-key' }), env),
      { ok: true },
    );
    assert.deepEqual(
      await authorizeAnalyticsRequest(req({ 'X-API-Key': 'old-key' }), env),
      { ok: true },
    );
  });
});
