# Angular → Vue coverage

Reference is the completed Angular frontend. Destination is Vue/PrimeVue and the C# backend, never Spring/JPA. Existing pages are retained; equivalent does not mean that a persisted end-to-end flow has been verified. Browser tests cover role navigation, empty states and selected form interactions using isolated HTTP fixtures.

| Angular context / page | Vue destination | Review status |
|---|---|---|
| iam/forgot-password-form | `src/iam/presentation/views/auth-form.vue` | Existing/adapted; see verification and backend gaps |
| iam/reset-password-form | `src/iam/presentation/views/auth-form.vue` | Existing/adapted; see verification and backend gaps |
| iam/sign-in-form | `src/iam/presentation/views/auth-form.vue` | Existing/adapted; see verification and backend gaps |
| iam/sign-up-form | `src/iam/presentation/views/auth-form.vue` | Existing/adapted; see verification and backend gaps |
| profiles/cooperative-members | `src/profiles/presentation/views/cooperative-members.vue` | Partial: real directory/dossier/register; email account lookup/link pending C# (B), member edit unsupported (C) |
| profiles/cooperative-registration | `src/profiles/presentation/views/cooperative-registration.vue` | Existing/adapted; see verification and backend gaps |
| profiles/cooperative-settings | `src/profiles/presentation/views/cooperative-settings.vue` | Adapted: C# cooperative fields, invitation POST and assignment PUT; complete invitation history pending (B) |
| profiles/farmer-settings | `src/profiles/presentation/views/farmer-settings.vue` | Adapted: names/phone; IAM email read-only; no fabricated account updates |
| profiles/institutional-dashboard | `src/profiles/presentation/views/cooperative-dashboard.vue` | Existing/adapted; see verification and backend gaps |
| farming/campaign-finances | `src/field-management/presentation/views/campaign-finances.vue` | Existing/adapted; see verification and backend gaps |
| farming/campaign-history | `src/field-management/presentation/views/campaign-history.vue` | Existing/adapted; see verification and backend gaps |
| farming/campaign-start | `src/field-management/presentation/views/campaign-start.vue` | Existing/adapted; see verification and backend gaps |
| farming/cost-reports | `src/field-management/presentation/views/cost-reports.vue` | Existing/adapted; see verification and backend gaps |
| farming/field-expense | `src/field-management/presentation/views/field-expense.vue` | Existing/adapted; see verification and backend gaps |
| farming/my-plot-dashboard | `src/field-management/presentation/views/my-plot-dashboard.vue` | Existing/adapted; see verification and backend gaps |
| farming/plot-boundary | `src/field-management/presentation/views/plot-boundary-delineation.vue` | Existing/adapted; see verification and backend gaps |
| farming/plot-detail | `src/field-management/presentation/views/plot-detail.vue` | Existing/adapted; see verification and backend gaps |
| farming/plot-registration | `src/field-management/presentation/views/plot-registration.vue` | Existing/adapted; see verification and backend gaps |
| farming/registered-plots | `src/field-management/presentation/views/registered-plots.vue` | Adapted: real list/register; deletion explicitly unavailable until C# defines it (C) |
| farming/soil-analysis | `src/field-management/presentation/views/soil-baseline.vue` | Existing/adapted; see verification and backend gaps |
| crop/advisor-plots | `src/crop/presentation/views/advisor-plots/advisor-plots.vue` | Existing/adapted; see verification and backend gaps |
| crop/agricultural-alerts | `src/crop/presentation/views/agricultural-alerts/agricultural-alerts.vue` | Adapted: saved alerts/forecasts and bulletin read/publish; forecast provider import pending (B) |
| crop/crop-health | `src/crop/presentation/views/crop-health/crop-health.vue` | Partial: observation read/import and boundary viewer; authenticated raster prepared, pending C# imagery (B) |
| crop/diagnosis-inbox | `src/crop/presentation/views/diagnosis-inbox/diagnosis-inbox.vue` | Existing/adapted; see verification and backend gaps |
| crop/farmer-case | `src/crop/presentation/views/farmer-case/farmer-case.vue` | Adapted to reference final prescription application workflow; demo follow-up collections no longer loaded |
| crop/field-inspections | `src/crop/presentation/views/field-inspections/field-inspections.vue` | Existing/adapted; see verification and backend gaps |
| crop/pest-report-form | `src/crop/presentation/views/pest-report-form/pest-report-form.vue` | Existing/adapted; see verification and backend gaps |
| crop/prescription-form | `src/crop/presentation/views/prescription-form/prescription-form.vue` | Existing/adapted; see verification and backend gaps |
| crop/prescriptions | `src/crop/presentation/views/prescriptions/prescriptions.vue` | Existing/adapted; see verification and backend gaps |
| certification/harvest-certificates | `src/harvest-certification/presentation/views/harvest-certificates.vue` | Adapted: stepwise processing, issue, lookup, revoke and PDF; real persistence test pending local backend |
| certification/public-traceability | `src/harvest-certification/presentation/views/public-traceability.vue` | Existing/adapted; see verification and backend gaps |
| subscriptions/billing-history | `src/subscriptions/presentation/views/billing-history.vue` | Existing/adapted; see verification and backend gaps |
| subscriptions/checkout | `src/subscriptions/presentation/views/checkout.vue` | Partial: catalog/summary and prepared provider redirect; real provider checkout pending C# (B) |
| subscriptions/payment-result | `src/subscriptions/presentation/views/payment-result.vue` | Prepared: return ID validation and confirmation adapter; backend confirmation pending (B) |
| subscriptions/plans-catalog | `src/subscriptions/presentation/views/plans-catalog.vue` | Existing/adapted; see verification and backend gaps |

