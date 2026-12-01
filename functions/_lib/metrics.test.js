import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  incrementsForCollectEvent,
  memoryKv,
  recordCollectEvents,
  summaryMetrics,
  timeseries,
} from './store.js';
import { suppressMetrics, suppressPoints } from './suppress.js';

describe('incrementsForCollectEvent', () => {
  it('maps tool_started to plans_created and lesson entry to class_launches', () => {
    assert.deepEqual(incrementsForCollectEvent({ name: 'tool_started', entry: 'direct' }), {
      metrics: ['plans_created'],
      events: ['tool_started'],
    });
    assert.deepEqual(incrementsForCollectEvent({ name: 'tool_started', entry: 'lesson' }), {
      metrics: ['plans_created', 'class_launches'],
      events: ['tool_started'],
    });
    assert.deepEqual(incrementsForCollectEvent({ name: 'tool_completed' }), {
      metrics: ['plans_completed'],
      events: ['tool_completed'],
    });
    assert.deepEqual(incrementsForCollectEvent({ name: 'class_launch' }), {
      metrics: ['class_launches'],
      events: ['class_launch'],
    });
  });
});

describe('summaryMetrics', () => {
  it('sums plans_created across the range from KV counters', async () => {
    const kv = memoryKv();
    await recordCollectEvents(kv, [{ name: 'tool_started', entry: 'direct' }], '2026-11-01');
    await recordCollectEvents(kv, [{ name: 'tool_started', entry: 'lesson' }], '2026-11-02');
    await recordCollectEvents(kv, [{ name: 'tool_completed' }], '2026-11-02');
    await recordCollectEvents(kv, [{ name: 'class_launch' }], '2026-11-03');

    const metrics = await summaryMetrics(kv, '2026-11-01', '2026-11-03');
    assert.equal(metrics.plans_created, 2);
    assert.equal(metrics.plans_completed, 1);
    assert.equal(metrics.class_launches, 2);

    const points = await timeseries(kv, 'plans_created', '2026-11-01', '2026-11-03', 'day');
    assert.deepEqual(points, [
      { date: '2026-11-01', value: 1 },
      { date: '2026-11-02', value: 1 },
      { date: '2026-11-03', value: 0 },
    ]);
  });
});

describe('suppress', () => {
  it('omits metric buckets smaller than 5', () => {
    assert.deepEqual(suppressMetrics({ plans_created: 4, plans_completed: 5, class_launches: 0 }), {
      plans_completed: 5,
      class_launches: 0,
    });
    assert.deepEqual(
      suppressPoints([
        { date: '2026-11-01', value: 0 },
        { date: '2026-11-02', value: 3 },
        { date: '2026-11-03', value: 9 },
      ]),
      [
        { date: '2026-11-01', value: 0 },
        { date: '2026-11-03', value: 9 },
      ],
    );
  });
});
