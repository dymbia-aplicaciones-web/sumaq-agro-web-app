import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
after(() => server.close());
const load = (file) => server.ssrLoadModule("/src/" + file);
globalThis.window = { location: { origin: "http://localhost:5173" } };
const storage = new Map();
globalThis.sessionStorage = {
  getItem: (k) => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, v),
  removeItem: (k) => storage.delete(k),
};
test("IAM sends the C# registration resource and rejects unsupported roles", async () => {
  const { AuthenticationAssembler: A } = await load(
    "iam/infrastructure/assemblers/authentication.assembler.js",
  );
  assert.deepEqual(
    A.signUp({
      email: "test@example.com",
      password: "example123",
      role: "FARMER",
      firstName: "Test",
      lastName: "User",
    }),
    {
      email: "test@example.com",
      password: "example123",
      roles: ["ROLE_FARMER"],
      profile: { firstName: "Test", lastName: "User" },
    },
  );
  assert.throws(() => A.signUp({ role: "ADMIN" }));
});
test("session storage rejects expired tokens and restores a valid session", async () => {
  const { saveSession, restoreSession, clearSession } = await load(
    "iam/infrastructure/session/session-storage.js",
  );
  const token = (exp) =>
    "e30." + btoa(JSON.stringify({ exp })).replaceAll("=", "") + ".signature";
  const user = {
    id: 1,
    email: "test@example.com",
    roles: ["FARMER"],
    token: token(Math.floor(Date.now() / 1000) + 3600),
  };
  saveSession(user);
  assert.equal(restoreSession().user.id, 1);
  assert.throws(() => saveSession({ ...user, token: token(1) }));
  clearSession();
  assert.equal(restoreSession(), null);
});
test("Problem Details preserves validation errors and server messages", async () => {
  const { apiError } = await load("shared/infrastructure/api-error.js");
  assert.equal(
    apiError({
      response: { status: 400, data: { errors: { email: ["Invalid email"] } } },
    }).message,
    "Invalid email",
  );
  assert.equal(
    apiError({ response: { status: 409, data: { detail: "Already exists" } } })
      .message,
    "Already exists",
  );
});

test("Profiles invitation posts email to the cooperative invitation resource", async () => {
  const { ProfilesApi } = await load("profiles/infrastructure/profiles-api.js");
  const api = new ProfilesApi();
  let request;
  api.http.defaults.adapter = async (config) => {
    request = config;
    return {
      data: { id: 2, status: "PENDING" },
      status: 201,
      headers: {},
      config,
    };
  };
  await api.inviteAgronomist(7, " person@example.com ");
  assert.equal(request.url, "/cooperatives/7/invitations");
  assert.deepEqual(JSON.parse(request.data), { email: "person@example.com" });
});
test("Assignment saves use C# agronomist IDs and never write a fake collection", async () => {
  const { PlotAdvisorAssignmentsApi } = await load(
    "profiles/infrastructure/plot-advisor-assignments.api.js",
  );
  const api = new PlotAdvisorAssignmentsApi();
  let request;
  api.http.defaults.adapter = async (config) => {
    request = config;
    return {
      data: { id: 5, agronomistUserId: 8, active: true },
      status: 200,
      headers: {},
      config,
    };
  };
  const result = await api.save(
    { id: 5, cooperativeId: 7, advisorUserId: 8, plotId: 2 },
    true,
  );
  assert.equal(request.url, "/agronomist-assignments/5/reassignments");
  assert.equal(request.method, "post");
  assert.deepEqual(JSON.parse(request.data), { agronomistUserId: 8 });
  assert.equal(result.advisorUserId, 8);
  await assert.rejects(api.save({ status: "INACTIVE" }, true), {
    name: "PendingContractError",
  });
});

