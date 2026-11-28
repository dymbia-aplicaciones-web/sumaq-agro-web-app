# Railway deployment

Deploy the C# backend and Vue frontend to the existing gregarious-unity production environment. Keep the MySQL service and its volume.

## Backend

- PORT=8080 and ASPNETCORE_ENVIRONMENT=Production.
- ConnectionStrings__DefaultConnection references the MySQL service, schema railway. Keep credentials in Railway variables.
- TokenSettings__Secret must be a Base64 key of at least 32 bytes. Jwt__SigningKey is the previous configuration name.
- Database__ApplyMigrations=true applies the checked EF migration snapshot on startup.
- Subscriptions__DemoPayments__Enabled=false.
- Certification__PublicBaseUrl is the public frontend origin.
- Payments__MercadoPago__AccessToken is required for provider checkout; never put it in frontend variables or Git.
- Payments__MercadoPago__ReturnUrl points to /subscriptions/payment-result on the public frontend.
- Optional payment notifications need a publicly reachable API notification endpoint and the provider configuration.

## Frontend

The Docker build uses /api/v1. Nginx forwards /api/ to BACKEND_URL=http://backend.railway.internal:8080, retaining the path. PORT=80.

VITE_PAYMENT_CHECKOUT_ENABLED is a build argument (default true); false disables provider checkout. Demo payments remain unavailable in production. Configuration changes to VITE variables require a rebuild.

## Validation

Backend Release build and 315 internal checks pass without external services. Frontend infrastructure tests verify cancellation and the provider request/response contract. Live registration and profile reads must also be checked through the deployed gateway; these are separate from fixture-based browser tests.

Deployments can be uploaded from the checked local directory with Railway CLI without pushing Git. Git feature commits and merges remain local until the owner pushes develop.

## Verified deployment, 2026-11-28

- Existing production project: gregarious-unity. MySQL volume was retained.
- Backend upload: 3b6e3752-1fe7-41a8-9cbd-3a056632ba9c (SUCCESS).
- Frontend upload: d43b68f2-cf50-43ae-ab3f-375000d921ff (SUCCESS).
- Public application: https://frontend-production-34d97a40.up.railway.app
- Backend host/database/user/password were compared in memory against the MySQL service variables and matched; no credentials were printed.
- Real API requests through the public gateway: registration 201, sign-in 200, saved profile 200, plans 200 (three plans), absent subscription 204 for a newly registered account.
- Real Chrome form, without intercepted HTTP: registration 201, sign-in 200, redirect to subscription plans.
- Two new registration records were created for this deployment verification. Passwords and JWTs were generated only in memory, never logged or committed.
- Frontend infrastructure checks: 15 passed. Browser suite: 19 passed initially; the remaining confirmation scenario passed after adapting it to the explicit second confirmation step. Production build passed.
- Provider checkout is wired to the current C# contracts. Actual Mercado Pago authorization/charge remains unverified and unavailable until the owner configures Payments__MercadoPago__AccessToken in backend Railway variables. No simulated successful payments were created.
- Backend and frontend were uploaded with Railway CLI. Git commits/merges remain local; no Git push was executed.
