<script setup>
import {ref,watch} from "vue";
import {useI18n} from "vue-i18n";
import useCropHealthStore from "../../../application/crop.store.js";
import PageHeader from "../../../../shared/presentation/components/page-header.vue";
import MessageCard from "../../../../shared/presentation/components/message-card.vue";
import {formatDate} from "../../../../shared/presentation/format.js";

/** History of technical prescriptions (Angular `PrescriptionsView`). */
const store = useCropHealthStore();
const { t, locale } = useI18n();
const confirming = ref(null);

function apply(prescription) {
  if (confirming.value !== prescription.id || store.saving) return;
  store.applyPrescription(prescription.id, () => confirming.value = null);
}

watch(() => store.scopeReady, ready => {
  confirming.value = null;
  store.clearError();
  if (ready) store.loadClinicalData();
}, { immediate: true });
</script>

<template>
  <div class="page">
    <page-header :breadcrumbs="[{ label: 'option.diagnosis-inbox', link: '/crop-health/inbox' }, {label: 'crop-health.history-title'}]" :title="t('crop-health.history-title')"/>
    <p v-if="store.writeError" class="sa-error m-0" role="alert">{{ t(store.writeError) }}</p>
    <pv-progress-bar v-if="store.clinicalLoading || store.saving" mode="indeterminate" style="height: 4px" :aria-label="t('common.loading')"/>
    <message-card v-if="store.clinicalError" icon="pi pi-times-circle" :message="t(store.clinicalError)" alert/>

    <div v-if="!store.clinicalLoading && !store.clinicalError" class="flex flex-column gap-3">
      <pv-card v-for="prescription in store.prescriptions" :key="prescription.id" class="sa-card">
        <template #title>{{ prescription.recommendedProducts }}</template>
        <template #subtitle>{{ store.reportLabel(prescription.reportId) }} · {{ store.advisorName(prescription.agronomistId) }}</template>
        <template #content>
          <p>{{ t('crop-health.application-date') }}: {{ formatDate(prescription.applicationDate, locale) }}</p>
          <p class="instructions">{{ prescription.dosageInstructions }}</p>
          <template v-if="prescription.status === 'APPLIED'">
            <pv-tag :value="t('integration.applied')" severity="success"/>
            <p v-if="prescription.appliedAt">{{ t('crop-health.applied-at') }}: {{ formatDate(prescription.appliedAt, locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Lima' }) }}</p>
          </template>
          <template v-else-if="store.canApplyPrescription(prescription)">
            <template v-if="confirming === prescription.id">
              <pv-message severity="warn">{{ t('integration.confirmTreatment') }}</pv-message>
              <pv-button :label="t('integration.confirmApplication')" :loading="store.saving" @click="apply(prescription)"/>
              <pv-button text :label="t('common.cancel')" :disabled="store.saving" @click="confirming = null"/>
            </template>
            <pv-button v-else :label="t('integration.confirmApplication')" :disabled="store.saving" @click="confirming = prescription.id"/>
          </template>
        </template>
      </pv-card>
      <message-card v-if="store.prescriptions.length === 0" icon="pi pi-file-edit" :message="t('crop-health.no-prescriptions')"/>
    </div>
  </div>
</template>

<style scoped>
.instructions {
  white-space: pre-line;
}
.page :deep(.p-card) { background: var(--sa-surface-container-low); }
.page :deep(.p-card-title) { font-size: 1.35rem; font-weight: 500; }
.page :deep(.p-card-subtitle) { color: inherit; font-weight: 600; }
</style>