test("Satellite C# capturedAt and nullable indices remain valid without fabricated values", async () => {
  const { SatelliteObservationAssembler: A } = await load(
    "crop/infrastructure/assemblers/satellite-observation.assembler.js",
  );
  const item = A.toEntityFromResource({
    id: 1,
    plotId: 2,
    capturedAt: "2026-11-20T10:00:00Z",
    ndviMean: null,
    ndwiMean: null,
    surfaceTempKelvin: null,
    cloudCoveragePercent: 10,
  });
  assert.equal(item.date, "2026-11-20T10:00:00Z");
  assert.equal(item.ndviMean, null);
  assert.equal(item.surfaceTempKelvin, null);
});
test("Crop import and bulletin requests match C# field names", async () => {
  const { CropHealthApi } = await load(
    "crop/infrastructure/crop-api.js",
  );
  const api = new CropHealthApi();
  let req;
  api.http.defaults.adapter = async (config) => {
    req = config;
    return { data: { id: 1 }, status: 200, headers: {}, config };
  };
  await api.importObservation(
    2,
    "2026-11-01T00:00:00Z",
    "2026-11-20T23:59:59Z",
  );
  assert.equal(req.url, "/satellite-observations/imports");
  assert.equal(JSON.parse(req.data).plotId, 2);
  await api.importLatestObservation(2);
  assert.equal(req.url, "/satellite-observations/imports/latest");
  assert.deepEqual(JSON.parse(req.data), {plotId: 2});
  await api.getSatelliteImagery(2, 9);
  assert.equal(req.url, "/satellite-observations/9/imagery");
  assert.deepEqual(req.params, {plotId: 2});
  await api.getSatelliteTile(2, 9, "NDWI", 2, 0, 1);
  assert.equal(req.responseType, "blob");
  await api.publishBulletin({
    agronomistId: 3,
    region: "Lima",
    title: " Alert ",
    content: " Content ",
  });
  assert.deepEqual(JSON.parse(req.data), {
    agronomistId: 3,
    region: "Lima",
    title: "Alert",
    content: "Content",
  });
});

test("Checkout redirects accept Mercado Pago HTTPS URLs and reject untrusted destinations", async () => {
  const { validatedCheckoutUrl } = await load(
    "subscriptions/infrastructure/payment-checkout.js",
  );
  assert.equal(
    validatedCheckoutUrl(
      "https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=1",
    ),
    "https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=1",
  );
  for (const url of [
    "javascript:alert(1)",
    "https://mercadopago.com.pe.evil.test",
    "http://www.mercadopago.com.pe",
  ])
    assert.throws(() => validatedCheckoutUrl(url));
});
test("Subscriptions use the current C# cancellation and provider contracts", async () => {
  const { SubscriptionsApi } = await load("subscriptions/infrastructure/subscriptions-api.js");
  const api = new SubscriptionsApi();
  const requests = [];
  api.http.defaults.adapter = async config => {
    requests.push({url: config.url, body: config.data && JSON.parse(config.data)});
    const data = config.url.endsWith('/cancellation')
      ? {id: 3, planCode: 'SEED', billingCycle: 'MONTHLY', status: 'CANCELLED', startDate: '2026-11-01', endDate: '2026-12-01'}
      : config.url.endsWith('/checkout-sessions')
        ? {reference: 'ref-1', amount: 49, currency: 'PEN', checkoutUrl: 'https://www.mercadopago.com.pe/checkout/v1/redirect?pref_id=1'}
        : {reference: 'ref-1', subscriptionId: 3, amount: 49, currency: 'PEN', status: 'COMPLETED', attemptedAt: '2026-11-28T12:00:00Z'};
    return {data, status: 200, headers: {}, config};
  };
  await api.updateSubscription({id: 3, userId: 7});
  const checkout = await api.startPaymentCheckout({planCode: 'SEED', billingCycle: 'MONTHLY'});
  assert.equal(checkout.reference, 'ref-1');
  const payment = await api.confirmPayment('123456');
  assert.equal(payment.status, 'COMPLETED');
  assert.equal(payment.transactionToken, 'ref-1');
  assert.equal(payment.paidAt.toISOString(), '2026-11-28T12:00:00.000Z');
  assert.deepEqual(requests, [
    {url: '/subscriptions/me/cancellation', body: undefined},
    {url: '/subscriptions/me/checkout-sessions', body: {planCode: 'SEED', billingCycle: 'MONTHLY'}},
    {url: '/subscriptions/me/payment-confirmations', body: {paymentId: '123456'}}
  ]);
});

