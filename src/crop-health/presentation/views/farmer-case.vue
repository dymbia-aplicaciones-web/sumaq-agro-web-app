<script setup>
import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import useCropHealthStore from "../../application/crop-health.store.js";
import { CropHealthApi } from "../../infrastructure/crop-health-api.js";
import { apiError } from "../../../shared/infrastructure/api-error.js";
import PageHeader from "../../../shared/presentation/components/page-header.vue";
const store = useCropHealthStore();
const route = useRoute();
const { t } = useI18n();
const confirming = ref(null);
const busy = ref(false);
const error = ref("");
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
    error.value = "";
    if (store.scopeReady) store.loadClinicalData();
  },
  { immediate: true },
);
async function apply(item) {
  if (busy.value || confirming.value !== item.id || !store.canReport) return;
  busy.value = true;
  error.value = "";
  try {
    await new CropHealthApi().applyPrescription(item.id);
    confirming.value = null;
    store.loadClinicalData();
  } catch (e) {
    error.value = apiError(e, t("integration.saveError")).message;
  } finally {
    busy.value = false;
  }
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
      v-if="store.clinicalLoading || store.scopeLoading"
      mode="indeterminate"
      style="height: 4px"
    />
    <pv-message v-if="store.clinicalError || error" severity="error">{{
      error || t(store.clinicalError)
    }}</pv-message>
    <pv-message
      v-else-if="!store.clinicalLoading && !store.scopeLoading && !report"
      severity="info"
      >{{ t("integration.caseUnavailable") }}</pv-message
    >
    <template v-if="report"
      ><pv-card
        ><template #title>{{ store.reportLabel(report.id) }}</template
        ><template #content
          ><p>{{ report.description }}</p>
          <pv-tag :value="report.status" /></template
      ></pv-card>
      <h2>{{ t("option.field-inspections") }}</h2>
      <pv-card v-for="item in inspections" :key="item.id"
        ><template #content
          ><p>{{ item.scheduledAt }} · {{ item.status }}</p>
          <p>{{ item.notes }}</p></template
        ></pv-card
      >
      <p v-if="!inspections.length">{{ t("integration.noVisits") }}</p>
      <h2>{{ t("option.prescriptions") }}</h2>
      <pv-card v-for="item in prescriptions" :key="item.id"
        ><template #title>{{ item.recommendedProducts }}</template
        ><template #content
          ><p class="instructions">{{ item.dosageInstructions }}</p>
          <p>{{ item.applicationDate }}</p>
          <pv-tag
            v-if="item.status === 'APPLIED'"
            :value="t('integration.applied')"
            severity="success"
          />
          <template v-else-if="store.canReport"
            ><pv-button
              v-if="confirming !== item.id"
              :label="t('integration.confirmApplication')"
              @click="confirming = item.id" /><template v-else
              ><pv-message severity="warn">{{
                t("integration.confirmTreatment")
              }}</pv-message
              ><pv-button
                :label="t('integration.confirmApplication')"
                :loading="busy"
                @click="apply(item)" /><pv-button
                text
                :disabled="busy"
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
