// Lazy-loaded components
const myPlotDashboard = () => import('./presentation/views/my-plot-dashboard/my-plot-dashboard.vue');
const registeredPlots = () => import('./presentation/views/registered-plots/registered-plots.vue');
const plotRegistration = () => import('./presentation/views/plot-registration/plot-registration.vue');
const plotBoundaryDelineation = () => import('./presentation/views/plot-boundary/plot-boundary.vue');
const plotDetail = () => import('./presentation/views/plot-detail/plot-detail.vue');
const soilBaseline = () => import('./presentation/views/soil-analysis/soil-analysis.vue');
const campaignHistory = () => import('./presentation/views/campaign-history/campaign-history.vue');
const campaignStart = () => import('./presentation/views/campaign-start/campaign-start.vue');
const campaignFinances = () => import('./presentation/views/campaign-finances/campaign-finances.vue');
const costReports = () => import('./presentation/views/cost-reports/cost-reports.vue');
const fieldExpense = () => import('./presentation/views/field-expense/field-expense.vue');

/**
 * Routes of Field Management (under `/field-management`), same paths as the
 * Angular `field-management.routes.ts`. One route per expense type;
 * `meta.category` tells the form which one.
 */
const farmingRoutes = [
    {   path: '',                               redirect: { name: 'field-management-dashboard' } },
    {   path: 'dashboard',                      name: 'field-management-dashboard',         component: myPlotDashboard,         meta: { title: 'routes.fm-dashboard' } },
    {   path: 'plots',                          name: 'field-management-plots',             component: registeredPlots,         meta: { title: 'routes.fm-plots' } },
    {   path: 'plots/new',                      name: 'field-management-plot-new',          component: plotRegistration,        meta: { title: 'routes.fm-plot-new' } },
    {   path: 'plots/:id/boundary',             name: 'field-management-plot-boundary',     component: plotBoundaryDelineation, meta: { title: 'routes.fm-plot-boundary' } },
    {   path: 'plots/:id',                      name: 'field-management-plot-detail',       component: plotDetail,              meta: { title: 'routes.fm-plot-detail' } },
    {   path: 'plots/:id/soil',                 name: 'field-management-plot-soil',         component: soilBaseline,            meta: { title: 'routes.fm-plot-soil' } },
    {   path: 'campaigns',                      name: 'field-management-campaigns',         component: campaignHistory,         meta: { title: 'routes.fm-campaigns' } },
    {   path: 'campaigns/new',                  name: 'field-management-campaign-new',      component: campaignStart,           meta: { title: 'routes.fm-campaign-new' } },
    {   path: 'finances',                       name: 'field-management-finances',          component: campaignFinances,        meta: { title: 'routes.fm-finances' } },
    {   path: 'finances/reports',               name: 'field-management-reports',           component: costReports,             meta: { title: 'routes.fm-reports' } },
    {   path: 'finances/expenses/new/inputs',   name: 'field-management-expense-inputs',    component: fieldExpense,            meta: { title: 'routes.fm-expense-inputs', category: 'INPUTS' } },
    {   path: 'finances/expenses/new/labor',    name: 'field-management-expense-labor',     component: fieldExpense,            meta: { title: 'routes.fm-expense-labor', category: 'LABOR' } },
    {   path: 'finances/expenses/new/freight',  name: 'field-management-expense-freight',   component: fieldExpense,            meta: { title: 'routes.fm-expense-freight', category: 'FREIGHT' } },
    {   path: 'finances/expenses/new',          redirect: { name: 'field-management-expense-inputs' } }
];

export default farmingRoutes;