test("Certificate lookup and revocation use confirmed C# contracts", async () => {
  const { HarvestCertificationApi } = await load(
    "harvest-certification/infrastructure/harvest-certification-api.js",
  );
  const api = new HarvestCertificationApi();
  let req;
  api.http.defaults.adapter = async (config) => {
    req = config;
    return {
      data: { id: 4, status: "REVOKED" },
      status: 200,
      headers: {},
      config,
    };
  };
  await api.findCertificate("CERT-1");
  assert.equal(req.url, "/quality-certificates");
  assert.deepEqual(req.params, { certificateNumber: "CERT-1" });
  await api.getCertificateByBatch(5);
  assert.equal(req.url, "/harvest-batches/5/quality-certificates");
  const result = await api.revokeCertificate(4);
  assert.equal(req.url, "/quality-certificates/4/revocation");
  assert.equal(result.status, "REVOKED");
});

test("Campaign writes send only the fields accepted by the C# patch resource", async () => {
  const { FarmingApi } = await load(
    "farming/infrastructure/farming-api.js",
  );
  const api = new FarmingApi();
  let req;
  api.http.defaults.adapter = async (config) => {
    req = config;
    return {
      data: {
        id: 1,
        fieldPlotId: 2,
        season: "2026-I",
        cropType: "ANDEAN_POTATO",
        seedVariety: "Canchan",
        customSeedVariety: false,
        status: "IN_PROGRESS",
      },
      status: 200,
      headers: {},
      config,
    };
  };
  await api.updateCampaign({
    id: 1,
    plotId: 2,
    season: "2026-I",
    cropType: "ANDEAN_POTATO",
    seedVariety: "Canchan",
    customSeedVariety: false,
    status: "IN_PROGRESS",
    sowingDate: null,
  });
  assert.equal(req.method, "patch");
  assert.deepEqual(Object.keys(JSON.parse(req.data)).sort(), [
    "cropType",
    "customSeedVariety",
    "seedVariety",
    "sowingDate",
  ]);
  await assert.rejects(api.deletePlot(2), { name: "PendingContractError" });
});
test("Ledger round trip preserves expense date, currency and idempotency key", async () => {
  const { CampaignLedgerAssembler: A } = await load(
    "farming/infrastructure/assemblers/campaign-ledger.assembler.js",
  );
  const resource = {
    id: 2,
    campaignId: 2,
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
        clientSyncId: "expense-1",
      },
    ],
  };
  const saved = A.toResourceFromEntity(A.toEntityFromResource(resource));
  assert.equal(saved.entries[0].expenseDate, "2026-11-20");
  assert.equal(saved.entries[0].clientSyncId, "expense-1");
  assert.equal(saved.entries[0].unitPrice, 50);
});

test('Quality preview respects current C# damage and fermentation rules',async()=>{
 const {classifyQuality}=await load('harvest-certification/domain/model/quality-grading.js');
 assert.equal(classifyQuality({cropType:'ANDEAN_POTATO',firstPercentage:60,weevilDamagePercentage:16}),'B_GRADE_REQUIRES_SORTING');
 assert.equal(classifyQuality({cropType:'ANDEAN_POTATO',firstPercentage:50,weevilDamagePercentage:5}),'PREMIUM_GOLD');
 assert.equal(classifyQuality({cropType:'SPECIALTY_COFFEE',scaScore:90,fermentDefect:true}),'COMMERCIAL_COFFEE');
});

