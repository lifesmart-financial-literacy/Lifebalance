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
with the custom domain above. This repo has no wrangler file and no
Cloudflare GitHub secrets, so deploys are likely the dashboard Git
integration on `master`. **TODO**: record the exact Pages project name and
the official deploy path (Git integration vs a desktop
`wrangler pages deploy`).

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

Until the Pages project name is written down:

```sh
npm run build
# Then publish the build/ folder with Wrangler or let the Pages Git
# integration on master do it.
# Rollback: Cloudflare dashboard → the Pages project → Deployments.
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
