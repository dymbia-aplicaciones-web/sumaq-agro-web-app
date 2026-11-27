# SumaqAgro – Web Application

[![Vue](https://img.shields.io/badge/Vue-3-4FC08D?logo=vuedotjs)](https://vuejs.org/)
[![PrimeVue](https://img.shields.io/badge/PrimeVue-5-41B883?logo=primevue)](https://primevue.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE.md)

**SumaqAgro** web application (by the **Dymbia** startup) for Andean potato and specialty coffee producers, cooperatives, and agronomists. It is a *Single Page Application* built with **Vue 3**, **JavaScript**, and **PrimeVue**, organized by *bounded context* following **Domain-Driven Design**.

The application uses **Vite** for development and production builds, **Pinia** for state management, **Vue Router** for navigation, **Axios** for RESTful API communication, and **Vue I18n** for Spanish and English translations. **Leaflet** supports interactive maps, while **Chart.js** and **vue-chartjs** provide charts.

## Requirements

| Tool | Version | Check with |
|---|---|---|
| [Node.js](https://nodejs.org/) | 20.19+ or 22.12+; Node.js 24 recommended | `node --version` |
| npm | 10+ recommended | `npm --version` |
| Git | 2.x | `git --version` |

Libraries do not need to be installed individually: they are listed in `package.json` and installed with `npm install`.

## Running locally

```bash
git clone https://github.com/dymbia-aplicaciones-web/sumaqAgro-app-web-.git
cd sumaqAgro-app-web-
npm install
```

The application consumes the **SumaqAgro Platform** RESTful API. Start the backend before using features that require authentication or application data.

The development configuration in `.env.development` uses a relative API URL:

```dotenv
VITE_SUMAQAGRO_PLATFORM_API_URL="/api/v1"
```

`vite.config.js` forwards requests beginning with `/api` to `http://127.0.0.1:5192`:

```javascript
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:5192'
    }
  }
})
```

Update the proxy target if the backend runs on a different port. Then start the application:

```bash
# Application at http://localhost:5173
npm run dev
```

Open the address printed by Vite, register an account at `/sign-up`, and sign in at `/sign-in`.

### Authentication and subscriptions

The application includes sign-in, sign-up, password recovery, and password reset views:

| Route | Description |
|---|---|
| `/sign-in` | Sign in |
| `/sign-up` | Register an account |
| `/forgot-password` | Request password recovery |
| `/reset-password` | Set a new password using a recovery token |

Authentication uses the backend by default. The development authentication mock is currently disabled.

Access to protected workspaces depends on the user's role and active subscription. The subscription views are:

| Route | Description |
|---|---|
| `/subscriptions/plans` | Plan catalog |
| `/subscriptions/checkout` | Checkout |
| `/subscriptions` | Billing history |

The current checkout implementation submits a simulated payment outcome to the backend.

### Available commands

| Command | Description |
|---|---|
| `npm run dev` | Runs the application with the Vite development server |
| `npm run build` | Builds the application for production in `dist/` |
| `npm run preview` | Serves the production build locally for preview |

### Fake API

The repository also includes mock collections in `server/db.json` and resource mappings in `server/routes.json`.

To run the fake API:

```bash
npx json-server --watch server/db.json --routes server/routes.json --port 3000
```

To use it, set the development API URL to:

```dotenv
VITE_SUMAQAGRO_PLATFORM_API_URL="http://localhost:3000/api/v1"
```

Restart Vite after changing environment variables. The fake API provides mock resources; authentication and other backend-specific operations require the real platform or a corresponding mock implementation.

## Deployment

The repository includes configurations for **Firebase Hosting** and a **Docker container with Nginx**.

Vite reads `.env.production` when building for production. Its current API URL is:

```dotenv
VITE_SUMAQAGRO_PLATFORM_API_URL="/api/v1"
```

This relative URL requires the production server to forward `/api` requests to the backend.

### Firebase Hosting

The configured Firebase project is `sumaqagro-appweb`. Access to that project is required to deploy.

When setting up a computer for the first time:

```bash
npm install -g firebase-tools
firebase login
```

For Firebase Hosting, set `VITE_SUMAQAGRO_PLATFORM_API_URL` in `.env.production` to the backend's public API URL before building. The current Firebase configuration only includes the SPA rewrite and does not forward `/api` requests.

The backend must allow requests from the deployed frontend origin through its CORS configuration.

To deploy:

```bash
npm run build
firebase deploy --only hosting
```

`firebase.json` publishes `dist/` and redirects application routes to `index.html`, allowing Vue Router to open the correct view when the page is reloaded. `.firebaserc` specifies the Firebase project.

### Docker and Nginx

The `Dockerfile` builds the application with Node.js 24 and serves `dist/` through Nginx.

```bash
docker build -t sumaqagro-web .
docker run --rm -p 8081:80 -e BACKEND_URL=http://host.docker.internal:5192 sumaqagro-web
```

Open `http://localhost:8081`.

`BACKEND_URL` specifies the backend origin. `nginx.conf` forwards `/api/` requests to that origin and serves `index.html` for application routes.

## Structure

Business bounded contexts are organized directly under `src/`, with four layers: `domain`, `application`, `infrastructure`, and `presentation`. Shared resources are grouped in `shared/`.

```text
sumaqAgro-app-web-/
├── public/                                # Static assets copied into the build
├── server/
│   ├── db.json                            # Mock API collections
│   ├── routes.json                        # Mock API resource mappings
│   └── start.sh                           # Fake API startup script
├── src/
│   ├── assets/                            # Assets imported by the application
│   ├── locales/
│   │   ├── es.json                        # Spanish translations
│   │   └── en.json                        # English translations
│   │
│   ├── shared/
│   │   ├── domain/model/                  # Shared domain models
│   │   ├── application/                   # Shared layout store
│   │   ├── infrastructure/                # BaseApi, BaseEndpoint, BaseAssembler, downloads
│   │   └── presentation/
│   │       ├── components/                # Layout, sidebar, toolbar, reusable components
│   │       ├── theme/                     # SumaqAgro PrimeVue preset
│   │       └── views/                     # Forbidden and page-not-found views
│   │
│   ├── iam/                               # Authentication, sessions, guards, interceptor
│   ├── field-management/                  # Plots, campaigns, mapping, and cost ledgers
│   │   ├── domain/model/
│   │   │   ├── entities/                  # Domain entities
│   │   │   └── commands/                  # Domain commands
│   │   ├── application/                   # Pinia store (*.store.js)
│   │   ├── infrastructure/
│   │   │   ├── assemblers/                # API resources ↔ domain models
│   │   │   └── endpoints/                 # HTTP calls for each resource
│   │   └── presentation/
│   │       ├── components/                # Context-specific Vue components
│   │       ├── views/                     # Vue single-file components (*.vue)
│   │       └── field-management-routes.js # Context routes
│   │
│   ├── crop-health/                       # Monitoring, climate, alerts, pests, prescriptions
│   ├── profiles/                          # Profiles, cooperatives, members, agronomists
│   ├── harvest-certification/             # Harvest batches, certificates, traceability
│   ├── subscriptions/                     # Plans, checkout, billing history
│   │
│   ├── app.vue                            # Root Vue component
│   ├── main.js                            # Application setup and PrimeVue registration
│   ├── router.js                          # Root routes and navigation guards
│   ├── pinia.js                           # Shared Pinia instance
│   ├── i18n.js                            # Vue I18n configuration
│   └── style.css                          # Global styles
├── .env.development                       # Development API and endpoint configuration
├── .env.production                        # Production API and endpoint configuration
├── vite.config.js                         # Vue plugin and development API proxy
├── firebase.json                          # Firebase Hosting directory and SPA rewrite
├── .firebaserc                            # Firebase project
├── Dockerfile                             # Production container build
├── nginx.conf                             # Static hosting and production API proxy
├── CONTRIBUTING.md                        # Architecture and contribution guidelines
├── CHANGELOG.md                           # Release history
├── LICENSE.md
└── package.json
```

A new *bounded context* creates its folder with the same layers, registers its routes in `src/router.js`, and adds its Spanish and English translations to `src/locales/es.json` and `src/locales/en.json`.

Architecture rules and contribution guidelines are documented in [CONTRIBUTING.md](CONTRIBUTING.md).

## How we work

- **GitFlow:** `main` for production, `develop` for integration, and `feature/<context>-<description>` branches for feature work. Release and urgent fixes use `release/*` and `hotfix/*`.
- **Conventional Commits:** `feat(<context>): ...`, `fix(...)`, `refactor(...)`, `chore: ...`, and `docs: ...`.
- **Conflicts:** preserve route registrations from both branches in `src/router.js`. When merging translations, preserve the keys added by each context in both locale files.
- **Validation:** run `npm run build` and verify the affected user flows before submitting a pull request.

## Security

Navigation guards control access to pages according to authentication, roles, and subscription status. The backend remains responsible for authenticating and authorizing protected operations.

The Axios interceptor attaches the session token to protected API requests using `Authorization: Bearer <token>`. A `401 Unauthorized` response for the current session invalidates that session, and protected routes redirect to sign-in. The application also checks session expiration during navigation.

Variables prefixed with `VITE_` are included in the frontend build. Keep backend secrets, signing keys, and payment-provider access tokens on the server.

## License

This project is licensed under the [MIT License](LICENSE.md).
