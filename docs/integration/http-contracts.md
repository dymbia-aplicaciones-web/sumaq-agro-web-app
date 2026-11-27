# C# HTTP contract index

Reviewed against the local backend sources. A means confirmed in source, not verified against a running server. The frontend base URL is `/api/v1`; Axios sends JSON and the IAM interceptor attaches the session Bearer token to protected operations. Password recovery, registration, sign-in and public traceability are public. Server-side authorization remains authoritative.

Dates: `DateOnly` → YYYY-MM-DD; `DateTimeOffset` → ISO 8601 with offset. IDs (`long`) must remain safe JavaScript integers. Monetary values (`decimal`) travel as JSON numbers; display currency separately. Validation attributes below define required fields, ranges and enums. There is no general pagination contract in these controllers.

C# files are relative to the backend repository. Named resource records are expanded below. Controller signatures distinguish path parameters, `[FromQuery]`, body resource and cancellation tokens (the latter are not HTTP input).

## HarvestBatchesController

Source: `SumaqAgro.Platform/Certification/Interfaces/Rest/HarvestBatchesController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/harvest-batches` | `public async Task<IActionResult> List([FromQuery, BindRequired] long cooperativeId, [FromQuery] long? memberId, [FromServices] IIamAccounts accounts, [FromServices] IProfilesQueryService profiles, CancellationToken ct)` |
| A | `POST /api/v1/harvest-batches` | `public async Task<IActionResult> Register(RegisterBatch resource, CancellationToken ct)` |
| A | `GET /api/v1/harvest-batches/{harvestBatchId:long}` | `public async Task<IActionResult> Get(long harvestBatchId, CancellationToken ct)` |
| A | `POST /api/v1/harvest-batches/{harvestBatchId:long}/weight` | `public async Task<IActionResult> Weigh(long harvestBatchId, WeighBatch resource, CancellationToken ct)` |
| A | `POST /api/v1/harvest-batches/{harvestBatchId:long}/sample` | `public async Task<IActionResult> Sample(long harvestBatchId, ExtractSample resource, CancellationToken ct)` |
| A | `POST /api/v1/harvest-batches/{harvestBatchId:long}/potato-calibers` | `public async Task<IActionResult> Grade(long harvestBatchId, GradePotato resource, CancellationToken ct)` |
| A | `POST /api/v1/harvest-batches/{harvestBatchId:long}/coffee-cupping` | `public async Task<IActionResult> Cup(long harvestBatchId, CupCoffee resource, CancellationToken ct)` |

## PublicTraceabilityController

Source: `SumaqAgro.Platform/Certification/Interfaces/Rest/PublicTraceabilityController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/public/traceability` | `public async Task<IActionResult> Verify([FromQuery, Required] string number, [FromQuery, Required, RegularExpression(CertificateHash.Pattern)] string hash, CancellationToken ct)` |

## QualityCertificatesController

Source: `SumaqAgro.Platform/Certification/Interfaces/Rest/QualityCertificatesController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/quality-certificates` | `public async Task<IActionResult> Issue(IssueCertificate resource, CancellationToken ct)` |
| A | `GET /api/v1/quality-certificates` | `public async Task<IActionResult> Get([FromQuery, Required] string certificateNumber, CancellationToken ct)` |
| A | `GET /api/v1/quality-certificates/batch/{batchId:long}` | `public async Task<IActionResult> GetByBatch(long batchId, CancellationToken ct)` |
| A | `GET /api/v1/quality-certificates/{qualityCertificateId:long}/document` | `public async Task<IActionResult> Download(long qualityCertificateId, [FromServices] CertificatePdf pdf, [FromServices] IConfiguration configuration, CancellationToken ct)` |
| A | `POST /api/v1/quality-certificates/{qualityCertificateId:long}/revocation` | `public async Task<IActionResult> Revoke(long qualityCertificateId, CancellationToken ct)` |

## AgroclimaticAlertsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/AgroclimaticAlertsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/agroclimatic-alerts` | `public async Task<AgroclimaticAlertResource[]> List([FromQuery, BindRequired, Required] string region, CancellationToken ct)` |

## ClimateForecastsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/ClimateForecastsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/climate-forecasts` | `public async Task<ClimateForecastResource[]> List([FromQuery, BindRequired, Required] string region, CancellationToken ct)` |

## FieldInspectionsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/FieldInspectionsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/field-inspections` | `public async Task<IActionResult> Schedule(ScheduleFieldInspectionResource resource, CancellationToken ct)` |
| A | `GET /api/v1/field-inspections/{fieldInspectionId:long}` | `public async Task<IActionResult> Get(long fieldInspectionId, CancellationToken ct)` |
| A | `GET /api/v1/field-inspections` | `public async Task<FieldInspectionResource[]> List([FromQuery, BindRequired, Range(1, long.MaxValue)] long plotId, CancellationToken ct)` |
| A | `PATCH /api/v1/field-inspections/{fieldInspectionId:long}/completion` | `public async Task<IActionResult> Complete(long fieldInspectionId, CompleteFieldInspectionResource resource, CancellationToken ct)` |

## PestReportsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/PestReportsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/pest-reports` | `public async Task<IActionResult> Record(RecordPestReportResource resource, CancellationToken ct)` |
| A | `GET /api/v1/pest-reports/{pestReportId:long}` | `public async Task<IActionResult> Get(long pestReportId, CancellationToken ct)` |
| A | `GET /api/v1/pest-reports` | `public async Task<PestReportResource[]> List([FromQuery, BindRequired, Range(1, long.MaxValue)] long plotId, CancellationToken ct)` |
| A | `DELETE /api/v1/pest-reports/{pestReportId:long}` | `public async Task<IActionResult> Delete(long pestReportId, CancellationToken ct)` |

## RegionalBulletinsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/RegionalBulletinsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/regional-bulletins` | `public async Task<IActionResult> Publish(PublishRegionalBulletinResource resource, CancellationToken ct)` |
| A | `GET /api/v1/regional-bulletins` | `public async Task<RegionalBulletinResource[]> List([FromQuery, BindRequired, Required] string region, CancellationToken ct)` |

## SatelliteObservationsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/SatelliteObservationsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/satellite-observations/import` | `public async Task<IActionResult> Import(ImportSatelliteObservationResource resource, CancellationToken ct)` |
| A | `GET /api/v1/satellite-observations` | `public async Task<SatelliteObservationResource[]> List([FromQuery, BindRequired, Range(1, long.MaxValue)] long plotId, CancellationToken ct)` |

## TechnicalPrescriptionsController

Source: `SumaqAgro.Platform/Crop/Interfaces/Rest/TechnicalPrescriptionsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/technical-prescriptions` | `public async Task<IActionResult> Issue(IssueTechnicalPrescriptionResource resource, CancellationToken ct)` |
| A | `GET /api/v1/technical-prescriptions/{technicalPrescriptionId:long}` | `public async Task<IActionResult> Get(long technicalPrescriptionId, CancellationToken ct)` |
| A | `GET /api/v1/technical-prescriptions` | `public async Task<TechnicalPrescriptionResource[]> List([FromQuery, BindRequired, Range(1, long.MaxValue)] long plotId, CancellationToken ct)` |
| A | `PATCH /api/v1/technical-prescriptions/{technicalPrescriptionId:long}/application` | `public async Task<IActionResult> Apply(long technicalPrescriptionId, CancellationToken ct)` |

## CampaignLedgersController

Source: `SumaqAgro.Platform/Farming/Interfaces/Rest/CampaignLedgersController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/campaign-ledgers` | `public async Task<IActionResult> List([FromQuery, Range(1, long.MaxValue)] long campaignId, CancellationToken ct)` |
| A | `GET /api/v1/campaign-ledgers/{id:long}` | `public async Task<IActionResult> Get(long id, CancellationToken ct)` |
| A | `POST /api/v1/campaign-ledgers` | `public async Task<IActionResult> Create(LedgerResource resource, CancellationToken ct)` |
| A | `PUT /api/v1/campaign-ledgers/{id:long}` | `public async Task<IActionResult> Update(long id, LedgerResource resource, CancellationToken ct)` |

## CropCampaignsController

