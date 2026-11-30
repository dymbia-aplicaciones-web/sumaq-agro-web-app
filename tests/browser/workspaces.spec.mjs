import { test, expect } from "@playwright/test";
const roles = {
  FARMER: [
    "/field-management/dashboard",
    "/field-management/plots",
    "/field-management/plots/new",
    "/field-management/campaigns",
    "/field-management/campaigns/new",
    "/field-management/finances",
    "/field-management/finances/reports",
    "/profiles/settings",
    "/crop-health/monitoring",
    "/crop-health/inbox",
    "/crop-health/prescriptions",
    "/harvest-certification/certificates",
  ],
  COOPERATIVE_DIRECTOR: [
    "/profiles/cooperative/dashboard",
    "/profiles/cooperative/members",
    "/profiles/cooperative/settings",
    "/profiles/cooperative/registration",
    "/harvest-certification/certificates",
    "/crop-health/alerts",
  ],
  AGRONOMIST: [
    "/crop-health/assigned-plots",
    "/crop-health/inbox",
    "/crop-health/inspections",
    "/crop-health/prescriptions",
    "/crop-health/monitoring",
    "/crop-health/alerts",
  ],
};
const plans = ["SEED", "COOPERATIVE_PRO", "TECHNICAL_ADVISOR"].map((code) => ({
  code,
  monthlyPrice: 49,
  annualPrice: 499,
  currency: "PEN",
  registeredPlotLimit: 10,
  supervisedPlotLimit: 10,
}));
async function fixtures(page, role, populated = false) {
  let applied = false;
  const token =
    "e30." +
    Buffer.from(
      JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }),
    ).toString("base64url") +
    ".test";
  await page.route("**/api/v1/**", async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname.slice("/api/v1".length);
    let data = [];
    let status = 200;
    if (path === "/tokens")
      data = {
        id: 1,
        email: "test@example.com",
        fullName: "Test User",
        roles: ["ROLE_" + role],
        token,
      };
    else if (path === "/plans") data = plans;
    else if (path === "/subscriptions/me")
      data = {
        id: 1,
        planCode:
          role === "FARMER"
            ? "SEED"
            : role === "AGRONOMIST"
              ? "TECHNICAL_ADVISOR"
              : "COOPERATIVE_PRO",
        status: "ACTIVE",
        billingCycle: "MONTHLY",
        startDate: "2026-01-01",
        endDate: "2099-12-31",
      };
    else if (path === "/profiles")
      data = [
        {
          id: 1,
          userId: 1,
          firstName: "Test",
          lastName: "User",
          phoneNumber: "999999999",
          preferredLanguage: "ES",
        },
      ];
    else if (path === "/cooperatives")
      data = [
        {
          id: 1,
          ruc: "20123456789",
          businessName: "Test Cooperative",
          region: "Lima",
          managerUserId: 1,
        },
      ];
    else if (populated && path === "/field-plots") data = [plot];
    else if (populated && path === "/field-plots/7") data = plot;
    else if (populated && path === "/field-plots/7/crop-campaigns")
      data = [campaign];
    else if (populated && path === "/crop-campaigns/11") data = campaign;
    else if (populated && path === "/crop-campaigns/11/campaign-ledger") data = ledger;
    else if (populated && path === "/campaign-ledgers/11") data = ledger;
    else if (populated && path === "/cooperative-members") data = [member];
    else if (populated && path === "/cooperatives/1/members") data = [member];
    else if (populated && path.startsWith("/agronomist-assignments"))
      data = path.includes("/plot/") ? assignment : [assignment];
    else if (populated && path === "/satellite-observations")
      data = [
        {
          id: 10,
          plotId: 7,
          capturedAt: "2026-11-20T10:00:00Z",
          ndviMean: 0.6,
          ndwiMean: null,
          cloudCoveragePercent: 12,
          surfaceTempKelvin: null,
        },
      ];
    else if (populated && path === "/pest-reports")
      data = [
        {
          id: 21,
          plotId: 7,
          reporterId: 1,
          description: "Leaves affected by pests",
          severity: "LOW",
          status: "INSPECTED",
        },
      ];
    else if (populated && path === "/technical-prescriptions/9/application") {
      applied = true;
      data = { ...prescription, status: "APPLIED" };
    } else if (populated && path === "/technical-prescriptions")
      data = [{ ...prescription, status: applied ? "APPLIED" : "ISSUED" }];
    else if (
      populated &&
      path === "/regional-bulletins" &&
      route.request().method() === "POST"
    ) {
      status = 201;
      data = {
        ...route.request().postDataJSON(),
        id: 19,
        publishedAt: "2026-11-26T12:00:00Z",
      };
    } else if (populated && path === "/satellite-observations/imports")
      data = {
        id: 10,
        plotId: 7,
        capturedAt: "2026-11-20T10:00:00Z",
        ndviMean: 0.6,
        ndwiMean: null,
        cloudCoveragePercent: 12,
      };
    else if (path === "/public/traceability") {
      status = 404;
      data = { title: "Not found" };
    } else if (
      path === "/cooperatives/1/invitations" &&
      route.request().method() === "POST"
    ) {
      status = 201;
      data = {
        id: 1,
        cooperativeId: 1,
        email: "agronomist@example.com",
        status: "PENDING",
        sentAt: "2026-11-26T12:00:00Z",
      };
    }
    await route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify(data),
    });
  });
}
async function login(page, role, populated = false) {
  await fixtures(page, role, populated);
  await page.goto("/sign-in");
  await page.locator("#iam-email").fill("test@example.com");
  await page.locator("#iam-password").fill("local-test-only");
  await page.locator("button[type=submit]").click();
  await expect(page).not.toHaveURL(/sign-in/);
}
test("Public authentication forms and reset validation render without a session", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of [
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/reset-password",
  ]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
  }
  expect(errors).toEqual([]);
});
for (const [role, paths] of Object.entries(roles))
  test(
    role + " workspace routes render empty states without runtime exceptions",
    async ({ page }) => {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await login(page, role);
      for (const path of [
        ...paths,
        "/subscriptions",
        "/subscriptions/plans",
        "/subscriptions/checkout",
        "/subscriptions/payment-result",
      ]) {
        await page.goto(path);
        await expect(page.locator("h1").first()).toBeVisible();
        await expect(page).not.toHaveURL(/sign-in/);
      }
      expect(errors).toEqual([]);
    },
  );