test('IAM interceptor protects C# requests without leaking JWT to public or external URLs',async()=>{
 const {IamApi}=await load('iam/infrastructure/iam-api.js');
 const {configureIamInterceptor}=await load('iam/infrastructure/iam.interceptor.js');
 let invalidated=0;const user={token:'test-jwt'};configureIamInterceptor(()=>user,()=>invalidated++);
 const api=new IamApi();let request;
 api.http.defaults.adapter=async config=>{request=config;if(config.url==='/protected-expired')throw {config,response:{status:401}};return {data:{},status:200,headers:{},config};};
 await api.http.get('/profiles');assert.equal(request.headers.get('Authorization'),'Bearer test-jwt');
 await api.http.post('/tokens',{});assert.equal(request.headers.get('Authorization'),undefined);
 await api.http.get('https://external.invalid/data');assert.equal(request.headers.get('Authorization'),undefined);
 await assert.rejects(api.http.get('/protected-expired'));assert.equal(invalidated,1);
 configureIamInterceptor(()=>null,()=>{});
});

test('Registration distinguishes unavailable gateways, validation and duplicate accounts', async () => {
 const {authenticationErrorKey}=await load('iam/application/authentication-error.js');
 for(const status of [502,503,504])assert.equal(authenticationErrorKey({response:{status}},'signUp'),'iam.errors.SERVICE_UNAVAILABLE');
 assert.equal(authenticationErrorKey({response:{status:409}},'signUp'),'iam.errors.REGISTRATION_CONFLICT');
 assert.equal(authenticationErrorKey({response:{status:400}},'signUp'),'iam.errors.REQUEST_REJECTED');
});

test("Farming uses the campaign ledger and idempotent expense contracts", async () => {
  const {FarmingApi} = await load("farming/infrastructure/farming-api.js");
  const {RecordInputExpenseCommand} = await load("farming/domain/model/commands/record-input-expense.command.js");
  const api = new FarmingApi();
  let request;
  api.http.defaults.adapter = async config => {
    request = config;
    return {data: {id: 71, cropCampaignId: 12, expectedYield: 5, entries: []}, status: 200, headers: {}, config};
  };
  const ledger = await api.getLedgerByCampaign(12);
  assert.equal(request.url, "/crop-campaigns/12/campaign-ledger");
  assert.equal(ledger.campaignId, 12);
  await api.recordLedgerExpense(new RecordInputExpenseCommand({
    ledgerId: 71, inputName: "Seed", quantity: 3, unitPrice: 5,
    expenseDate: new Date(2026, 10, 10), clientSyncId: "local-expense-1"
  }));
  assert.equal(request.url, "/campaign-ledgers/71/expenses/inputs");
  assert.equal(request.method, "post");
  assert.equal(JSON.parse(request.data).clientSyncId, "local-expense-1");
  await api.updateLedgerYield({...ledger, actualYield: 4});
  assert.equal(request.url, "/campaign-ledgers/71/yield-estimate");
  assert.deepEqual(JSON.parse(request.data), {expectedYield: 5, actualYield: 4});
});

test("A saved plot boundary is distinct from an active AgroMonitoring link", async () => {
  const {FieldPlotAssembler} = await load("farming/infrastructure/assemblers/field-plot.assembler.js");
  const resource = {id: 3, status: "WITHOUT_POLYGON"};
  const boundary = [[-12.07, -75.21], [-12.08, -75.21], [-12.08, -75.22]];
  assert.equal(FieldPlotAssembler.toEntityFromResource(resource).monitoringStatus, "WITHOUT_POLYGON");
  const saved = FieldPlotAssembler.toEntityFromResource({...resource, boundary});
  assert.equal(saved.monitoringStatus, "BOUNDARY_SAVED");
  assert.equal(saved.isMonitored(), false);
  const linked = FieldPlotAssembler.toEntityFromResource({
    ...resource, boundary, status: "ACTIVE_MONITORING", agroMonitoringPolygonId: "linked-1"
  });
  assert.equal(linked.monitoringStatus, "ACTIVE_MONITORING");
  assert.equal(linked.isMonitored(), true);
});