Source: `SumaqAgro.Platform/Farming/Interfaces/Rest/CropCampaignsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/crop-campaigns` | `public async Task<IActionResult> Start(StartCropCampaignResource resource, CancellationToken ct)` |
| A | `GET /api/v1/crop-campaigns/{cropCampaignId:long}` | `public async Task<IActionResult> Get(long cropCampaignId, CancellationToken ct)` |
| A | `PATCH /api/v1/crop-campaigns/{cropCampaignId:long}` | `public async Task<IActionResult> Update(long cropCampaignId, UpdateCropCampaignResource resource, CancellationToken ct)` |
| A | `PUT /api/v1/crop-campaigns/{cropCampaignId:long}/crop-type` | `public async Task<IActionResult> SelectCrop(long cropCampaignId, SelectCropTypeResource resource, CancellationToken ct)` |
| A | `PUT /api/v1/crop-campaigns/{cropCampaignId:long}/seed-variety` | `public async Task<IActionResult> SpecifySeed(long cropCampaignId, SpecifySeedVarietyResource resource, CancellationToken ct)` |
| A | `PUT /api/v1/crop-campaigns/{cropCampaignId:long}/sowing-date` | `public async Task<IActionResult> RecordSowing(long cropCampaignId, RecordSowingDateResource resource, CancellationToken ct)` |
| A | `POST /api/v1/crop-campaigns/{cropCampaignId:long}/closures` | `public async Task<IActionResult> Close(long cropCampaignId, CancellationToken ct)` |

## FieldPlotsController

Source: `SumaqAgro.Platform/Farming/Interfaces/Rest/FieldPlotsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/field-plots` | `public async Task<IActionResult> Register(RegisterFieldPlotResource resource, CancellationToken ct)` |
| A | `GET /api/v1/field-plots/{fieldPlotId:long}` | `public async Task<IActionResult> Get(long fieldPlotId, CancellationToken ct)` |
| A | `GET /api/v1/field-plots` | `public async Task<FieldPlotResource[]> List([FromQuery, BindRequired] long ownerUserId, CancellationToken ct)` |
| A | `PUT /api/v1/field-plots/{fieldPlotId:long}/polygon` | `public Task<IActionResult> SetPolygon(long fieldPlotId, DelineatePlotPolygonResource resource, CancellationToken ct)` |
| A | `PUT /api/v1/field-plots/{fieldPlotId:long}/soil-baseline` | `public async Task<IActionResult> RecordSoilBaseline(long fieldPlotId, SoilBaselineResource resource, CancellationToken ct)` |
| A | `PUT /api/v1/field-plots/{fieldPlotId:long}/boundary` | `public async Task<IActionResult> Delineate(long fieldPlotId, DelineatePlotBoundaryResource resource, CancellationToken ct)` |
| A | `GET /api/v1/field-plots/{fieldPlotId:long}/crop-campaigns` | `public async Task<CropCampaignResource[]> ListCampaigns(long fieldPlotId, CancellationToken ct)` |

## PasswordRecoveryController

Source: `SumaqAgro.Platform/Iam/Interfaces/Rest/PasswordRecoveryController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/authentication/password-recovery/request` | `public async Task<IActionResult> RequestReset(RequestPasswordResetResource resource, CancellationToken ct)` |
| A | `POST /api/v1/authentication/password-recovery/reset` | `public async Task<IActionResult> Reset(ResetPasswordResource resource, CancellationToken ct)` |

## TokensController

Source: `SumaqAgro.Platform/Iam/Interfaces/Rest/TokensController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/tokens` | `public async Task<IActionResult> GenerateToken( SignInResource resource, [FromServices] IServiceProvider services, CancellationToken cancellationToken)` |

## UsersController

