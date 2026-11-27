# Backend differences and outstanding work

The destination is **C# / ASP.NET Core / EF Core / MySQL**. Angular and Java are read-only references. No backend implementation was changed. A = confirmed C# source; B = contract exists in the Angular reference, absent from this C# checkout; C = a definition is still needed. Category A is not a live HTTP test.

## Confirmed contracts used by Vue

| Context | C# operations used | Vue implementation |
|---|---|---|
| IAM | POST `/tokens`, `/users`, `/authentication/password-recovery/request`, `/authentication/password-recovery/reset` | `src/iam/infrastructure/iam-api.js`, auth form, session storage and interceptor |
| Profiles | GET/PUT `/profiles/{id}`, GET `/profiles?userId=`, GET/POST/PUT `/cooperatives`, GET/POST `/cooperatives/{id}/members`, GET `/cooperative-members?userId=`, POST `/cooperatives/{id}/invitations` | `profiles-api.js`, endpoint/assembler classes, Profiles store and technical-team component |
| Assignments | GET `/agronomist-assignments?cooperativeId=`, `/me`, `/plot/{id}`; POST collection; PUT `/{id}` with `{agronomistUserId}` | `plot-advisor-assignments.api.js`, technical team and member dossier |
| Farming | GET/POST `/field-plots`, GET by ID, PUT `/{id}/polygon`, PUT `/{id}/soil-baseline`, GET `/{id}/crop-campaigns`; POST/GET/PATCH `/crop-campaigns`, POST `/{id}/closures`; campaign-ledgers GET/POST/PUT | Field Management API, assemblers and store |
| Crop | Observations GET and POST `/satellite-observations/import`; reports GET/POST/DELETE; inspections GET/POST and PATCH completion; prescriptions GET/POST and PATCH application; alerts/forecasts GET; regional-bulletins GET/POST | Crop Health API, store and monitoring / clinical / regional views |
| Certification | Batches GET/POST, weight/sample/potato-calibers/coffee-cupping; certificate POST, GET by number/batch, PDF download, POST revocation; public traceability | Harvest Certification API, store, batch workbench and public verification |
| Subscriptions | Plans GET; `/subscriptions/me` GET, `/payments` GET, `/cancel` POST; `/checkout` POST **only when demo payments are enabled on the server** | Subscriptions API and store |

See [complete route signatures and annotated resources](http-contracts.md) for request fields, types, validation attributes and response records. JSON properties use camelCase, not the PascalCase of C# declarations. `CancellationToken` and injected services are not client request fields.

## B: Contracts pending in C#

All routes below are relative to `/api/v1`. They are evidenced in the Angular endpoint files listed in the coverage inventory; they are not claims of C# availability.

| Function | Reference method / route | Input | Expected output | Current frontend behavior |
|---|---|---|---|---|
| Mercado Pago checkout | POST `/subscriptions/me/checkout-sessions` | `{planCode, billingCycle}` | `{reference, amount, currency, checkoutUrl, sandboxCheckoutUrl}` | Implemented adapter and checkout button behind `VITE_PAYMENT_CHECKOUT_ENABLED`; default disabled |
| Provider payment confirmation | POST `/subscriptions/me/payment-confirmations` | `{paymentId: string}` | Payment resource; status COMPLETED / REJECTED / PENDING | `/subscriptions/payment-result` validates return ID; never trusts query-string payment status |
| Find member account | GET `/cooperatives/{id}/member-candidates?email=` | Cooperative path ID, producer email | `{userId,email,firstName,lastName,dni,phoneNumber,alreadyMember}` | Email lookup prepared; disabled until `VITE_MEMBER_ACCOUNTS_ENABLED=true` |
| Link member account | PUT `/cooperatives/{id}/members/{memberId}/account` | `{email}` | Member resource | Prepared behind the same capability; no hard-coded demo accounts |
| Complete invitation history | GET `/cooperatives/{id}/invitations` | Cooperative ID | Invitation array | C# POST works. Only invitations confirmed in the current view are shown; no invented persisted history |
| Satellite metadata | GET `/satellite-observations/{observationId}/imagery?plotId=` | IDs | `{observationId,plotId,capturedAt,source,availableIndices}` | Prepared behind `VITE_SATELLITE_IMAGERY_ENABLED`; current polygon view is identified as a boundary view |
| Authenticated raster tile | GET `/satellite-observations/{observationId}/imagery/{index}/{z}/{x}/{y}?plotId=` | NDVI or NDWI, tile coordinates, IDs | Image Blob | Leaflet layer requests tiles through Axios with JWT, releases object URLs; default disabled |
| Latest archived capture | POST `/satellite-observations/imports/latest` | `{plotId}` | Observation | Current C# supports a user-selected date interval at singular `/import`; automatic archive selection still needs C# |
| Forecast provider import | POST `/climate-forecasts/imports` | `{plotId}` | Forecast array | Adapter prepared behind `VITE_FORECAST_IMPORT_ENABLED`; saved forecasts can already be read |

Do not enable capability flags before implementing and testing their C# contracts. They are build-time Vite variables; rebuild after changes. No .env file was changed by this adaptation.

## C: Decisions and unsupported operations

- C# SignUpResource does not accept invitationToken. Registration with an invitation link explains that acceptance is pending instead of silently claiming acceptance. Token consumption, expiry, role constraints and email delivery need a backend contract.
- C# has no member-edit PATCH, independent farmer advisor catalogue/release, plot/campaign/ledger DELETE, or immutable case-assessment/follow-up collections. Do not send requests to a Fake API to make those actions appear successful.
- Member phone and cooperative institutional contact fields are absent from C# resources. Unsupported fields are not presented as persisted. Profile account email comes from IAM and is read-only; C# profile updates accept names, phone, photo and preferred language.
- Existing cooperative assignments can be queried/reassigned. A complete selectable list of accepted advisors requires invitation history / account lookup; the technical team currently accepts an explicit agronomist account ID.
- Farmer clinical confirmation uses the real prescription application PATCH. The old demo application/evolution/assessment persistence is not the final Angular workflow and is not loaded as if it existed in C#.
- Client cost-report PDF is an export of the loaded ledger. C# has no `/crop-campaigns/{id}/cost-report`; no fictitious server export is claimed.
- Multi-step plot/campaign/ledger creation and batch processing are not transactional across HTTP requests. Partial errors must be shown and reread, not repeated blindly.
- The client preview was aligned to current C# potato grading (premium threshold 50%, damage overrides quality; coffee fermentation affects category). Returned backend quality is authoritative. The batch workbench exposes server processing step by step.

## Deliberate Java → C# differences

| Operation | Angular/Java convention | C# consumed by Vue |
|---|---|---|
| Cancel subscription | `/me/cancellation` | `/me/cancel` |
| Reassign agronomist | POST `/{id}/reassignments` | PUT `/{id}` |
| Import satellite interval | `/satellite-observations/imports` | `/satellite-observations/import` |
| Satellite date | capturedAt | mapped to domain date without inventing values |
| Missing NDVI / NDWI | nullable | retained as null; UI prints unavailable, not zero |
| Profile / cooperative extra fields | broader reference resources | only supported fields are sent/presented as persisted |

## Integration procedure for the backend developer

1. Compare the C# resource index with these B/C gaps.
2. Implement or explicitly revise each missing contract, including authorization, validation, error statuses and output resource.
3. Update the relevant Vue adapter when C# intentionally differs from Java.
4. Test with a local MySQL database and accounts for all three roles.
5. Enable a capability only after its real success and failure flows pass.
6. Preserve the existing local/Docker proxy and production C# base URL; never point the final frontend back to json-server.
