<script setup>
import { useI18n } from "vue-i18n";
import { useSatelliteImport } from "./use-satellite-import.js";
const props = defineProps({ plotId: { type: Number, required: true } });
const emit = defineEmits(["changed", "imported"]);
const { t } = useI18n();
const { start, end, busy, error, run } = useSatelliteImport(props, t, emit);
</script>
<template>
  <form class="import-form" @submit.prevent="run()">
    <label for="sat-start">{{
      t("integration.startDate")
    }}</label><pv-input-text
      id="sat-start"
      v-model="start"
      type="date"
      required
      :disabled="busy"
    />
    <label for="sat-end">{{ t("integration.endDate") }}</label><pv-input-text
      id="sat-end"
      v-model="end"
      type="date"
      required
      :disabled="busy"
    />
    <pv-button
      type="submit"
      icon="pi pi-cloud-download"
      :label="t('integration.importObservations')"
      :loading="busy"
    />
    <pv-button type="button" severity="secondary" :disabled="busy"
      :label="t('integration.importLatestObservation')" @click="run(true)" />
    <pv-message v-if="error" severity="error">{{ error }}</pv-message>
  </form>
</template>
<style scoped>
.import-form {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--sa-outline-variant);
  border-radius: 16px;
}
@media (max-width: 640px) {
  .import-form {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>
