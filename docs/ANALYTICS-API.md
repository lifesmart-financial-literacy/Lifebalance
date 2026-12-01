# Life Balance Analytics API v1

Read-only, key-protected HTTP API for the central dashboard
([analytics.lifesmartfinance.com](https://analytics.lifesmartfinance.com)).
App id: `lifebalance`.

## Where it runs

| Item | Value |
| --- | --- |
| Platform | Cloudflare Pages Functions (project `lifebalance`) |
| Base URL | `https://lifebalance.lifesmartfinance.com/api/analytics/v1` |
| Storage | KV binding `ANALYTICS` (daily aggregate counters only) |
| Ingest | `POST /api/analytics/collect` (browser, catalogue events, no API key) |

SPA assets stay on Pages; `/api/*` is routed to Functions via `public/_routes.json`.

## Auth

- Header `Authorization: Bearer <key>` or `X-API-Key: <key>`.
- Server secret `ANALYTICS_API_KEY` (comma-separated for rotation overlap).
- Missing/invalid key → `401 { "error": "unauthorized" }`.
- Secret unset (and no optional introspect) → `503 { "error": "analytics_api_disabled" }`.
- CORS: allow only `https://analytics.lifesmartfinance.com` (preflight otherwise 403).
- Optional: if `LIFESMART_KEYS_INTROSPECT_URL` and `LIFESMART_KEYS_APP_TOKEN` are set, also accept keys that introspect as active for app `lifebalance` with scope `analytics:read` (5-minute cache, fail closed).

Keys are managed centrally from **lifesmart-platform** (`npm run keys -- … --app lifebalance`). Do not mint production keys in this repo.

## Metrics

| Name | Description |
| --- | --- |
| `plans_created` | Life Balance journeys started (`tool_started`). |
| `plans_completed` | Journeys finished through the snapshot (`tool_completed`). |
| `class_launches` | Launches from a LifeSmart.live class (iframe, `?from=lesson`, or lifesmart.live referrer). |

Pupil-safe aggregates: buckets with counts in `1..4` are omitted (minimum bucket size 5). No names, emails, scores, or free text are stored.

## Endpoints

### `GET /health` (no auth)

```bash
curl -sS 'https://lifebalance.lifesmartfinance.com/api/analytics/v1/health'
```

### `GET /metrics`

```bash
curl -sS \
  -H "Authorization: Bearer $ANALYTICS_API_KEY" \
  'https://lifebalance.lifesmartfinance.com/api/analytics/v1/metrics'
```

### `GET /summary?from=YYYY-MM-DD&to=YYYY-MM-DD`

Default range: last 28 days, `Europe/London`.

```bash
curl -sS \
  -H "Authorization: Bearer $ANALYTICS_API_KEY" \
  'https://lifebalance.lifesmartfinance.com/api/analytics/v1/summary?from=2026-11-01&to=2026-11-28'
```

### `GET /timeseries?metric=<name>&from&to&interval=day|week`

```bash
curl -sS \
  -H "Authorization: Bearer $ANALYTICS_API_KEY" \
  'https://lifebalance.lifesmartfinance.com/api/analytics/v1/timeseries?metric=plans_created&interval=day&from=2026-11-01&to=2026-11-28'
```

### `GET /events?from&to&limit=`

Aggregated first-party event counts by name (never raw rows).

```bash
curl -sS \
  -H "Authorization: Bearer $ANALYTICS_API_KEY" \
  'https://lifebalance.lifesmartfinance.com/api/analytics/v1/events?from=2026-11-01&to=2026-11-28'
```

## Secrets and bindings (names only)

Set on the Cloudflare Pages project `lifebalance` (Production; Preview optional). Prefer the central keys CLI `push` for `ANALYTICS_API_KEY`.

| Name | Where | Purpose |
| --- | --- | --- |
| `ANALYTICS_API_KEY` | Pages **secret** (or `wrangler pages secret put ANALYTICS_API_KEY --project-name lifebalance`) | Bearer / X-API-Key for read API; comma-separated for rotation |
| `LIFESMART_KEYS_INTROSPECT_URL` | Pages env/secret (optional) | Central introspect URL |
| `LIFESMART_KEYS_APP_TOKEN` | Pages **secret** (optional) | Server token for introspect |
| `ANALYTICS` | Pages **KV namespace binding** | First-party daily counters |

New credential needed (ops, not committed): create a KV namespace and bind it as `ANALYTICS`, then create/push an `analytics:read` key for app `lifebalance` from lifesmart-platform. No Firebase service account and no Neon credential are required for this app.

Local templates: `.env.example` (placeholders), `.dev.vars.example` (Pages Functions via Wrangler).

## Rate limit

Best-effort Cache API limit (~120 read req/min/IP, ~60 collect req/min/IP). Documented; not a hard multi-isolate guarantee.

## Tests

```bash
npm run test:analytics-api
```

Covers auth `503` / `401` / `200` and `plans_created` aggregation.