Source: `SumaqAgro.Platform/Iam/Interfaces/Rest/UsersController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `POST /api/v1/users` | `public async Task<IActionResult> CreateUser( SignUpResource resource, [FromServices] IServiceProvider services, CancellationToken cancellationToken)` |

## AgronomistAssignmentsController

Source: `SumaqAgro.Platform/Profiles/Interfaces/Rest/AgronomistAssignmentsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/agronomist-assignments/{assignmentId:long}` | `public async Task<IActionResult> GetById(long assignmentId, CancellationToken ct)` |
| A | `PUT /api/v1/agronomist-assignments/{assignmentId:long}` | `public async Task<IActionResult> Reassign(long assignmentId, ReassignAgronomistResource resource, CancellationToken ct)` |
| A | `POST /api/v1/agronomist-assignments` | `public async Task<IActionResult> Assign(AssignAgronomistResource resource, CancellationToken cancellationToken)` |
| A | `GET /api/v1/agronomist-assignments/me` | `public async Task<IActionResult> GetMine(CancellationToken ct)` |
| A | `GET /api/v1/agronomist-assignments/plot/{plotId:long}` | `public async Task<IActionResult> GetByPlot(long plotId, CancellationToken cancellationToken)` |
| A | `GET /api/v1/agronomist-assignments` | `public async Task<IActionResult> GetByCooperative([FromQuery, BindRequired] long cooperativeId, CancellationToken cancellationToken)` |

## CooperativesController

Source: `SumaqAgro.Platform/Profiles/Interfaces/Rest/CooperativesController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/cooperatives` | `public async Task<CooperativeResource[]> List(CancellationToken ct)` |
| A | `GET /api/v1/cooperatives/{cooperativeId:long}` | `public async Task<IActionResult> Get(long cooperativeId, CancellationToken ct)` |
| A | `GET /api/v1/cooperatives/{cooperativeId:long}/members` | `public async Task<IActionResult> ListMembers(long cooperativeId, CancellationToken ct)` |
| A | `GET /api/v1/cooperative-members` | `public async Task<IActionResult> SearchMembers([FromQuery] long? cooperativeId, [FromQuery] long? userId, CancellationToken ct)` |
| A | `PUT /api/v1/cooperatives/{cooperativeId:long}` | `public async Task<IActionResult> Update(long cooperativeId, RegisterCooperativeResource resource, CancellationToken ct)` |
| A | `POST /api/v1/cooperatives` | `public async Task<IActionResult> Register(RegisterCooperativeResource resource, CancellationToken cancellationToken)` |
| A | `POST /api/v1/cooperatives/{cooperativeId:long}/members` | `public async Task<IActionResult> AddMember(long cooperativeId, AddCooperativeMemberResource resource, CancellationToken cancellationToken)` |
| A | `POST /api/v1/cooperatives/{cooperativeId:long}/invitations` | `public async Task<IActionResult> Invite(long cooperativeId, InviteAgronomistResource resource, CancellationToken cancellationToken)` |

## ProfilesController

Source: `SumaqAgro.Platform/Profiles/Interfaces/Rest/ProfilesController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/profiles` | `public async Task<ProfileResource[]> List([FromQuery] long? userId, CancellationToken ct)` |
| A | `GET /api/v1/profiles/{profileId:long}` | `public async Task<IActionResult> GetById(long profileId, CancellationToken ct)` |
| A | `PUT /api/v1/profiles/{profileId:long}` | `public async Task<IActionResult> UpdateById(long profileId, UpdateProfileResource resource, CancellationToken ct)` |
| A | `GET /api/v1/profiles/user/{userId:long}` | `public async Task<IActionResult> Get(long userId, CancellationToken cancellationToken)` |
| A | `PUT /api/v1/profiles/user/{userId:long}` | `public async Task<IActionResult> Update(long userId, UpdateProfileResource resource, CancellationToken cancellationToken)` |

## PlansController

Source: `SumaqAgro.Platform/Subscriptions/Interfaces/Rest/PlansController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/plans` | `public async Task<PlanResource[]> List(CancellationToken ct)` |

## SubscriptionsController

Source: `SumaqAgro.Platform/Subscriptions/Interfaces/Rest/SubscriptionsController.cs`

| Status | Method and route | Controller action signature |
|---|---|---|
| A | `GET /api/v1/subscriptions/me` | `public async Task<IActionResult> Get(CancellationToken ct)` |
| A | `GET /api/v1/subscriptions/me/payments` | `public async Task<IActionResult> GetPayments(CancellationToken ct)` |
| A | `POST /api/v1/subscriptions/me/cancel` | `public async Task<IActionResult> Cancel(CancellationToken ct)` |
| A | `POST /api/v1/subscriptions/me/checkout` | `public async Task<IActionResult> Pay(CheckoutResource resource, CancellationToken ct)` |

## Request and response resource definitions

These are the source declarations, including validation attributes. Empty 204 responses are not JSON objects. Preserve 400/401/403/404/409/422/429/500 as failures; do not turn them into successful data. Controller-specific response status annotations and domain errors are defined in the linked sources.

### Certification/Interfaces/Rest/Resources/CupCoffee.cs

```csharp
public sealed record CupCoffee([param: Required, Range(0, 100)] decimal? Aroma,
    [param: Required, Range(0, 100)] decimal? Flavor, [param: Required, Range(0, 100)] decimal? Acidity,
    [param: Required, Range(0, 100)] decimal? Body, [param: Required, Range(0, 100)] decimal? TotalScore,
    bool FermentDefect);