## Layer and component inventory

Every reference component/service file is listed here to make omissions visible. Matching is by responsibility, not a requirement to reproduce Angular internals. Shared component differences (Material → PrimeVue, buttons, dialogs, forms and icons) are intentional; `public/`, favicon and SumaqAgro logo are protected.

### shared

- `src/app/shared/domain/model/base-entity.ts`
- `src/app/shared/domain/model/money.ts`
- `src/app/shared/infrastructure/api-date.ts`
- `src/app/shared/infrastructure/base-api-endpoint.ts`
- `src/app/shared/infrastructure/base-api.ts`
- `src/app/shared/infrastructure/base-assembler.ts`
- `src/app/shared/infrastructure/base-response.ts`
- `src/app/shared/infrastructure/error-handling-enabled-base-type.ts`
- `src/app/shared/infrastructure/file-downloader.ts`
- `src/app/shared/infrastructure/navigation-config.ts`
- `src/app/shared/infrastructure/role.guard.ts`
- `src/app/shared/infrastructure/text-pdf.ts`
- `src/app/shared/infrastructure/translated-title.strategy.ts`
- `src/app/shared/presentation/components/language-switcher/language-switcher.ts`
- `src/app/shared/presentation/components/layout/layout.store.ts`
- `src/app/shared/presentation/components/layout/layout.ts`
- `src/app/shared/presentation/components/left-sidebar/left-sidebar.ts`
- `src/app/shared/presentation/components/message-card/message-card.ts`
- `src/app/shared/presentation/components/page-header/page-header.ts`
- `src/app/shared/presentation/components/toolbar/toolbar.ts`
### iam

- `src/app/iam/application/iam.store.ts`
- `src/app/iam/domain/model/commands/request-password-reset.command.ts`
- `src/app/iam/domain/model/commands/reset-password.command.ts`
- `src/app/iam/domain/model/commands/sign-in.command.ts`
- `src/app/iam/domain/model/commands/sign-up.command.ts`
- `src/app/iam/domain/model/entities/user-role.ts`
- `src/app/iam/domain/model/entities/user.entity.ts`
- `src/app/iam/iam.routes.ts`
- `src/app/iam/infrastructure/assemblers/password-recovery.assembler.ts`
- `src/app/iam/infrastructure/assemblers/sign-in.assembler.ts`
- `src/app/iam/infrastructure/assemblers/sign-up.assembler.ts`
- `src/app/iam/infrastructure/assemblers/user-role.assembler.ts`
- `src/app/iam/infrastructure/endpoints/password-recovery.endpoint.ts`
- `src/app/iam/infrastructure/endpoints/sign-in.endpoint.ts`
- `src/app/iam/infrastructure/endpoints/sign-up.endpoint.ts`
- `src/app/iam/infrastructure/iam-api.ts`
- `src/app/iam/infrastructure/iam.guard.ts`
- `src/app/iam/infrastructure/iam.interceptor.ts`
- `src/app/iam/infrastructure/requests/password-recovery.request.ts`
- `src/app/iam/infrastructure/requests/sign-in.request.ts`
- `src/app/iam/infrastructure/requests/sign-up.request.ts`
- `src/app/iam/infrastructure/responses/sign-in.response.ts`
- `src/app/iam/infrastructure/responses/sign-up.response.ts`
- `src/app/iam/presentation/components/auth-layout/auth-layout.ts`
### profiles

