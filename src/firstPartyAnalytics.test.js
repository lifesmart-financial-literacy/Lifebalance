import {
  isClassLaunchContext,
  maybeRecordClassLaunch,
  resetFirstPartyAnalyticsForTests,
  resolveToolEntry,
} from './firstPartyAnalytics';

beforeEach(() => {
  resetFirstPartyAnalyticsForTests();
  window.history.replaceState({}, '', '/');
  global.fetch = jest.fn(() => Promise.resolve({ ok: true }));
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('resolveToolEntry uses ?from= and treats lesson/iframe as lesson', () => {
  window.history.replaceState({}, '', '/?from=home');
  expect(resolveToolEntry()).toBe('home');

  window.history.replaceState({}, '', '/?from=lesson');
  expect(resolveToolEntry()).toBe('lesson');
  expect(isClassLaunchContext()).toBe(true);
});

test('maybeRecordClassLaunch posts class_launch once for lesson launches', () => {
  window.history.replaceState({}, '', '/?from=lesson');
  expect(maybeRecordClassLaunch()).toBe(true);
  expect(maybeRecordClassLaunch()).toBe(false);
  expect(global.fetch).toHaveBeenCalledTimes(1);
  expect(global.fetch.mock.calls[0][0]).toBe('/api/analytics/collect');
  const body = JSON.parse(global.fetch.mock.calls[0][1].body);
  expect(body.events).toEqual([{ name: 'class_launch' }]);
});
