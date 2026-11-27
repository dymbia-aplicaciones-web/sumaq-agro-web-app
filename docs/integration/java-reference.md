# Java reference endpoint declarations

Read-only reference. These declarations do not imply C# availability. Angular may already use contracts that are absent from this Java checkout; those remain category B (Angular evidence only) or C until defined.

## AgroclimaticAlertsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/AgroclimaticAlertsController.java`

- `@RequestMapping(value = "/api/v1/agroclimatic-alerts", produces = APPLICATION_JSON_VALUE)`
- `@GetMapping`

## ClimateForecastsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/ClimateForecastsController.java`

- `@RequestMapping(value = "/api/v1/climate-forecasts", produces = APPLICATION_JSON_VALUE)`
- `@GetMapping`

## FieldInspectionsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/FieldInspectionsController.java`

- `@RequestMapping(value = "/api/v1/field-inspections", produces = APPLICATION_JSON_VALUE)`
- `@PostMapping(consumes = APPLICATION_JSON_VALUE)`
- `@GetMapping("/{fieldInspectionId}")`
- `@GetMapping`
- `@PatchMapping(value = "/{fieldInspectionId}/completion", consumes = APPLICATION_JSON_VALUE)`

## PestReportsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/PestReportsController.java`

- `@RequestMapping(value = "/api/v1/pest-reports", produces = APPLICATION_JSON_VALUE)`
- `@PostMapping(consumes = APPLICATION_JSON_VALUE)`
- `@GetMapping("/{pestReportId}")`
- `@GetMapping`
- `@DeleteMapping("/{pestReportId}")`

## RegionalBulletinsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/RegionalBulletinsController.java`

- `@RequestMapping(value = "/api/v1/regional-bulletins", produces = APPLICATION_JSON_VALUE)`
- `@PostMapping(consumes = APPLICATION_JSON_VALUE)`
- `@GetMapping`

## SatelliteObservationsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/SatelliteObservationsController.java`

- `@RequestMapping`
- `@GetMapping`

## TechnicalPrescriptionsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/crop/interfaces/rest/TechnicalPrescriptionsController.java`

- `@RequestMapping(value = "/api/v1/technical-prescriptions", produces = APPLICATION_JSON_VALUE)`
- `@PostMapping(consumes = APPLICATION_JSON_VALUE)`
- `@GetMapping("/{technicalPrescriptionId}")`
- `@GetMapping`
- `@PatchMapping("/{technicalPrescriptionId}/application")`

## CropCampaignsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/farming/interfaces/rest/CropCampaignsController.java`

- `@RequestMapping(value = "/api/v1/crop-campaigns", produces = APPLICATION_JSON_VALUE)`
- `@PostMapping`
- `@GetMapping("{cropCampaignId}")`
- `@PutMapping("{cropCampaignId}/crop-type")`
- `@PutMapping("{cropCampaignId}/seed-variety")`
- `@PutMapping("{cropCampaignId}/sowing-date")`
- `@PostMapping("{cropCampaignId}/closures")`

## FieldPlotCropCampaignsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/farming/interfaces/rest/FieldPlotCropCampaignsController.java`

- `@RequestMapping(value = "/api/v1/field-plots/{fieldPlotId}/crop-campaigns", produces = APPLICATION_JSON_VALUE)`
- `@GetMapping`

## FieldPlotsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/farming/interfaces/rest/FieldPlotsController.java`

- `@RequestMapping(value = "/api/v1/field-plots", produces = APPLICATION_JSON_VALUE)`
- `@PostMapping`
- `@GetMapping("{fieldPlotId}")`
- `@GetMapping`
- `@PutMapping("{fieldPlotId}/boundary")`

## TokensController

Source: `src/main/java/com/dymbia/sumaqagro/platform/iam/interfaces/rest/TokensController.java`

- `@RequestMapping(value = "/api/v1/tokens", produces = MediaType.APPLICATION_JSON_VALUE)`
- `@PostMapping`

## UsersController

Source: `src/main/java/com/dymbia/sumaqagro/platform/iam/interfaces/rest/UsersController.java`

- `@RequestMapping(value = "/api/v1/users", produces = MediaType.APPLICATION_JSON_VALUE)`
- `@PostMapping`

## AgronomistAssignmentsController

Source: `src/main/java/com/dymbia/sumaqagro/platform/profiles/interfaces/rest/AgronomistAssignmentsController.java`

- `@RequestMapping(value = "/api/v1/agronomist-assignments", produces = MediaType.APPLICATION_JSON_VALUE)`
- `@PostMapping`
- `@GetMapping("/plot/{plotId}")`
- `@GetMapping`

## CooperativesController

Source: `src/main/java/com/dymbia/sumaqagro/platform/profiles/interfaces/rest/CooperativesController.java`

- `@RequestMapping(value = "/api/v1/cooperatives", produces = MediaType.APPLICATION_JSON_VALUE)`
- `@PostMapping`
- `@PostMapping("/{cooperativeId}/members")`
- `@PostMapping("/{cooperativeId}/invitations")`

## ProfilesController

Source: `src/main/java/com/dymbia/sumaqagro/platform/profiles/interfaces/rest/ProfilesController.java`

- `@RequestMapping(value = "/api/v1/profiles", produces = MediaType.APPLICATION_JSON_VALUE)`
- `@GetMapping("/user/{userId}")`
- `@PutMapping("/user/{userId}")`