- `src/app/profiles/application/profiles.store.ts`
- `src/app/profiles/domain/model/commands/update-cooperative.command.ts`
- `src/app/profiles/domain/model/commands/update-farmer-account.command.ts`
- `src/app/profiles/domain/model/entities/advisor-summary.ts`
- `src/app/profiles/domain/model/entities/agronomist-invitation.entity.ts`
- `src/app/profiles/domain/model/entities/cooperative-member.entity.ts`
- `src/app/profiles/domain/model/entities/cooperative.entity.ts`
- `src/app/profiles/domain/model/entities/farmer-profile.entity.ts`
- `src/app/profiles/domain/model/entities/member-candidate.ts`
- `src/app/profiles/domain/model/entities/plot-advisor-assignment.ts`
- `src/app/profiles/domain/model/entities/plot-responsibility.ts`
- `src/app/profiles/domain/model/entities/technical-advisor.entity.ts`
- `src/app/profiles/infrastructure/assemblers/agronomist-invitation.assembler.ts`
- `src/app/profiles/infrastructure/assemblers/cooperative-member.assembler.ts`
- `src/app/profiles/infrastructure/assemblers/cooperative.assembler.ts`
- `src/app/profiles/infrastructure/assemblers/farmer-profile.assembler.ts`
- `src/app/profiles/infrastructure/assemblers/member-candidate.assembler.ts`
- `src/app/profiles/infrastructure/assemblers/plot-advisor-assignment.assembler.ts`
- `src/app/profiles/infrastructure/endpoints/cooperative-members.endpoint.ts`
- `src/app/profiles/infrastructure/endpoints/cooperatives.endpoint.ts`
- `src/app/profiles/infrastructure/endpoints/farmer-profiles.endpoint.ts`
- `src/app/profiles/infrastructure/endpoints/plot-advisor-assignments.endpoint.ts`
- `src/app/profiles/infrastructure/profiles-api.ts`
- `src/app/profiles/infrastructure/responses/agronomist-invitation.response.ts`
- `src/app/profiles/infrastructure/responses/cooperative-member.response.ts`
- `src/app/profiles/infrastructure/responses/cooperative.response.ts`
- `src/app/profiles/infrastructure/responses/farmer-profile.response.ts`
- `src/app/profiles/infrastructure/responses/member-candidate.response.ts`
- `src/app/profiles/infrastructure/responses/plot-advisor-assignment.response.ts`
- `src/app/profiles/presentation/components/farmer-advisory-panel/farmer-advisory-panel.ts`
- `src/app/profiles/presentation/components/plot-advisor-assignment/plot-advisor-assignment.ts`
- `src/app/profiles/profiles.routes.ts`
### farming