```

### Certification/Interfaces/Rest/Resources/ExtractSample.cs

```csharp
public sealed record ExtractSample([param: Required, StringLength(40)] string SampleIdentifier,
    [param: Required] decimal? SampleWeightKg);
```

### Certification/Interfaces/Rest/Resources/GradePotato.cs

```csharp
public sealed record GradePotato([param: Required, Range(0, 100)] decimal? FirstPercentage,
    [param: Required, Range(0, 100)] decimal? SecondPercentage,
    [param: Required, Range(0, 100)] decimal? ThirdPercentage,
    [param: Required, Range(0, 100)] decimal? PestDamagePercentage);
```

### Certification/Interfaces/Rest/Resources/HarvestBatchResource.cs

```csharp
public sealed record HarvestBatchResource(long Id, string BatchCode, long CooperativeId, long MemberId, long PlotId, string CropType, DateOnly HarvestedOn, DateTimeOffset RegisteredAt, string Status, decimal? NetWeightKg, string? SampleIdentifier, decimal? SampleWeightKg, decimal? FirstCaliberPercentage, decimal? SecondCaliberPercentage, decimal? ThirdCaliberPercentage, decimal? PestDamagePercentage, decimal? CoffeeCuppingScore, bool CoffeeFermentDefect, decimal? QualityScore, string? QualityCategory);
```

### Certification/Interfaces/Rest/Resources/IssueCertificate.cs

```csharp
public sealed record IssueCertificate([param: Required, StringLength(40)] string CertificateNumber,
    [param: Range(1, long.MaxValue)] long HarvestBatchId, [param: Range(1, long.MaxValue)] long IssuedByUserId);
```

### Certification/Interfaces/Rest/Resources/QualityCertificateResource.cs

```csharp
public sealed record QualityCertificateResource(long Id, string CertificateNumber, long HarvestBatchId, string QualityCategory, string CertificateHash, long IssuedByUserId, DateTimeOffset IssuedAt, string Status);
```

### Certification/Interfaces/Rest/Resources/RegisterBatch.cs

```csharp
public sealed record RegisterBatch([param: Required, StringLength(40)] string BatchCode,
    [param: Range(1, long.MaxValue)] long CooperativeId, [param: Range(1, long.MaxValue)] long MemberId,
    [param: Range(1, long.MaxValue)] long PlotId,
    [param: Required, RegularExpression(@"(?i)^\s*(ANDEAN_POTATO|SPECIALTY_COFFEE)\s*$")] string CropType,
    [param: Required] DateOnly? HarvestedOn);
```

### Certification/Interfaces/Rest/Resources/TraceabilityResource.cs

```csharp
public sealed record TraceabilityResource(string CertificateNumber, string Status, bool Authentic,
        string BatchCode, string CropType, string QualityCategory, decimal? QualityScore,
    string? PlotName, string? Region, string? SeedVariety);
```

### Certification/Interfaces/Rest/Resources/WeighBatch.cs

```csharp
public sealed record WeighBatch([param: Required, Range(typeof(decimal), "0", "999999999.999")] decimal? GrossWeightKg,
    [param: Required, Range(typeof(decimal), "0", "999999999.999")] decimal? TareKg);
```

### Crop/Interfaces/Rest/Resources/AgroclimaticAlertResource.cs

```csharp
public sealed record AgroclimaticAlertResource(long Id, string Title, string Description, string Severity, string Region, DateTimeOffset IssuedAt, string Source);
```

### Crop/Interfaces/Rest/Resources/ClimateForecastResource.cs

```csharp
public sealed record ClimateForecastResource(long Id, string Region, double TemperatureCelsius, double RainChance, DateTimeOffset ForecastDate, string Source);
```

### Crop/Interfaces/Rest/Resources/CropResources.cs

```csharp
public sealed record RecordPestReportResource(
    [param: Range(1, long.MaxValue)] long PlotId,
    [param: Range(1, long.MaxValue)] long ReporterId,
    [param: Required, RegularExpression(@"(?s)^\s*\S.{8,}\S\s*$")] string Description,
    [param: Required, RegularExpression("^(LOW|MEDIUM|HIGH|SEVERE)$")] string Severity);

public sealed record ScheduleFieldInspectionResource(
    [param: Range(1, long.MaxValue)] long PestReportId,
    [param: Range(1, long.MaxValue)] long AgronomistId,
    [param: Required] DateTimeOffset? ScheduledAt);

