<script setup>
import {computed, watch} from 'vue';
import {useI18n} from 'vue-i18n';
import useIamStore from '../../../../iam/application/iam.store.js';
import useCropHealthStore from '../../../../crop/application/crop.store.js';
import useFarmingStore from '../../../application/farming.store.js';
import {formatNumber} from '../../../../shared/presentation/format.js';
import PageHeader from '../../../../shared/presentation/components/page-header.vue';
import MessageCard from '../../../../shared/presentation/components/message-card.vue';
import PlotSelector from '../../../../crop/presentation/components/plot-selector/plot-selector.vue';
import CampaignKpiCards from '../../components/campaign-kpi-cards/campaign-kpi-cards.vue';
import NdviChartCard from '../../components/ndvi-chart-card/ndvi-chart-card.vue';
import CostDistributionCard from '../../components/cost-distribution-card/cost-distribution-card.vue';

const {t, locale} = useI18n();
const iam = useIamStore();
const store = useFarmingStore();
const crop = useCropHealthStore();
const dashboard = 'field-management.dashboard';
const breadcrumbs = [{label: 'option.my-plot'}];
const image = import.meta.env.BASE_URL + 'images/img-login-register.jpg';
const observations = computed(() => [...crop.observations].reverse());
const userName = computed(() => (iam.currentUser?.displayName ?? '').split('@')[0]);
const heading = computed(() => {
  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? 'good-morning' : hour < 19 ? 'good-afternoon' : 'good-evening';
  return userName.value ? t(`${dashboard}.${timeOfDay}`, {name: userName.value}) : t('option.my-plot');
});

const nextAction = computed(() => {
  const plot = store.selectedPlot;
  if (!plot) return {
    route: {name: 'field-management-plot-new'},
    label: `${dashboard}.register-plot`,
    description: `${dashboard}.first-plot-description`
  };
  if (!plot.hasPolygon()) return {
    route: {name: 'field-management-plot-boundary', params: {id: plot.id}},
    label: 'field-management.plots.delineate',
    description: `${dashboard}.boundary-next`
  };
  if (!store.hasCampaignInProgress) return {
    route: {name: 'field-management-campaign-new'},
    label: 'field-management.campaigns.new',
    description: `${dashboard}.campaign-next`
  };
  return {
    route: {name: 'crop-health-monitoring'},
    label: `${dashboard}.view-satellite-map`
  };
});

watch(() => crop.selectedPlot, plot => { if (plot) crop.loadObservations(plot.id); }, {immediate: true});
</script>

<template>
  <div class="page dashboard">
    <page-header :breadcrumbs="breadcrumbs" :title="heading" :subtitle="t(dashboard + '.workspace-intro')">
      <plot-selector v-if="store.plots.length > 1" class="dashboard-plot-selector" :plots="store.plots"
                     :selected-plot-id="store.selectedPlotId" :disabled="store.loading"
                     @plot-selected="store.selectPlot"/>
    </page-header>

    <message-card v-if="store.error && !store.selectedPlot" icon="pi pi-cloud" :message="t(dashboard + '.load-error')" alert>
      <template #actions>
        <pv-button v-if="store.currentUserId !== null" text icon="pi pi-refresh" :label="t('common.retry')"
                   @click="store.loadMyPlots(store.currentUserId)"/>
      </template>
    </message-card>

    <div v-else-if="store.plotsLoading && !store.selectedPlot" class="dashboard-loading" role="status">
      <i class="pi pi-spin pi-spinner" aria-hidden="true"/>{{ t(dashboard + '.plot-loading') }}
    </div>

    <template v-else>
      <section class="field-panel" aria-labelledby="field-panel-title">
        <img :src="image" alt="" class="field-image" decoding="async"/>
        <Transition name="field-content">
          <div :key="store.selectedPlotId ?? 'first-plot'" class="field-content">
            <h2 id="field-panel-title">{{ store.selectedPlot?.name ?? t(dashboard + '.first-plot-title') }}</h2>
            <ul v-if="store.selectedPlot" class="field-facts">
              <li v-if="store.selectedPlot.region"><i class="pi pi-map-marker" aria-hidden="true"/>{{ store.selectedPlot.region }}</li>
              <li><i class="pi pi-map" aria-hidden="true"/>{{ formatNumber(store.selectedPlot.areaHectares, locale) }} ha</li>
              <li v-if="store.activeCampaign"><i class="pi pi-calendar" aria-hidden="true"/>{{ t(dashboard + '.campaign-current', {season: store.activeCampaign.season}) }}</li>
            </ul>
            <p v-if="nextAction.description">{{ t(nextAction.description) }}</p>
            <div class="field-actions">
              <router-link class="field-action" :to="nextAction.route">
                {{ t(nextAction.label) }}<i class="pi pi-arrow-right" aria-hidden="true"/>
              </router-link>
              <router-link v-if="store.selectedPlot" class="field-secondary" :to="{name: 'field-management-plots'}">
                {{ t(dashboard + '.view-all-plots') }}
              </router-link>
            </div>
          </div>
        </Transition>
      </section>
    </template>

    <template v-if="store.selectedPlot">
      <message-card v-if="store.error" icon="pi pi-times-circle" :message="t(store.error)" alert>
        <template #actions>
          <pv-button text icon="pi pi-refresh" :label="t('common.retry')" @click="store.selectPlot(store.selectedPlotId)"/>
        </template>
      </message-card>

      <section v-if="store.loading && !store.ledger" class="dashboard-loading" role="status">
        <i class="pi pi-spin pi-spinner" aria-hidden="true"/>{{ t(dashboard + '.summary-loading') }}
      </section>
      <template v-else>
        <campaign-kpi-cards
            :campaign="store.activeCampaign"
            :ledger="store.ledger"
            :observation="observations.findLast(observation => observation.ndviMean != null)"
            :show-map-action="nextAction.route.name !== 'crop-health-monitoring'"
            :satellite-loading="crop.observationsLoading"
            :satellite-error="!!crop.observationsError"/>
        <section v-if="store.activeCampaign || observations.length"
                 class="charts-grid" :class="{'charts-grid--single': !store.activeCampaign}">
          <ndvi-chart-card
              :observations="observations"
              :sowing-date="store.activeCampaign?.sowingDate"
              :loading="crop.observationsLoading"
              :error="!!crop.observationsError"/>
          <cost-distribution-card v-if="store.activeCampaign" :ledger="store.ledger"/>
        </section>
      </template>
    </template>
  </div>