test("Director can submit a real-shaped invitation without the old advisor mock form", async ({
  page,
}) => {
  await login(page, "COOPERATIVE_DIRECTOR");
  await page.goto("/profiles/cooperative/settings");
  await page.locator("#team-email").fill("agronomist@example.com");
  await page
    .locator(".team-form")
    .first()
    .locator("button[type=submit]")
    .click();
  await expect(
    page.getByText("agronomist@example.com · PENDING"),
  ).toBeVisible();
});
test("Mobile sign-in keeps the form within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/sign-in");
  await expect(page.locator("#iam-email")).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
test("Farmer cannot navigate into cooperative administration", async ({
  page,
}) => {
  await login(page, "FARMER");
  await page.goto("/profiles/cooperative/settings");
  await expect(page).toHaveURL(/field-management\/dashboard/);
});

const plot = {
  id: 7,
  ownerUserId: 1,
  name: "Test Plot",
  region: "Lima",
  status: "ACTIVE",
  areaHectares: 1,
  boundary: [
    { latitude: -12, longitude: -77 },
    { latitude: -12, longitude: -76.999 },
    { latitude: -11.999, longitude: -76.999 },
  ],
  agroMonitoringPolygonId: "test-polygon",
};
const campaign = {
  id: 11,
  fieldPlotId: 7,
  season: "2026-I",
  cropType: "ANDEAN_POTATO",
  seedVariety: "Canchan",
  customSeedVariety: false,
  sowingDate: "2026-10-01",
  status: "IN_PROGRESS",
};
const ledger = {
  id: 11,
  campaignId: 11,
  expectedYield: 100,
  actualYield: null,
  yieldUnit: "SACK",
  frozen: false,
  entries: [
    {
      id: 1,
      category: "INPUTS",
      description: "Fertilizer",
      quantity: 2,
      unitPrice: 50,
      expenseDate: "2026-11-20",
    },
  ],
};
const member = {
  id: 31,
  cooperativeId: 1,
  dni: "12345678",
  firstName: "Test",
  lastName: "Farmer",
  community: "Lima",
  joinedAt: "2026-10-01",
  userId: 1,
};
const assignment = {
  id: 3,
  cooperativeId: 1,
  agronomistUserId: 1,
  plotId: 7,
  assignedAt: "2026-11-01T10:00:00Z",
  active: true,
  history: [],
};
const prescription = {
  id: 9,
  pestReportId: 21,
  plotId: 7,
  agronomistId: 1,
  product: "Test treatment",
  dosage: "1 L / ha",
  instructions: "Follow safety instructions",
  applicationDate: "2026-11-26",
  status: "ISSUED",
};
test("Populated farmer pages render C# observations and persisted ledger resources", async ({
  page,
}) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await login(page, "FARMER", true);
  for (const path of [
    "/field-management/dashboard",
    "/field-management/plots/7",
    "/field-management/finances",
    "/crop-health/monitoring",
    "/crop-health/prescriptions",
  ]) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
  }
  expect(errors).toEqual([]);
  await page.screenshot({
    path: ".qa/prescriptions-desktop.png",
    fullPage: true,
  });
});
test("Farmer confirmation updates the prescription from the HTTP response", async ({
  page,
}) => {
  await login(page, "FARMER", true);
  await page.goto("/crop-health/prescriptions");
  await page
    .getByRole("button", { name: "Confirmar aplicación", exact: true })
    .click();
  await page.getByRole("button", { name: /^Confirmar aplicaci/ }).click();
  await expect(page.getByText("Aplicado", { exact: true })).toBeVisible();
});
test("Agronomist publishes a bulletin for the selected region", async ({
  page,
}) => {
  await login(page, "AGRONOMIST", true);
  await page.goto("/crop-health/alerts");
  await page.locator("#bulletin-title").fill("Regional bulletin");
  await page.locator("#bulletin-content").fill("Inspect the crop this week.");
  const request = page.waitForRequest(
    (r) => r.url().endsWith("/regional-bulletins") && r.method() === "POST",
  );
  await page
    .getByRole("button", { name: "Publicar boletín", exact: true })
    .click();
  expect((await request).postDataJSON()).toMatchObject({
    agronomistId: 1,
    region: "Lima",
    title: "Regional bulletin",
  });
  await expect(
    page.getByText("Regional bulletin", { exact: true }),
  ).toBeVisible();
});
test("Satellite import sends an ISO date interval and selected plot", async ({
  page,
}) => {
  await login(page, "FARMER", true);
  await page.goto("/crop-health/monitoring");
  await page.locator("#sat-start").fill("2026-11-01");
  await page.locator("#sat-end").fill("2026-11-20");
  const request = page.waitForRequest(
    (r) =>
      r.url().endsWith("/satellite-observations/imports") &&
      r.method() === "POST",
  );
  await page
    .getByRole("button", {
      name: "Importar observaciones satelitales",
      exact: true,
    })
    .click();
  expect((await request).postDataJSON()).toEqual({
    plotId: 7,
    start: "2026-11-01T00:00:00.000Z",
    end: "2026-11-20T23:59:59.000Z",
  });
});