- `src/app/farming/application/farming.store.ts`
- `src/app/farming/domain/model/commands/close-crop-campaign.command.ts`
- `src/app/farming/domain/model/commands/delineate-plot-boundary.command.ts`
- `src/app/farming/domain/model/commands/export-campaign-cost-report.command.ts`
- `src/app/farming/domain/model/commands/record-actual-yield.command.ts`
- `src/app/farming/domain/model/commands/record-daily-labor-expense.command.ts`
- `src/app/farming/domain/model/commands/record-field-freight-expense.command.ts`
- `src/app/farming/domain/model/commands/record-input-expense.command.ts`
- `src/app/farming/domain/model/commands/record-soil-baseline.command.ts`
- `src/app/farming/domain/model/commands/record-sowing-date.command.ts`
- `src/app/farming/domain/model/commands/register-field-plot.command.ts`
- `src/app/farming/domain/model/commands/select-crop-type.command.ts`
- `src/app/farming/domain/model/commands/set-expected-yield.command.ts`
- `src/app/farming/domain/model/commands/specify-seed-variety.command.ts`
- `src/app/farming/domain/model/commands/start-crop-campaign.command.ts`
- `src/app/farming/domain/model/entities/campaign-ledger.entity.ts`
- `src/app/farming/domain/model/entities/campaign-summary.ts`
- `src/app/farming/domain/model/entities/crop-campaign.entity.ts`
- `src/app/farming/domain/model/entities/expense-entry.entity.ts`
- `src/app/farming/domain/model/entities/field-plot.entity.ts`
- `src/app/farming/domain/model/entities/plot-summary.ts`
- `src/app/farming/farming.routes.ts`
- `src/app/farming/infrastructure/assemblers/campaign-ledger-assembler.ts`
- `src/app/farming/infrastructure/assemblers/crop-campaign-assembler.ts`
- `src/app/farming/infrastructure/assemblers/field-plot-assembler.ts`
- `src/app/farming/infrastructure/assemblers/pending-expense-assembler.ts`
- `src/app/farming/infrastructure/cost-report-pdf.ts`
- `src/app/farming/infrastructure/endpoints/campaign-ledgers-api-endpoint.ts`
- `src/app/farming/infrastructure/endpoints/crop-campaigns-api-endpoint.ts`
- `src/app/farming/infrastructure/endpoints/field-plots-api-endpoint.ts`
- `src/app/farming/infrastructure/farming-api.ts`
- `src/app/farming/infrastructure/offline/offline-sync.ts`
- `src/app/farming/infrastructure/offline/pending-operation.ts`
- `src/app/farming/infrastructure/requests/estimate-campaign-yield.request.ts`
- `src/app/farming/infrastructure/requests/record-daily-labor-expense.request.ts`
- `src/app/farming/infrastructure/requests/record-field-freight-expense.request.ts`
- `src/app/farming/infrastructure/requests/record-input-expense.request.ts`
- `src/app/farming/infrastructure/responses/campaign-ledgers-response.ts`
- `src/app/farming/infrastructure/responses/crop-campaigns-response.ts`
- `src/app/farming/infrastructure/responses/field-plots-response.ts`
- `src/app/farming/presentation/components/actual-yield-card/actual-yield-card.ts`
- `src/app/farming/presentation/components/boundary-summary-panel/boundary-summary-panel.ts`
- `src/app/farming/presentation/components/breakeven-panel/breakeven-panel.ts`
- `src/app/farming/presentation/components/breakeven-report-card/breakeven-report-card.ts`
- `src/app/farming/presentation/components/campaign-form/campaign-form.ts`
- `src/app/farming/presentation/components/campaign-kpi-cards/campaign-kpi-cards.ts`
- `src/app/farming/presentation/components/campaign-summary-card/campaign-summary-card.ts`
- `src/app/farming/presentation/components/close-campaign-dialog/close-campaign-dialog.ts`
- `src/app/farming/presentation/components/cost-distribution-card/cost-distribution-card.ts`
- `src/app/farming/presentation/components/cost-per-hectare-card/cost-per-hectare-card.ts`
- `src/app/farming/presentation/components/expense-category-filter/expense-category-filter.ts`
- `src/app/farming/presentation/components/expense-list/expense-list.ts`
- `src/app/farming/presentation/components/field-expense-form/field-expense-form.ts`
- `src/app/farming/presentation/components/ledger-summary-cards/ledger-summary-cards.ts`
- `src/app/farming/presentation/components/ndvi-chart-card/ndvi-chart-card.ts`
- `src/app/farming/presentation/components/offline-sync-banner/offline-sync-banner.ts`
- `src/app/farming/presentation/components/plot-boundary-map/plot-boundary-map.ts`
- `src/app/farming/presentation/components/plot-cadastre-card/plot-cadastre-card.ts`
- `src/app/farming/presentation/components/plot-card/plot-card.ts`
- `src/app/farming/presentation/components/plot-polygon-viewer/plot-polygon-viewer.ts`
- `src/app/farming/presentation/components/plot-quota-summary/plot-quota-summary.ts`
- `src/app/farming/presentation/components/plot-registration-form/plot-registration-form.ts`
- `src/app/farming/presentation/components/plot-saved-dialog/plot-saved-dialog.ts`
- `src/app/farming/presentation/components/plot-slot-card/plot-slot-card.ts`
- `src/app/farming/presentation/components/registration-steps/registration-steps.ts`
- `src/app/farming/presentation/components/soil-baseline-card/soil-baseline-card.ts`
- `src/app/farming/presentation/components/soil-baseline-form/soil-baseline-form.ts`
### crop

