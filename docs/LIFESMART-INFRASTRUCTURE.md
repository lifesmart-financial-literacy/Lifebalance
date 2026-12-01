# LifeSmart infrastructure — Life Balance

Client-only tool for balancing spending, saving and life goals. It does not
sign people in and stores nothing on a LifeSmart server.

Canonical suite guide:
**[LifeSmart infrastructure](https://github.com/lifesmart-financial-literacy/lifesmart-platform/blob/main/docs/infrastructure/README.md)**

## Where it sits

Production (and the only deployment):
https://lifebalance.lifesmartfinance.com

Home's launcher, Teacher Hub, and the old `/life-balance` route all point
here. There is **no separate staging** site; Home's staging launcher also
uses the production URL.

Stack: Create React App (`react-scripts`). Hosted on **Cloudflare Pages**
project `lifebalance` (subdomain `lifebalance-5mw.pages.dev`) with the
custom domain above. `wrangler.toml` declares the Pages output dir and the
`ANALYTICS` KV binding placeholder; secrets are not stored in this GitHub
repo. Deploys are the Cloudflare dashboard Git integration on `master` from
`lifesmart-financial-literacy/Lifebalance` (build command
`npm install && npm run build`, output `build/`, preview deployments on).
Pages Functions under `functions/` serve `/api/*`.

Older `docs/DEPLOYMENT.md` material about Netlify, Vercel, GitHub Pages and
Firebase Hosting is **historical generic advice**, not how LifeSmart hosts
this app today.

## Data, auth, flags, Stripe

No SSO, Neon app DB, Firebase, feature flags, or Stripe. First-party
analytics aggregates (counts only) live in the Pages KV binding
`ANALYTICS`. Login is unchanged (there is none).

## Analytics

Consent-gated package (`@lifesmart-financial-literacy/analytics@0.1.3`,
vendored under `src/lib/lifesmart-analytics/`). Production builds bake
`REACT_APP_GA_MEASUREMENT_ID=G-GRWNK02CK5` from the committed
`.env.production` (public ID, not a secret). Optional
`REACT_APP_CF_BEACON_TOKEN` for Cloudflare Web Analytics. GA4 only loads
after opt-in; iframe embeds count as pupil surfaces and skip third-party
analytics. The browser also posts catalogue events to
`POST /api/analytics/collect` (aggregate counters in KV). The read-only
Analytics API is documented in [ANALYTICS-API.md](./ANALYTICS-API.md).

## Deploy

```sh
# Pushes to master are deployed by the Cloudflare Pages Git integration.
# Rollback: Cloudflare dashboard → Pages project `lifebalance` → Deployments.
```

## Local

```sh
cp .env.example .env    # optional analytics IDs
npm start
```

## Secrets and env (names only)

`.env.example`: `REACT_APP_GA_MEASUREMENT_ID`, `REACT_APP_CF_BEACON_TOKEN`,
plus placeholders `ANALYTICS_API_KEY`, `LIFESMART_KEYS_INTROSPECT_URL`,
`LIFESMART_KEYS_APP_TOKEN` (server-side; set on Pages, not baked into the
SPA). GitHub variable: `GA_MEASUREMENT_ID`.

Cloudflare Pages project `lifebalance`:

| Name | Kind | Where to set |
| --- | --- | --- |
| `ANALYTICS_API_KEY` | Secret | Pages → Settings → Environment variables (Encrypt), or `wrangler pages secret put ANALYTICS_API_KEY --project-name lifebalance` (central keys CLI `push`) |
| `LIFESMART_KEYS_INTROSPECT_URL` | Env (optional) | Same Pages settings |
| `LIFESMART_KEYS_APP_TOKEN` | Secret (optional) | Same Pages settings |
| `ANALYTICS` | KV binding | Pages → Settings → Bindings → KV namespace |

Do not commit real keys. No Cloudflare secrets are stored in this GitHub repo.
