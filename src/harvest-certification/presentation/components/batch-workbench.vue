<script setup>
import { useI18n } from "vue-i18n";
import { useBatchWorkbench } from "../../application/use-batch-workbench.js";
const props = defineProps({
  userId: { type: Number, required: true },
  members: { type: Array, default: () => [] },
});
const emit = defineEmits(["changed", "imported"]);
const { t } = useI18n();
const {
  batches,
  cooperativeId,
  selected,
  busy,
  error,
  certificate,
  lookup,
  confirmRevoke,
  operation,
  form,
  fields,
  textFields,
  labels,
  operations,
  chosen,
  reload,
  submit,
  find,
  revoke,
} = useBatchWorkbench(props, t, emit);
</script>
<template>
  <pv-card
    ><template #title>{{ t("integration.batchWorkspace") }}</template
    ><template #content>
      <pv-message v-if="error" severity="error">{{ error }}</pv-message>
      <pv-message v-if="!cooperativeId" severity="info">{{
        t("integration.registerCooperative")
      }}</pv-message>
      <template v-else>
        <pv-data-table :value="batches" data-key="id" paginator :rows="5"
          ><pv-column
            field="batchCode"
            :header="t('integration.batchFields.batchCode')"
          /><pv-column
            field="status"
            :header="t('integration.status')"
          /><pv-column
            field="netWeightKg"
            :header="t('integration.netWeight')"
          /><pv-column
            ><template #body="{ data }"
              ><pv-button
                text
                :label="t('integration.select')"
                :disabled="busy"
                @click="
                  selected = data.id;
                  operation = 'register';
                " /></template></pv-column
          ><template #empty>{{
            t("integration.noBatches")
          }}</template></pv-data-table
        >
        <label for="batch-operation">{{
          t("integration.operation")
        }}</label><pv-select
          input-id="batch-operation"
          v-model="operation"
          :options="
            operations.map((value) => ({
              value,
              label: t('integration.operations.' + value),
            }))
          "
          option-value="value"
          option-label="label"
          :disabled="busy"
        />
        <form class="batch-form" @submit.prevent="submit">
          <template v-for="field in fields" :key="field"
            ><label :for="'batch-' + field">{{ labels(field) }}</label>
            <pv-select
              v-if="field === 'memberId'"
              v-model="form[field]"
              :input-id="'batch-' + field"
              :options="members"
              option-label="name"
              option-value="id"
              :disabled="busy"
            />
            <pv-select
              v-else-if="field === 'plotId'"
              v-model="form[field]"
              :input-id="'batch-' + field"
              :options="
                members.find((m) => m.id === form.memberId)?.plots ?? []
              "
              option-label="name"
              option-value="id"
              :disabled="busy"
            />
            <pv-select
              v-else-if="field === 'cropType'"
              v-model="form[field]"
              :input-id="'batch-' + field"
              :options="['ANDEAN_POTATO', 'SPECIALTY_COFFEE']"
              :disabled="busy"
            />
            <pv-checkbox
              v-else-if="field === 'fermentDefect'"
              v-model="form[field]"
              :input-id="'batch-' + field"
              binary
              :disabled="busy"
            />
            <pv-input-text
              v-else-if="textFields.includes(field) || field === 'harvestedOn'"
              :id="'batch-' + field"
              v-model="form[field]"
              :type="field === 'harvestedOn' ? 'date' : 'text'"
              :maxlength="40"
              required
              :disabled="busy"
            />
            <pv-input-number
              v-else
              :input-id="'batch-' + field"
              v-model="form[field]"
              :min="0"
              :max-fraction-digits="3"
              :disabled="busy"
            /> </template
          ><pv-button
            type="submit"
            :label="t('integration.save')"
            :loading="busy"
            :disabled="
              fields.some(
                (f) =>
                  f !== 'fermentDefect' && (form[f] == null || form[f] === ''),
              )
            "
          />
        </form>
        <form class="batch-lookup" @submit.prevent="find">
          <label for="certificate-lookup">{{
            t("integration.batchFields.certificateNumber")
          }}</label><pv-input-text
            id="certificate-lookup"
            v-model="lookup"
            required
            :disabled="busy"
          /><pv-button
            type="submit"
            icon="pi pi-search"
            :label="t('integration.search')"
            :loading="busy"
          />
        </form>
        <pv-card v-if="certificate"
          ><template #title>{{ certificate.certificateNumber }}</template
          ><template #content
            ><p>{{ certificate.status }} · {{ certificate.qualityCategory }}</p>
            <template v-if="certificate.status === 'ACTIVE'"
              ><label
                ><pv-checkbox v-model="confirmRevoke" binary :disabled="busy" />
                {{ t("integration.confirmRevoke") }}</label
              ><pv-button
                severity="danger"
                :label="t('integration.revoke')"
                :disabled="!confirmRevoke || busy"
                @click="revoke" /></template></template
        ></pv-card> </template></template
  ></pv-card>
</template>
<style scoped>
.batch-form {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 14px;
  margin-block: 20px;
  align-items: center;
}
.batch-lookup {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-block: 20px;
}
@media (max-width: 640px) {
  .batch-form {
    grid-template-columns: 1fr;
  }
  .batch-lookup {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
