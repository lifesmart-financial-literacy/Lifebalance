/** Shared Analytics API constants for Life Balance (app id: lifebalance). */

export const APP_ID = 'lifebalance';

/** Keep in sync with package.json `version`. */
export const APP_VERSION = '1.1.0';

/** Minimum aggregate bucket size for pupil-safe reporting. */
export const MIN_BUCKET = 5;

/** CORS allow-list for the central analytics dashboard. Off by default otherwise. */
export const CORS_ORIGINS = Object.freeze(['https://analytics.lifesmartfinance.com']);

/**
 * Headline metrics this app exposes.
 * plans_* map from the tool journey; class_launches are LifeSmart.live / lesson embeds.
 */
export const METRIC_DEFS = Object.freeze([
  {
    name: 'plans_created',
    description: 'Life Balance journeys started (tool_started).',
  },
  {
    name: 'plans_completed',
    description: 'Life Balance journeys finished through the snapshot (tool_completed).',
  },
  {
    name: 'class_launches',
    description: 'Launches from a LifeSmart.live class (iframe embed or ?from=lesson).',
  },
]);

export const METRIC_NAMES = Object.freeze(METRIC_DEFS.map((m) => m.name));

/** Catalogue event names accepted by the first-party collect endpoint (aggregates only). */
export const COLLECT_EVENT_NAMES = Object.freeze([
  'page_view',
  'tool_started',
  'tool_step_completed',
  'tool_completed',
  'feature_used',
  'result_exported',
  'class_launch',
]);
