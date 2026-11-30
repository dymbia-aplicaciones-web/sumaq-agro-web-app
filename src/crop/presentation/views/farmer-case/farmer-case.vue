<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import useCropHealthStore from "../../../application/crop.store.js";
import { formatDate } from "../../../../shared/presentation/format.js";
import PageHeader from "../../../../shared/presentation/components/page-header.vue";
const store = useCropHealthStore();
const route = useRoute();
const { t, locale } = useI18n();
const confirming = ref(null);
const dateTime = value => formatDate(value, locale.value, {
  dateStyle: "medium", timeStyle: "short", timeZone: "America/Lima",
});
function reload() {
  if (store.scopeError) store.retryScope();
  else store.loadClinicalData();
}
const id = computed(() => Number(route.params.id));
const report = computed(() => store.pestReports.find((x) => x.id === id.value));
const inspections = computed(() =>
  store.inspections.filter((x) => x.reportId === id.value),
);
const prescriptions = computed(() =>
  store.prescriptions.filter((x) => x.reportId === id.value),
);
watch(
  [id, () => store.scopeReady],
  () => {
    confirming.value = null;
    store.clearError();
    if (store.scopeReady) store.loadClinicalData();
  },
  { immediate: true },
);
function apply(item) {
  if (store.saving || confirming.value !== item.id || !store.canApplyPrescription(item)) return;
  store.applyPrescription(item.id, () => {
    if (id.value === item.reportId) confirming.value = null;
  });
}
</script>
<template>
  <div class="page">
    <page-header
      :title="t('crop-health.case.title')"
      :breadcrumbs="[
        { label: 'option.diagnosis-inbox', link: '/crop-health/inbox' },
      ]"
    />
    <pv-progress-bar
      v-if="store.clinicalLoading || store.saving"
      mode="indeterminate"
      style="height: 4px"
      :aria-label="t('common.loading')"
    />
    <div v-if="store.clinicalError">
      <pv-message severity="error">{{ t(store.clinicalError) }}</pv-message>
      <pv-button text :label="t('common.retry')" @click="reload"/>
    </div>
    <pv-message v-if="store.writeError" severity="error">{{ t(store.writeError) }}</pv-message>
    <pv-message
      v-if="!store.clinicalLoading && !store.clinicalError && !report"
      severity="info"
      >{{ t("integration.caseUnavailable") }}</pv-message
    >
    <template v-if="!store.clinicalLoading && !store.clinicalError && report"
      ><pv-card
        ><template #title>{{ store.reportLabel(report.id) }}</template
        ><template #content
          ><pv-tag :value="t('crop-health.report-statuses.' + report.status)" />
          <p>{{ t('crop-health.advisor.producer') }}: {{ store.producerName(report.reporterId) }}</p>
          <p>{{ report.description }}</p>
          <p>{{ t('crop-health.form-severity') }}: {{ t('crop-health.severities.' + report.severity) }}</p>
          <a v-if="report.photo" :href="report.photo" target="_blank" rel="noopener noreferrer">{{ t('crop-health.view-photo') }}</a>
          <nav class="flex flex-wrap gap-3 mt-3">
            <router-link v-if="store.canSchedule && report.status === 'PENDING'"
                         :to="{ name: 'crop-health-case-inspections', params: { reportId: report.id } }">
              {{ t('crop-health.inspections-title') }}
            </router-link>
            <router-link v-if="store.canPrescribe && report.status === 'INSPECTED'"
                         :to="{ name: 'crop-health-case-prescription', params: { reportId: report.id } }">
              {{ t('crop-health.btn-prescribe') }}
            </router-link>
          </nav></template
      ></pv-card>
      <h2>{{ t("option.field-inspections") }}</h2>
      <pv-card v-for="item in inspections" :key="item.id"
        ><template #content
          ><p>{{ dateTime(item.scheduledAt) }} · {{ t('crop-health.inspection-statuses.' + item.status) }}</p>
          <p v-if="item.completedAt">{{ dateTime(item.completedAt) }} · {{ store.advisorName(item.inspectorUserId) }}</p>
          <p>{{ item.notes }}</p></template
        ></pv-card
      >
      <p v-if="!inspections.length">{{ t("integration.noVisits") }}</p>
      <h2>{{ t("option.prescriptions") }}</h2>
      <pv-card v-for="item in prescriptions" :key="item.id"
        ><template #title>{{ item.recommendedProducts }}</template
        ><template #content
          ><p class="instructions">{{ item.dosageInstructions }}</p>
          <p>{{ formatDate(item.applicationDate, locale) }} · {{ store.advisorName(item.agronomistId) }}</p>
          <p v-if="item.appliedAt">{{ t('crop-health.applied-at') }}: {{ dateTime(item.appliedAt) }}</p>
          <pv-tag
            v-if="item.status === 'APPLIED'"
            :value="t('integration.applied')"
            severity="success"
          />
          <template v-else-if="store.canApplyPrescription(item)"
            ><pv-button
              v-if="confirming !== item.id"
              :label="t('integration.confirmApplication')"
              :disabled="store.saving" @click="confirming = item.id" /><template v-else
              ><pv-message severity="warn">{{
                t("integration.confirmTreatment")
              }}</pv-message
              ><pv-button
                :label="t('integration.confirmApplication')"
                :loading="store.saving"
                @click="apply(item)" /><pv-button
                text
                :disabled="store.saving"
                :label="t('common.cancel')"
                @click="confirming = null" /></template
          ></template> </template
      ></pv-card>
      <p v-if="!prescriptions.length">
        {{ t("crop-health.no-prescriptions") }}
      </p></template
    >
  </div>
</template>
<style scoped>
.instructions {
  white-space: pre-line;
}
</style>