- `src/app/crop/application/crop.store.ts`
- `src/app/crop/application/satellite-imagery.store.ts`
- `src/app/crop/crop.routes.ts`
- `src/app/crop/domain/model/commands/issue-agroclimatic-alert.command.ts`
- `src/app/crop/domain/model/commands/issue-technical-prescription.command.ts`
- `src/app/crop/domain/model/commands/record-climate-forecast.command.ts`
- `src/app/crop/domain/model/commands/record-pest-report.command.ts`
- `src/app/crop/domain/model/commands/record-satellite-observation.command.ts`
- `src/app/crop/domain/model/commands/request-satellite-observation-import.command.ts`
- `src/app/crop/domain/model/commands/schedule-field-inspection.command.ts`
- `src/app/crop/domain/model/entities/agroclimatic-alert.entity.ts`
- `src/app/crop/domain/model/entities/climate-forecast.entity.ts`
- `src/app/crop/domain/model/entities/field-inspection.entity.ts`
- `src/app/crop/domain/model/entities/pest-report.entity.ts`
- `src/app/crop/domain/model/entities/regional-bulletin.ts`
- `src/app/crop/domain/model/entities/satellite-imagery.entity.ts`
- `src/app/crop/domain/model/entities/satellite-observation.entity.ts`
- `src/app/crop/domain/model/entities/technical-prescription.entity.ts`
- `src/app/crop/domain/model/validation.ts`
- `src/app/crop/domain/model/valueobjects/satellite-index.ts`
- `src/app/crop/infrastructure/assemblers/agroclimatic-alert.assembler.ts`
- `src/app/crop/infrastructure/assemblers/climate-forecast.assembler.ts`
- `src/app/crop/infrastructure/assemblers/field-inspection.assembler.ts`
- `src/app/crop/infrastructure/assemblers/pest-report.assembler.ts`
- `src/app/crop/infrastructure/assemblers/satellite-imagery.assembler.ts`
- `src/app/crop/infrastructure/assemblers/satellite-observation.assembler.ts`
- `src/app/crop/infrastructure/assemblers/technical-prescription.assembler.ts`
- `src/app/crop/infrastructure/crop-api.ts`
- `src/app/crop/infrastructure/endpoints/agroclimatic-alert.endpoint.ts`
- `src/app/crop/infrastructure/endpoints/climate-forecast.endpoint.ts`
- `src/app/crop/infrastructure/endpoints/field-inspection.endpoint.ts`
- `src/app/crop/infrastructure/endpoints/pest-report.endpoint.ts`
- `src/app/crop/infrastructure/endpoints/satellite-observation.endpoint.ts`
- `src/app/crop/infrastructure/endpoints/technical-prescription.endpoint.ts`
- `src/app/crop/infrastructure/observation-image.ts`
- `src/app/crop/infrastructure/requests/import-climate-forecast.request.ts`
- `src/app/crop/infrastructure/requests/request-satellite-observation-import.request.ts`
- `src/app/crop/infrastructure/responses/agroclimatic-alert.response.ts`
- `src/app/crop/infrastructure/responses/climate-forecast.response.ts`
- `src/app/crop/infrastructure/responses/field-inspection.response.ts`
- `src/app/crop/infrastructure/responses/pest-report.response.ts`
- `src/app/crop/infrastructure/responses/satellite-imagery.response.ts`
- `src/app/crop/infrastructure/responses/satellite-observation.response.ts`
- `src/app/crop/infrastructure/responses/technical-prescription.response.ts`
- `src/app/crop/infrastructure/satellite-index-tile-layer.ts`
- `src/app/crop/presentation/components/plot-selector/plot-selector.ts`
### certification

