# Verification and local review

## Checks

- Infrastructure checks passed: 14 tests. Browser checks passed: 19 scenarios in the final full run; these use isolated responses, not a database.
- Production build: `npm run build`.
- Infrastructure / domain / HTTP request shape tests: `npm test` (Vite SSR modules and isolated Axios adapters).
- Browser checks: `npm run test:browser` (Playwright with the installed Chrome; configure another Playwright browser if Chrome is not installed).
- Browser fixtures live only under tests/browser and intercept local requests. They do not create real users, payments, certificates or database records and are not part of the application bundle.
- Public authentication pages; farmer, cooperative director and agronomist navigation; mobile sign-in; role denial; invitation submission; populated field/ledger/observation resources; prescription application; regional bulletin publication; satellite interval payload; license-free community UI and case detail.
- Initial browser run found the cooperative dashboard decimal formatting exception; it was corrected before the successful rerun.
- `public/`, the favicon and `src/assets/logo-sumaqagro.png` must have no diff from b980c8c.

## Runtime limits

The C# service was not listening on localhost:5192 when the first checks ran. Docker Desktop's Linux engine was also unavailable. Therefore browser fixture checks are **not** end-to-end persistence tests. The backend developer must run the real C# API and MySQL before final acceptance of HTTP integration, authorization and database effects.

PrimeVue was changed to the community v4 line and compatible PrimeUIX themes with explicit user approval after the initial v5 UI displayed Invalid PrimeUI License. The SumaqAgro preset and identity resources remain. Installation follows the official v4 Vite setup: https://v4.primevue.org/vite . No license notification was hidden with CSS.

The production build still reports a large main chunk; that warning does not fail compilation. npm reported existing dependency advisories at installation; no unreviewed automatic dependency-wide upgrade was applied.

## Commands

Run in the Vue repository:

```powershell
npm ci
npm test
npm run build
npm run test:browser
npm run dev -- --host 127.0.0.1
```

The dev URL is http://127.0.0.1:5173. `/api` now proxies by default to the Docker gateway at http://127.0.0.1:8080. For a standalone C# process, set SUMAQAGRO_API_PROXY_TARGET=http://127.0.0.1:5192 before starting Vite. Existing Firebase publishes dist; Docker Nginx uses BACKEND_URL. No deployment was performed.

## Git

Features were created from local develop and integrated locally only after user authorization. main and remote branches were not changed. Check the exact commit list with:

```powershell
git log --oneline origin/develop..develop
git diff --stat origin/develop..develop
```

Review before publishing. The agent did not execute push. To publish the completed local integration yourself:

```powershell
git push origin develop
```

To publish an individual feature, replace its exact name in `git push -u origin feature/<name>`; inspect `git branch` first. Retain feature branches for review. No history rewrite or release was performed.

## Real local registration follow-up

The initial registration failure was a 502 from Vite: Docker exposed the API through port 8080 while the dev proxy still targeted the unavailable standalone port 5192. The proxy target is now configurable and defaults to the Docker gateway.

After Docker became available, real local checks (no HTTP fixtures) confirmed:

- POST /users: 201, followed by POST /tokens: 200 and GET /profiles?userId=...: 200 with the created profile.
- Browser registration form: real 201; browser sign-in: real 200; navigation to plan selection for a new account without an active subscription.
- Two fictitious QA accounts were created in local Docker MySQL for these checks. Passwords and JWTs were not logged or committed.

This verifies registration/session/profile persistence locally; it does not establish that every other workflow has passed end to end.
