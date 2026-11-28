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