- `src/app/certification/application/certification.store.ts`
- `src/app/certification/certification.routes.ts`
- `src/app/certification/domain/model/commands/extract-representative-sample.command.ts`
- `src/app/certification/domain/model/commands/grade-potato-calibers.command.ts`
- `src/app/certification/domain/model/commands/issue-quality-certificate.command.ts`
- `src/app/certification/domain/model/commands/perform-coffee-cupping.command.ts`
- `src/app/certification/domain/model/commands/register-harvest-batch.command.ts`
- `src/app/certification/domain/model/commands/revoke-quality-certificate.command.ts`
- `src/app/certification/domain/model/commands/verify-certificate.command.ts`
- `src/app/certification/domain/model/commands/weigh-delivered-batch.command.ts`
- `src/app/certification/domain/model/entities/batch-entry.ts`
- `src/app/certification/domain/model/entities/batch-status.ts`
- `src/app/certification/domain/model/entities/certificate-status.ts`
- `src/app/certification/domain/model/entities/crop-type.ts`
- `src/app/certification/domain/model/entities/harvest-batch.entity.ts`
- `src/app/certification/domain/model/entities/public-traceability-record.entity.ts`
- `src/app/certification/domain/model/entities/quality-category.ts`
- `src/app/certification/domain/model/entities/quality-certificate.entity.ts`
- `src/app/certification/infrastructure/assemblers/harvest-batch.assembler.ts`
- `src/app/certification/infrastructure/assemblers/public-traceability.assembler.ts`
- `src/app/certification/infrastructure/assemblers/quality-certificate.assembler.ts`
- `src/app/certification/infrastructure/certification-api.ts`
- `src/app/certification/infrastructure/endpoints/harvest-batches.endpoint.ts`
- `src/app/certification/infrastructure/endpoints/public-traceability.endpoint.ts`
- `src/app/certification/infrastructure/endpoints/quality-certificates.endpoint.ts`
- `src/app/certification/infrastructure/requests/cup-coffee.request.ts`
- `src/app/certification/infrastructure/requests/extract-representative-sample.request.ts`
- `src/app/certification/infrastructure/requests/grade-potato-calibers.request.ts`
- `src/app/certification/infrastructure/requests/issue-quality-certificate.request.ts`
- `src/app/certification/infrastructure/requests/register-harvest-batch.request.ts`
- `src/app/certification/infrastructure/requests/weigh-harvest-batch.request.ts`
- `src/app/certification/infrastructure/responses/harvest-batch.response.ts`
- `src/app/certification/infrastructure/responses/public-traceability.response.ts`
- `src/app/certification/infrastructure/responses/quality-certificate.response.ts`
### subscriptions

- `src/app/subscriptions/application/subscriptions.store.ts`
- `src/app/subscriptions/domain/model/commands/cancel-subscription.command.ts`
- `src/app/subscriptions/domain/model/commands/confirm-payment.command.ts`
- `src/app/subscriptions/domain/model/commands/select-subscription-plan.command.ts`
- `src/app/subscriptions/domain/model/commands/start-payment-checkout.command.ts`
- `src/app/subscriptions/domain/model/entities/billing-cycle.ts`
- `src/app/subscriptions/domain/model/entities/payment-checkout.ts`
- `src/app/subscriptions/domain/model/entities/payment-status.ts`
- `src/app/subscriptions/domain/model/entities/payment.entity.ts`
- `src/app/subscriptions/domain/model/entities/plan-code.ts`
- `src/app/subscriptions/domain/model/entities/plan.entity.ts`
- `src/app/subscriptions/domain/model/entities/subscription-segment.ts`
- `src/app/subscriptions/domain/model/entities/subscription-status.ts`
- `src/app/subscriptions/domain/model/entities/subscription.entity.ts`
- `src/app/subscriptions/infrastructure/active-subscription.guard.ts`
- `src/app/subscriptions/infrastructure/assemblers/payment-checkout.assembler.ts`
- `src/app/subscriptions/infrastructure/assemblers/payment.assembler.ts`
- `src/app/subscriptions/infrastructure/assemblers/plan.assembler.ts`
- `src/app/subscriptions/infrastructure/assemblers/subscription.assembler.ts`
- `src/app/subscriptions/infrastructure/endpoints/payments.endpoint.ts`
- `src/app/subscriptions/infrastructure/endpoints/plans.endpoint.ts`
- `src/app/subscriptions/infrastructure/endpoints/subscriptions.endpoint.ts`
- `src/app/subscriptions/infrastructure/requests/confirm-payment.request.ts`
- `src/app/subscriptions/infrastructure/requests/start-payment-checkout.request.ts`
- `src/app/subscriptions/infrastructure/responses/payment-checkout.response.ts`
- `src/app/subscriptions/infrastructure/responses/payment.response.ts`
- `src/app/subscriptions/infrastructure/responses/plan.response.ts`
- `src/app/subscriptions/infrastructure/responses/subscription.response.ts`
- `src/app/subscriptions/infrastructure/subscriptions-api.ts`
- `src/app/subscriptions/presentation/components/plan-card/plan-card.ts`
- `src/app/subscriptions/presentation/components/subscriptions-shell/subscriptions-shell.ts`
- `src/app/subscriptions/subscriptions.routes.ts`