public sealed record CompleteFieldInspectionResource(
    [param: Required, RegularExpression(@"(?s)^\s*\S.{8,}\S\s*$")] string Findings);

public sealed record IssueTechnicalPrescriptionResource(
    [param: Range(1, long.MaxValue)] long PestReportId,
    [param: Range(1, long.MaxValue)] long AgronomistId,
    [param: Required] string Product,
    [param: Required] string Dosage,
    [param: Required] string Instructions,
    [param: Required] DateOnly? ApplicationDate);

public sealed record PublishRegionalBulletinResource(
    [param: Range(1, long.MaxValue)] long AgronomistId,
    [param: Required, StringLength(255)] string Region,
    [param: Required] string Title,
    [param: Required] string Content);
```

### Crop/Interfaces/Rest/Resources/DeletionResponse.cs

```csharp
public sealed record DeletionResponse(string Message);
```

### Crop/Interfaces/Rest/Resources/FieldInspectionResource.cs

```csharp
public sealed record FieldInspectionResource(long Id, long PestReportId, long PlotId, long AgronomistId, DateTimeOffset ScheduledAt, string Status, string? Findings, DateTimeOffset? CompletedAt);
```

### Crop/Interfaces/Rest/Resources/ImportSatelliteObservationResource.cs

```csharp
public sealed record ImportSatelliteObservationResource(
    [param: Range(1, long.MaxValue)] long PlotId,
    [param: Required] DateTimeOffset? Start,
    [param: Required] DateTimeOffset? End);
```

### Crop/Interfaces/Rest/Resources/PestReportResource.cs

```csharp
public sealed record PestReportResource(long Id, long PlotId, long ReporterId, string Description, string Severity, string Status);
```

### Crop/Interfaces/Rest/Resources/RegionalBulletinResource.cs

```csharp
public sealed record RegionalBulletinResource(long Id, long AgronomistId, string Region, string Title, string Content, DateTimeOffset PublishedAt);
```

### Crop/Interfaces/Rest/Resources/SatelliteObservationResource.cs

```csharp
public sealed record SatelliteObservationResource(long Id, long PlotId, DateTimeOffset CapturedAt, string Source, double? NdviMean, double? NdwiMean, double CloudCoveragePercent, double? SurfaceTempKelvin);
```

### Crop/Interfaces/Rest/Resources/TechnicalPrescriptionResource.cs

```csharp
public sealed record TechnicalPrescriptionResource(long Id, long PestReportId, long PlotId, long AgronomistId, string Product, string Dosage, string Instructions, DateOnly ApplicationDate, string Status, DateTimeOffset? AppliedAt);
```

### Farming/Interfaces/Rest/CampaignLedgersController.cs

```csharp
public sealed record LedgerResource(long Id, [param: Range(1, long.MaxValue)] long CampaignId,
    [param: Range(0, double.MaxValue)] decimal ExpectedYield, [param: Range(0, double.MaxValue)] decimal? ActualYield,
    [param: Required, RegularExpression("^(SACK|QUINTAL)$")] string YieldUnit,
    bool Frozen, [param: Required] LedgerExpenseResource[] Entries);

public sealed record LedgerExpenseResource(long Id, [param: Required, RegularExpression("^(INPUTS|LABOR|FREIGHT)$")] string Category,
    [param: Required, StringLength(250)] string Description, [param: Range(0.000001, double.MaxValue)] decimal Quantity,
    [param: Range(0, double.MaxValue)] decimal UnitPrice, DateOnly ExpenseDate, string? Notes, string? ClientSyncId);
```

### Farming/Interfaces/Rest/Resources/ClosureResponse.cs

```csharp
public sealed record ClosureResponse(string Message);
```

### Farming/Interfaces/Rest/Resources/CropCampaignResource.cs

```csharp
public sealed record CropCampaignResource(long Id, long FieldPlotId, string Season, string CropType,
    string SeedVariety, bool CustomSeedVariety, DateOnly? SowingDate, string Status);
```

### Farming/Interfaces/Rest/Resources/FarmingResources.cs

```csharp
public sealed record RegisterFieldPlotResource(
    [param: Range(1, long.MaxValue)] long OwnerUserId,
    [param: Required, StringLength(100)] string Name,
    [param: Required, StringLength(150)] string Region,
    [param: Required, Range(typeof(decimal), "0", "99999999.99")] decimal? AreaHectares);