test("Satellite viewer shows both indices when available and selects the imported capture", async ({ page }) => {
  await login(page, "FARMER", true);
  const captures = [
    { id: 14, plotId: 7, capturedAt: "2026-11-26T10:00:00Z", source: "S2", ndviMean: 0.71, ndwiMean: null },
    { id: 13, plotId: 7, capturedAt: "2026-11-21T10:00:00Z", source: "L8", ndviMean: 0.59, ndwiMean: 0 }
  ];
  const imported = { id: 12, plotId: 7, capturedAt: "2026-11-16T10:00:00Z", source: "L8", ndviMean: 0.53, ndwiMean: -0.14 };
  await page.route("**/api/v1/satellite-observations?*", route => route.fulfill({ json: captures }));
  await page.route("**/api/v1/satellite-observations/imports/latest", route => {
    captures.push(imported);
    return route.fulfill({ json: imported });
  });
  await page.goto("/crop-health/monitoring");
  const values = page.locator(".metrics dd");
  await expect(values.nth(0)).toHaveText(/0[.,]59/);
  await expect(values.nth(1)).toHaveText(/0[.,]00/);
  await page.getByRole("combobox", { name: "Captura satelital" }).click();
  await page.getByRole("option", { name: /S2 · NDVI/ }).click();
  await expect(values.nth(1)).toHaveText("Sin datos");
  await page.getByRole("button", { name: "Importar última observación" }).click();
  await expect(values.nth(0)).toHaveText(/0[.,]53/);
  await expect(values.nth(1)).toHaveText(/-0[.,]14/);
});

test('Community PrimeVue renders without a license notification',async({page})=>{
 await page.goto('/sign-in');await expect(page.locator('#iam-email')).toBeVisible();
 await page.waitForTimeout(1500); // Observe delayed third-party notifications, not only initial DOM.
 await expect(page.getByText('Invalid PrimeUI License',{exact:true})).toHaveCount(0);
 await page.screenshot({path:'.qa/sign-in-community.png',fullPage:true});
});
test('Case detail reads the confirmed prescription workflow',async({page})=>{
 await login(page,'FARMER',true);await page.goto('/crop-health/reports/21');
 await expect(page.getByText('Leaves affected by pests',{exact:true})).toBeVisible();await expect(page.getByText('Test treatment',{exact:true})).toBeVisible();
});

