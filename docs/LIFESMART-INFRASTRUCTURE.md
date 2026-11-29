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
custom domain above. This repo has no wrangler file and no Cloudflare
GitHub secrets. Deploys are the Cloudflare dashboard Git integration on
`master` from `lifesmart-financial-literacy/Lifebalance` (build command
`npm install && npm run build`, output `build/`, preview deployments on).

Older `docs/DEPLOYMENT.md` material about Netlify, Vercel, GitHub Pages and
Firebase Hosting is **historical generic advice**, not how LifeSmart hosts
this app today.

## Data, auth, flags, Stripe

None. No SSO, no Neon, no Firebase, no feature flags, no Stripe.

## Analytics

Consent-gated package. GitHub variable `GA_MEASUREMENT_ID` is
`G-GRWNK02CK5` (`REACT_APP_GA_MEASUREMENT_ID` in `.env.example`). Optional
`REACT_APP_CF_BEACON_TOKEN`.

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

`.env.example`: `REACT_APP_GA_MEASUREMENT_ID`, `REACT_APP_CF_BEACON_TOKEN`.
GitHub variable: `GA_MEASUREMENT_ID`. No Cloudflare secrets are stored in
this GitHub repo.