public sealed record CoordinateResource(
    [param: Required, Range(-90d, 90d)] double? Latitude,
    [param: Required, Range(-180d, 180d)] double? Longitude);

public sealed record DelineatePlotBoundaryResource([param: Required] CoordinateResource?[] Vertices);

public sealed record StartCropCampaignResource(
    [param: Range(1, long.MaxValue)] long FieldPlotId,
    [param: Required, RegularExpression(CropSeason.Pattern)] string Season,
    [param: Required, RegularExpression(@"(?i)^\s*(ANDEAN_POTATO|SPECIALTY_COFFEE)\s*$")] string CropType,
    [param: Required, StringLength(60)] string SeedVariety,
    bool CustomSeedVariety, DateOnly? SowingDate);

public sealed record SelectCropTypeResource(
    [param: Required, RegularExpression(@"(?i)^\s*(ANDEAN_POTATO|SPECIALTY_COFFEE)\s*$")] string CropType);

public sealed record SpecifySeedVarietyResource([param: Required, StringLength(60)] string SeedVariety, bool CustomSeedVariety);
public sealed record RecordSowingDateResource([param: Required] DateOnly? SowingDate);

public sealed record FieldPlotResource(long Id, long OwnerUserId, string Name, string Region, string Status,
    decimal AreaHectares, string? AgroMonitoringPolygonId, GeoCoordinate[] Boundary, SoilBaseline? SoilBaseline);

public sealed record DelineatePlotPolygonResource([param: Required] CoordinateResource?[] Coordinates);

public sealed record SoilBaselineResource(
    [param: Required, Range(typeof(decimal), "0", "14")] decimal? Ph,
    [param: Required, RegularExpression("(?i)^(SANDY|LOAMY|CLAY|SILTY|SANDY_LOAM|CLAY_LOAM)$")] string Texture,
    [param: Required, Range(typeof(decimal), "0", "100")] decimal? OrganicMatterPercentage,
    [param: Required] DateOnly? RecordedAt);

public sealed record UpdateCropCampaignResource(
    [param: RegularExpression(@"(?i)^\s*(ANDEAN_POTATO|SPECIALTY_COFFEE)\s*$")] string? CropType,
    [param: StringLength(60, MinimumLength = 1)] string? SeedVariety,
    bool? CustomSeedVariety,
    DateOnly? SowingDate);
```

### Iam/Interfaces/Rest/Resources/PasswordRecoveryResources.cs

```csharp
public sealed record RequestPasswordResetResource([param: Required, EmailAddress, StringLength(254)] string Email);

public sealed record ResetPasswordResource(
    [param: Required, RegularExpression("^[A-Za-z0-9_-]{43}$")] string Token,
    [param: Required, StringLength(72, MinimumLength = 8)] string NewPassword);
```

### Iam/Interfaces/Rest/Resources/SignInResource.cs

```csharp
public sealed record SignInResource(
    [param: Required, EmailAddress, StringLength(254)] string Email,
    [param: Required] string Password);

public sealed record AuthenticatedUserResource(long Id, string Email, string[] Roles, string Token);
```

### Iam/Interfaces/Rest/Resources/SignUpResource.cs

```csharp
public sealed record SignUpResource(
    [param: Required, EmailAddress, StringLength(254)] string Email,
    [param: Required, StringLength(72, MinimumLength = 8)] string Password,
    [param: Required, MinLength(1), MaxLength(1)] string[] Roles,
    [param: Required] ProfileResource Profile) : IValidatableObject
{
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Encoding.UTF8.GetByteCount(Password) > 72)
            yield return new ValidationResult("Use at most 72 UTF-8 bytes.", [nameof(Password)]);

        if (Roles[0] is not ("ROLE_FARMER" or "ROLE_COOPERATIVE_DIRECTOR" or "ROLE_AGRONOMIST"))
            yield return new ValidationResult("Select a valid role.", [nameof(Roles)]);
    }
}

public sealed record ProfileResource(
    [param: Required, StringLength(100)] string FirstName,
    [param: Required, StringLength(100)] string LastName);

public sealed record UserResource(long Id, string Email, string[] Roles);
```

### Profiles/Interfaces/Rest/Resources/AgronomistAssignmentResource.cs

```csharp
public sealed record AgronomistAssignmentResource(long Id, long CooperativeId, long AgronomistUserId, long PlotId, DateTime AssignedAt, bool Active, IReadOnlyList<AssignmentHistoryEntryResource> History);

