# SumaqAgro — Web Application

![Vue](https://img.shields.io/badge/Vue-3-4FC08D?style=flat&logo=vuedotjs&logoColor=white)
![PrimeVue](https://img.shields.io/badge/PrimeVue-4-41B883?style=flat&logo=primevue&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Release](https://img.shields.io/badge/Release-v2.0.0-blue?style=flat&logo=github&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat)](LICENSE.md)

**Agricultural management, satellite monitoring and digital quality certification for Peruvian producers.**

SumaqAgro is a web platform developed by **Dymbia** for farmers, cooperatives and agronomists, with a focus on Andean potato cultivation and specialty coffee production.

This repository contains the **Vue web application**. It provides role-based workspaces for managing agricultural plots, campaign finances, crop monitoring, cooperative activities and harvest certification.

The application consumes the **SumaqAgro Platform REST API**, implemented separately with **C# and ASP.NET Core on .NET 10**.

## Academic information

| Field | Details |
| --- | --- |
| University | Universidad Peruana de Ciencias Aplicadas (UPC) |
| Course | 1ASI0730 — Aplicaciones Web |
| Section | NRC 8130 |
| Academic term | 2026-20 |
| Instructor | Óscar Iván Villafuerte Bazán |
| Team | Dymbia |

## Main capabilities

| Area | Features |
| --- | --- |
| Authentication | Sign-in, registration, password recovery and password reset |
| Profiles and cooperatives | Profile settings, cooperative registration, member management and agronomist assignments |
| Subscriptions | Plan catalog, checkout, payment results and billing history |
| Farming | Plot management, geographic mapping, crop campaigns, financial ledgers and reports |
| Crop monitoring | Satellite monitoring, weather information, pest reports, inspections, prescriptions and alerts |
| Harvest certification | Harvest and certificate workflows, document access and public traceability |
| User experience | Spanish and English translations, reusable layouts, interactive maps and charts |

Protected workspaces depend on the authenticated user's role and subscription status. The backend enforces authorization, ownership and business rules.

## Technology stack

Versions below reflect the major versions declared in `package.json`.

| Technology | Version | Purpose |
| --- | --- | --- |
| Vue | 3 | Component-based user interface |
| JavaScript | ES modules | Application implementation |
| Vite | 8 | Development server and production builds |
| PrimeVue | 4 | UI components |
| PrimeUIX Themes | 2 | Theme foundation and customization |
| PrimeFlex | 4 | Layout and utility styles |
| PrimeIcons | 8 | Interface icons |
| Pinia | 4 | Application state management |
| Vue Router | 5 | Client-side navigation and route guards |
| Axios | 1 | REST API communication |
| Vue I18n | 11 | Spanish and English localization |
| Leaflet | 1 | Interactive maps |
| Chart.js / vue-chartjs | 4 / 5 | Charts and data visualization |
| Playwright | 1 | Browser verification |
| json-server | 0.17 | Optional local mock resources |

## Architecture

The application is organized by business bounded context, following Domain-Driven Design principles adapted to a Vue frontend.

Each context separates domain models, application state, API integration and presentation.

| Layer | Responsibility |
| --- | --- |
| `domain/` | Domain entities, models, commands and related business concepts |
| `application/` | Pinia stores and application state coordination |
| `infrastructure/` | API clients, endpoints, assemblers and integration utilities |
| `presentation/` | Vue components, views and presentation-specific routing |

### Bounded contexts

| Directory | Responsibility |
| --- | --- |
| `src/iam/` | Authentication, sessions and access control |
| `src/profiles/` | Profiles, cooperatives, members and assignments |
| `src/subscriptions/` | Plans, checkout and billing |
| `src/farming/` | Plots, campaigns, mapping and finances |
| `src/crop/` | Crop monitoring, inspections, prescriptions and alerts |
| `src/harvest-certification/` | Harvest certification and public traceability |
| `src/shared/` | Shared infrastructure, layout, components and theme |

Source directories and public routes may use different names. For example, `farming` serves the `/field-management` workspace, while `crop` serves `/crop-health`.

### Repository structure

| Path | Contents |
| --- | --- |
| `public/` | Static assets |
| `src/` | Application source and business contexts |
| `src/locales/` | Spanish and English translations |
| `src/main.js` | Application initialization and plugin registration |
| `src/app.vue` | Root component |
| `src/router.js` | Root routes and navigation guards |
| `src/pinia.js` | Shared Pinia instance |
| `src/i18n.js` | Localization configuration |
| `src/style.css` | Global styles |
| `server/` | Optional mock API data and resource mappings |
| `tests/` | Infrastructure tests and browser scenarios |
| `docs/class-diagrams/` | Class diagram documentation |
| `vite.config.js` | Vue plugin and development API proxy |
| `Dockerfile` | Production image build |
| `nginx.conf` | Static hosting, SPA fallback and API proxy |
| `firebase.json` | Firebase Hosting configuration |

## Requirements

- **Node.js 24**, matching the Docker build environment.
- **npm**, included with Node.js.
- The SumaqAgro backend for authentication and application data.
- Docker or Firebase tooling only when using those deployment options.

The installed Vite version declares Node.js compatibility with `^20.19.0 || >=22.12.0`.

## Run locally

### 1. Install dependencies

From the repository root:

```bash
npm ci
```

This installs the dependency versions recorded in `package-lock.json`.

### 2. Configure the backend connection

The API client defaults to:

```text
/api/v1
```

During development, Vite forwards `/api` requests to:

```text
http://127.0.0.1:5192
```

If the backend uses this address, no additional environment file is required.

To customize the configuration, create `.env.development.local` in the repository root:

```dotenv
VITE_SUMAQAGRO_PLATFORM_API_URL=/api/v1
SUMAQAGRO_API_PROXY_TARGET=http://127.0.0.1:5192
```

Start the backend separately and confirm that its database and authentication settings are configured.

### 3. Start the application

```bash
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

Restart Vite after changing environment variables.

## Application routes

| Route | Purpose |
| --- | --- |
| `/sign-in` | Sign in |
| `/sign-up` | Register an account |
| `/forgot-password` | Request password recovery |
| `/reset-password` | Reset a password using a recovery token |
| `/subscriptions/plans` | Browse subscription plans |
| `/subscriptions/checkout` | Start checkout |
| `/subscriptions/payment-result` | Handle payment results |
| `/subscriptions` | View billing history |
| `/field-management` | Farming workspace |
| `/crop-health` | Crop monitoring workspace |
| `/profiles` | Profile and cooperative workspace |
| `/harvest-certification` | Harvest certification workspace |
| `/verify` | Public traceability route group |

Available pages and actions depend on the account role, subscription and resource permissions.

## Environment configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_SUMAQAGRO_PLATFORM_API_URL` | `/api/v1` | Base URL used by the API client |
| `SUMAQAGRO_API_PROXY_TARGET` | `http://127.0.0.1:5192` | Backend target for the Vite development proxy |
| `VITE_PAYMENT_CHECKOUT_ENABLED` | Enabled unless set to `false` | Enables provider checkout |
| `VITE_DEMO_PAYMENTS_ENABLED` | Disabled unless set to `true` | Enables demo payments in Development when provider checkout is disabled |

Variables prefixed with `VITE_` are included in the browser bundle. They must not contain database passwords, JWT signing keys or payment-provider access tokens.

The Vite development proxy is not included in the production build. Production requires an API reverse proxy or an absolute backend API URL.

## Payments

The subscription integration supports backend checkout sessions and payment confirmations for the Mercado Pago workflow.

Provider credentials and payment validation belong to the backend.

For local simulated payments, configure:

```dotenv
VITE_PAYMENT_CHECKOUT_ENABLED=false
VITE_DEMO_PAYMENTS_ENABLED=true
```

The backend must also enable:

```text
Subscriptions:DemoPayments:Enabled=true
```

Restart both applications after changing their configuration.

Frontend demo payments are restricted to Development. Keep backend demo payments disabled in deployed environments.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Generate the production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run Node.js tests in `tests/*.test.mjs` |
| `npm run test:browser` | Run Playwright browser scenarios |

### Verification

Run the infrastructure tests and production build:

```bash
npm test
npm run build
```

Browser scenarios use Google Chrome, as configured in `playwright.config.mjs`.

With Chrome installed:

```bash
npm run test:browser
```

Playwright starts the Vite server automatically or reuses an existing server at `http://127.0.0.1:5173`.

The local preview server is intended for inspecting build output. It does not provide the development API proxy configured under `server.proxy`.

## Optional mock API

Mock collections and resource mappings are available in `server/db.json` and `server/routes.json`.

Start json-server with:

```bash
npx json-server --watch server/db.json --routes server/routes.json --port 3000
```

Point the frontend to it through `.env.development.local`:

```dotenv
VITE_SUMAQAGRO_PLATFORM_API_URL=http://localhost:3000/api/v1
```

Restart Vite after applying this change.

The mock API supports resource prototyping. Authentication, payment processing, authorization and other backend workflows require the real API or dedicated mocks.

## Production build and deployment

Generate production assets with:

```bash
npm ci
npm run build
```

The output is written to `dist/`.

### Docker and Nginx

The Dockerfile builds the application with Node.js 24 and serves it through Nginx.

```bash
docker build -t sumaqagro-web:2.0.0 .
docker run --rm -p 8081:80 -e BACKEND_URL=http://host.docker.internal:5192 sumaqagro-web:2.0.0
```

Open:

```text
http://localhost:8081
```

This example targets a backend running on the host through Docker Desktop.

| Container setting | Default | Purpose |
| --- | --- | --- |
| `PORT` | `80` | Nginx listening port |
| `BACKEND_URL` | `http://backend:8080` | Backend origin used by the API proxy |

Use the backend origin without `/api/v1` in `BACKEND_URL`; Nginx preserves the incoming API path.

The container configuration provides:

- Reverse proxying for `/api/`.
- Extended timeouts for satellite import requests.
- SPA fallback to `index.html`.
- Long-lived caching for generated assets.
- Cache revalidation for `index.html`.

The Docker build sets the frontend API URL to `/api/v1`. Browser configuration is compiled at build time; setting a `VITE_` variable only when starting the finished container does not rebuild the application.

### Firebase Hosting

The repository includes a Firebase Hosting configuration that publishes `dist/` and rewrites application routes to `index.html`.

Before building, create `.env.production.local` with the public backend API URL:

```dotenv
VITE_SUMAQAGRO_PLATFORM_API_URL=https://your-backend.example.com/api/v1
```

The existing Firebase configuration does not proxy `/api` requests. Configure the backend CORS policy to allow the deployed frontend origin.

With Firebase CLI installed and access to the configured Firebase project:

```bash
firebase login
npm run build
firebase deploy --only hosting
```

Review `.firebaserc` before deployment to confirm the target project.

## Authentication and security

Navigation guards check authentication and subscription requirements before entering protected workspaces.

API requests use bearer authentication. The backend remains responsible for validating tokens, permissions, resource ownership and business rules.

For deployment:

- Serve the application and API over HTTPS.
- Configure allowed frontend origins when accessing the API across origins.
- Keep provider credentials and signing keys on the backend.
- Exclude local credentials and private environment files from version control.
- Disable demo payments in the deployed backend.

## Contributing

Follow the architecture and conventions described in [CONTRIBUTING.md](CONTRIBUTING.md).

Before submitting changes:

1. Run `npm test` and `npm run build`.
2. Verify the affected user workflows.
3. Run browser scenarios when changing navigation or workspace behavior.
4. Keep Spanish and English translation keys aligned.
5. Document configuration or contract changes.

## Project resources

- [Contribution guidelines](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)
- [Class diagrams](docs/class-diagrams/)
- [Final project report](https://github.com/dymbia-aplicaciones-web/sumaq-agro-report)
- [Landing page repository](https://github.com/dymbia-aplicaciones-web/sumaq-agro-website)

## License

Distributed under the [MIT License](LICENSE.md).