</template>

<style scoped>
.field-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 18px;
  margin-top: 18px;
}

.dashboard-plot-selector {
  width: min(280px, 100%);
}

.field-panel {
  --field-height: 274px;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  align-items: flex-start;
  min-height: var(--field-height);
  padding: clamp(22px, 4vw, 42px);
  border-radius: var(--sa-radius-card);
  background: var(--sa-forest);
  color: #fff;
}

.field-panel::before, .field-image {
  position: absolute;
}

.field-panel::before {
  inset: 0;
  z-index: -1;
  background: linear-gradient(90deg, #123b2b 0%, #123b2b 40%, rgb(18 59 43 / 88%) 52%, rgb(18 59 43 / 18%) 100%);
  content: '';
}

.field-image {
  inset: 0 0 0 auto;
  z-index: -2;
  width: 63%;
  height: var(--field-height);
  object-fit: cover;
  object-position: center 57%;
  mask-image: linear-gradient(#000 96%, transparent);
  scale: -1 1;
}

.field-content { max-width: 48ch; }
.field-content h2 {
  margin: 0;
  font-size: 2rem;
  line-height: 1.15;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}
.field-content p { margin: 10px 0 0; color: #e4f0e5; }

.field-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.field-facts li { display: flex; align-items: baseline; gap: 6px; }

.field-action {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  min-height: 42px;
  padding: 9px 14px;
  border-radius: var(--sa-radius-control);
  background: var(--sa-secondary-container);
  color: #123b2b;
  font-weight: 600;
  text-decoration: none;
  transition: background-color var(--sa-feedback-time);
}
.field-action:hover { background: #e3f2df; }
.field-secondary {
  color: #fff;
  text-decoration-thickness: 1px;
  text-underline-offset: 4px;
}
.field-actions a:focus-visible { outline-color: white; }

.field-content-enter-active {
  transition: opacity var(--sa-enter-time) var(--sa-ease-out), translate var(--sa-enter-time) var(--sa-ease-out);
}
.field-content-enter-from { opacity: 0.72; translate: 0 6px; }

.dashboard-loading {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 96px;
  padding: 18px;
  border: 1px solid var(--sa-outline-variant);
  border-radius: var(--sa-radius-card);
  background: var(--sa-panel);
  color: var(--sa-on-surface-variant);
}

.charts-grid {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 20px;
}

.charts-grid--single { grid-template-columns: minmax(0, 1fr); }

@media (max-width: 1024px) {
  .charts-grid { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 600px) {
  .dashboard { gap: 18px; }
  .dashboard-plot-selector { width: 100%; }
  .field-panel { --field-height: 280px; }
  .field-image { width: 100%; }
  .field-panel::before { background: linear-gradient(90deg, #123b2b, rgb(18 59 43 / 72%)); }
  .field-content h2 { font-size: 1.625rem; }
}

@media (prefers-reduced-motion: reduce) {
  .field-content-enter-from { translate: none; }
  .dashboard-loading i { animation: none; }
}
</style>
