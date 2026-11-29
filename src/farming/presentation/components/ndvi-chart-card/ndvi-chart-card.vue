<script setup>
import "../../../../shared/presentation/charts.js";
import {computed} from "vue";
import {Line} from "vue-chartjs";
import {useI18n} from "vue-i18n";
import {useRouter} from "vue-router";
import {intlLocale} from "../../../../shared/presentation/format.js";

/** Satellite indices for the selected plot, prioritizing captures in the current campaign. */
const props = defineProps({
  observations: { type: Array, default: () => [] },
  sowingDate: { type: Date, default: null },
  loading: { type: Boolean, default: false },
  error: { type: Boolean, default: false }
});

const { t, locale } = useI18n();
const router = useRouter();

const chartData = computed(() => {
  const format = new Intl.DateTimeFormat(intlLocale(locale.value), { day: '2-digit', month: 'short', timeZone: 'America/Lima' });
  const measured = props.observations.filter(item => item.ndviMean != null || item.ndwiMean != null);
  const campaign = measured.filter(item => !props.sowingDate || Date.parse(item.date) >= props.sowingDate.getTime());
  const items = campaign.length ? campaign : measured;
  const indices = [
    { label: 'NDVI', field: 'ndviMean', color: '#008000' },
    { label: 'NDWI', field: 'ndwiMean', color: '#0369a1' }
  ];
  return {
    labels: items.map(item => format.format(new Date(item.date))),
    datasets: indices.filter(index => items.some(item => item[index.field] != null)).map(index => ({
      label: index.label,
      data: items.map(item => item[index.field] ?? null),
      borderColor: index.color,
      backgroundColor: index.color,
      tension: 0.25,
      pointRadius: 4
    }))
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: { y: { min: -1, max: 1 } },
  plugins: { legend: { position: 'bottom' } }
};
</script>

<template>
  <pv-card class="sa-card h-full">
    <template #title>
      <span class="flex align-items-center gap-3 text-lg"><i class="pi pi-chart-line text-2xl" aria-hidden="true"/>{{ t('field-management.dashboard.ndvi-evolution') }}</span>
    </template>
    <template #subtitle>{{ t('field-management.dashboard.ndvi-subtitle') }}</template>
    <template #content>
      <pv-divider/>
      <div v-if="chartData.datasets.length" class="ndvi-chart" role="img" :aria-label="t('field-management.dashboard.ndvi-evolution')">
        <Line :data="chartData" :options="chartOptions"/>
      </div>
      <div v-else class="chart-placeholder">
        <i class="pi pi-globe text-5xl" aria-hidden="true"/>
        <p v-if="loading">{{ t('common.loading') }}</p>
        <p v-else-if="error" role="alert">{{ t('crop-health.errors.load-observations') }}</p>
        <p v-else>{{ t('field-management.dashboard.ndvi-pending') }}</p>
        <pv-button outlined icon="pi pi-sun" :label="t('option.crop-health')" @click="router.push('/crop-health/monitoring')"/>
      </div>
    </template>
  </pv-card>
</template>

<style scoped>
.ndvi-chart {
  position: relative;
  height: 240px;
  padding-top: 16px;
}

.chart-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 240px;
  color: var(--sa-on-surface-variant);
  text-align: center;
}
</style>