public sealed record AssignmentHistoryEntryResource(long AgronomistUserId, DateTime AssignedAt, DateTime EndedAt);
```

### Profiles/Interfaces/Rest/Resources/AgronomistInvitationResource.cs

```csharp
public sealed record AgronomistInvitationResource(long Id, long CooperativeId, string Email, string Status, DateTime SentAt);
```

### Profiles/Interfaces/Rest/Resources/CooperativeMemberResource.cs

```csharp
public sealed record CooperativeMemberResource(long Id, long CooperativeId, string Dni, string FirstName, string LastName, string Community, DateOnly JoinedAt, long? UserId);
```

### Profiles/Interfaces/Rest/Resources/CooperativeResource.cs

```csharp
public sealed record CooperativeResource(long Id, string Ruc, string BusinessName, string Region, long ManagerUserId);
```

### Profiles/Interfaces/Rest/Resources/ProfileResources.cs

```csharp
public sealed record UpdateProfileResource(
    [param: Required, StringLength(100)] string FirstName,
    [param: Required, StringLength(100)] string LastName,
    [param: StringLength(15)] string? PhoneNumber,
    string? PhotoUrl,
    [param: RegularExpression("(?i)^(ES|EN|\\s*)$")] string? PreferredLanguage);

public sealed record RegisterCooperativeResource(
    [param: Required, RegularExpression(SumaqAgro.Platform.Profiles.Domain.Model.ValueObjects.Ruc.Pattern)] string Ruc,
    [param: Required, StringLength(255)] string BusinessName,
    [param: Required, StringLength(255)] string Region,
    [param: Range(1, long.MaxValue)] long ManagerUserId);

public sealed record AddCooperativeMemberResource(
    [param: Required, RegularExpression(SumaqAgro.Platform.Profiles.Domain.Model.ValueObjects.Dni.Pattern)] string Dni,
    [param: Required, StringLength(100)] string FirstName,
    [param: Required, StringLength(100)] string LastName,
    [param: Required, StringLength(100)] string Community,
    DateOnly? JoinedAt,
    [param: Range(1, long.MaxValue)] long? UserId = null);

public sealed record InviteAgronomistResource([param: Required, StringLength(255)] string Email);

public sealed record AssignAgronomistResource(
    [param: Range(1, long.MaxValue)] long CooperativeId,
    [param: Range(1, long.MaxValue)] long AgronomistUserId,
    [param: Range(1, long.MaxValue)] long PlotId);

public sealed record ProfileResource(long Id, long UserId, string FirstName, string LastName,
    string? PhoneNumber, string? PhotoUrl, string PreferredLanguage)
{
    public static ProfileResource From(Profile profile) =>
        new(profile.Id, profile.UserId, profile.FirstName, profile.LastName,
            profile.PhoneNumber, profile.PhotoUrl, profile.PreferredLanguage);
}
```

### Subscriptions/Interfaces/Rest/Resources/CheckoutResource.cs

```csharp
public sealed record CheckoutResource(
    [param: Required, RegularExpression("^(SEED|COOPERATIVE_PRO|TECHNICAL_ADVISOR)$")] string PlanCode,
    [param: Required, RegularExpression("^(MONTHLY|ANNUAL)$")] string BillingCycle,
    [param: RegularExpression("^(COMPLETED|REJECTED)$")] string? SimulatedOutcome);
```

### Subscriptions/Interfaces/Rest/Resources/PaymentResource.cs

```csharp
public sealed record PaymentResource(string Reference, long? SubscriptionId, string PlanCode, string BillingCycle,
    decimal Amount, string Currency, string Status, DateTimeOffset AttemptedAt);
```

### Subscriptions/Interfaces/Rest/Resources/PlanResource.cs

```csharp
public sealed record PlanResource(string Code, decimal MonthlyPrice, decimal AnnualPrice, string Currency,
    int RegisteredPlotLimit, int ProducerLimit, int SupervisedPlotLimit);
```

### Subscriptions/Interfaces/Rest/Resources/SubscriptionResource.cs

```csharp
public sealed record SubscriptionResource(long Id, string PlanCode, string BillingCycle, string Status,
    DateOnly StartDate, DateOnly EndDate);
```