test('Farmer boundary, soil and expense forms render with populated C# resources',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await login(page,'FARMER',true);
 for(const path of ['/field-management/plots/7/boundary','/field-management/plots/7/soil','/field-management/finances/expenses/new/inputs','/field-management/finances/expenses/new/labor','/field-management/finances/expenses/new/freight']){await page.goto(path);await expect(page.locator('h1').first()).toBeVisible();}
 expect(errors).toEqual([]);
});
test('Director member dossier composes linked plots from actual-shaped resources',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await login(page,'COOPERATIVE_DIRECTOR',true);await page.goto('/profiles/cooperative/members/31');await expect(page.getByText('Test Farmer',{exact:true}).first()).toBeVisible();await expect(page.getByText(/Test Plot/).first()).toBeVisible();expect(errors).toEqual([]);
});
test('Agronomist prescription creation renders for an inspected case',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await login(page,'AGRONOMIST',true);await page.goto('/crop-health/pest-reports/21/prescriptions/new');await expect(page.locator('h1').first()).toBeVisible();expect(errors).toEqual([]);
});
test('A protected 401 invalidates the current session and returns to sign-in',async({page})=>{
 await login(page,'FARMER',true);
 await page.route('**/api/v1/profiles?**',route=>route.fulfill({status:401,contentType:'application/problem+json',body:JSON.stringify({title:'Unauthorized',status:401})}));
 await page.goto('/profiles/settings');await expect(page).toHaveURL(/sign-in/);await expect(page.locator('#iam-email')).toBeVisible();
});

test('Registration submits C# roles and nested profile with a 201 response',async({page})=>{
 await page.route('**/api/v1/users',async route=>route.fulfill({status:201,contentType:'application/json',body:JSON.stringify({id:99,email:'new@example.com',roles:['ROLE_FARMER']})}));
 await page.goto('/sign-up');await page.locator('#iam-role').click();await page.getByRole('option').first().click();await page.locator('#iam-first-name').fill('New');await page.locator('#iam-last-name').fill('Farmer');await page.locator('#iam-email').fill('new@example.com');await page.locator('#iam-password').fill('LocalTest123!');await page.locator('#iam-confirmation').fill('LocalTest123!');
 const request=page.waitForRequest(r=>r.url().endsWith('/users')&&r.method()==='POST');await page.locator('button[type=submit]').click();expect((await request).postDataJSON()).toEqual({email:'new@example.com',password:'LocalTest123!',roles:['ROLE_FARMER'],profile:{firstName:'New',lastName:'Farmer'}});await expect(page.locator('form.auth-fields')).toHaveCount(0);
});
test('Certificate lookup and confirmed revocation update the visible server status',async({page})=>{
 await login(page,'COOPERATIVE_DIRECTOR',true);let revoked=false;
 const certificate={id:8,certificateNumber:'CERT-8',harvestBatchId:2,qualityCategory:'PREMIUM_GOLD',status:'ACTIVE'};
 await page.route('**/api/v1/quality-certificates?**',route=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({...certificate,status:revoked?'REVOKED':'ACTIVE'})}));
 await page.route('**/api/v1/quality-certificates/8/revocation',route=>{revoked=true;return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({...certificate,status:'REVOKED'})});});
 await page.goto('/harvest-certification/certificates');await page.locator('#certificate-lookup').fill('CERT-8');await page.locator('.batch-lookup button[type=submit]').click();await expect(page.getByText('ACTIVE · PREMIUM_GOLD',{exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Revocar certificado',exact:true})).toBeDisabled();await page.getByText('Confirmo la revocación del certificado.',{exact:false}).click();await page.getByRole('button',{name:'Revocar certificado',exact:true}).click();await expect(page.getByText('REVOKED · PREMIUM_GOLD',{exact:true})).toBeVisible();
});

test('Registration gateway failures explain backend connectivity instead of a generic error',async({page})=>{
 await page.route('**/api/v1/users',route=>route.fulfill({status:502,body:''}));
 await page.goto('/sign-up');await page.locator('#iam-role').click();await page.getByRole('option').first().click();await page.locator('#iam-first-name').fill('New');await page.locator('#iam-last-name').fill('Farmer');await page.locator('#iam-email').fill('new@example.com');await page.locator('#iam-password').fill('LocalTest123!');await page.locator('#iam-confirmation').fill('LocalTest123!');await page.locator('button[type=submit]').click();
 await expect(page.getByText('No se pudo conectar con el servicio de cuentas.',{exact:false})).toBeVisible();
});
