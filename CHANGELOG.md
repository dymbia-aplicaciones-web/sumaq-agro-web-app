# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).




## [2.0.0]

This release consolidates the SumaqAgro Vue application and its integration
with the C# / ASP.NET Core backend.

### Added

- **Authentication and Access**
  - Sign-in, registration, password recovery and password reset views.
  - Authentication and active-subscription navigation guards.
  - Role-based workspaces for farmers, cooperative directors and agronomists.

- **Profiles and Cooperatives**
  - Profile settings and cooperative registration.
  - Cooperative member management and agronomist assignments.

- **Subscriptions and Payments**
  - Subscription plan catalog, checkout and billing history.
  - Backend integration for Mercado Pago checkout sessions and payment confirmations.
  - Payment result view.
  - Optional simulated payments for local development.

- **Farming**
  - Agricultural plot management and interactive mapping.
  - Crop campaign management.
  - Financial ledgers and reporting views.

- **Crop Monitoring**
  - Satellite monitoring and weather information.
  - Pest reports, field inspections and technical prescriptions.
  - Agroclimatic alerts and assigned-plot views.

- **Harvest Certification**
  - Harvest and quality certificate workflows.
  - Certificate document access and public traceability views.

- **Shared Experience**
  - Spanish and English translations.
  - Reusable layouts, navigation and interface components.
  - Application theme based on PrimeVue and PrimeUIX.
  - Interactive maps with Leaflet and charts with Chart.js.

- **Development and Deployment**
  - Infrastructure tests using the Node.js test runner.
  - Playwright browser verification scenarios.
  - Docker build with Node.js 24 and Nginx hosting.
  - Firebase Hosting configuration with SPA routing support.

### Changed

- Organized the source into six business contexts:
  `iam`, `profiles`, `subscriptions`, `farming`, `crop`
  and `harvest-certification`, alongside `shared`.
- Separated domain models, Pinia stores, API infrastructure
  and presentation responsibilities.
- Integrated frontend workflows with the SumaqAgro Platform REST API.
- Configured a development API proxy with a customizable backend target.
- Added extended proxy timeouts for satellite import operations.
- Configured production asset caching and SPA fallback in Nginx.
- Updated the README with the technology stack, architecture,
  environment configuration, verification and deployment instructions.
- Updated repository ignore rules for local configuration,
  dependencies, generated builds and test artifacts.

### Configuration Notes

- The API base URL defaults to `/api/v1`.
- The development proxy targets `http://127.0.0.1:5192` by default.
- Production requires an API reverse proxy or an absolute backend API URL.
- Demo payments require explicit frontend and backend configuration.
- Variables prefixed with `VITE_` are public build-time configuration
  and must not contain secrets.

  


## [1.0.0] - 2026-10-09

First version of the SumaqAgro Vue Web Application, created as a Vue 3 + Vite platform for agricultural management, crop health monitoring and harvest certification.

### Added
- **Application foundation**:
  - Initial Vue 3 + Vite project setup for SumaqAgro.
  - Project structure organized by DDD bounded contexts: `iam`, `field-management`, `crop-health`, `profiles`, `harvest-certification` and `shared`.
  - Base project configuration with `package.json`, environment variables, Vite setup and application entry points.
- **Shared Kernel**:
  - Reusable infrastructure and UI foundations such as base API clients, layout shell, sidebar, toolbar and shared views.
  - Demo session access for farmer, cooperative director and agronomist roles.
  - Internationalization support in Spanish and English.
  - Shared visual system with PrimeVue, PrimeFlex, PrimeIcons and the SumaqAgro color theme.
- **Field Management bounded context**:
  - Plot and crop campaign management.
  - Cadastral and polygon-based field views with map integration using Leaflet.
  - Cost ledger, expense tracking and KPI dashboard.
  - Campaign financial analytics and field registration workflow.
- **Crop Health bounded context**:
  - Satellite observation monitoring with NDVI/NDWI visualization.
  - Agroclimatic alert management, pest reports and technical prescriptions.
  - Field inspections and diagnosis inbox flow.
- **Profiles bounded context**:
  - Farmer profile management, cooperative dashboard and technical advisor views.
  - Cooperative settings and role-based dashboards.
- **Harvest Certification bounded context**:
  - Batch management, quality certificates and traceability flow.
  - Public certificate verification view for QR-based traceability.
- **Mock API and local development**:
  - `json-server` setup with local fake API data and route configuration.
  - Scripts and documentation for local development and build execution.
- **Documentation**:
  - `README.md` with setup, project structure, environment variables and project overview.
  - License file and contribution guidelines for collaborators.

### Changed
- **Architecture**: Organized the app with a domain-driven design structure using context folders and layered modules (`domain`, `application`, `infrastructure`, `presentation`).
- **UI flow**: The application was structured around role-based dashboards and reusable presentation components.
- **Localization**: Added Spanish and English translations for the main application flows and views.

### Removed
- No deprecated production features were removed in the initial version release.

### Fixed
- **Initial implementation**: Stabilized the first release version with the base project architecture, mock API support and responsive application shell.










