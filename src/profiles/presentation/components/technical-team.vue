<script setup>
import { useI18n } from "vue-i18n";
import { useTechnicalTeam } from "../../application/use-technical-team.js";
const props = defineProps({ cooperativeId: { type: Number, default: null } });
const emit = defineEmits(["changed", "imported"]);
const { t } = useI18n();
const {
  email,
  assignments,
  sent,
  busy,
  loading,
  error,
  plotId,
  advisorId,
  editing,
  invite,
  assign,
} = useTechnicalTeam(props, t, emit);
</script>
<template>
  <pv-card
    ><template #title>{{ t("integration.technicalTeam") }}</template
    ><template #content>
      <pv-message v-if="!cooperativeId" severity="info">{{
        t("integration.registerCooperative")
      }}</pv-message>
      <template v-else>
        <form class="team-form" @submit.prevent="invite">
          <label for="team-email">{{ t("integration.invitationEmail") }}</label>
          <pv-input-text
            id="team-email"
            v-model="email"
            type="email"
            required
            :disabled="busy"
          />
          <pv-button
            type="submit"
            icon="pi pi-envelope"
            :label="t('integration.invite')"
            :loading="busy"
          />
        </form>
        <pv-message severity="info">{{
          t("integration.invitationHistory")
        }}</pv-message>
        <p v-for="item in sent" :key="item.id">
          {{ item.email }} · {{ item.status }}
        </p>
        <h3>{{ t("integration.assignments") }}</h3>
        <pv-progress-bar
          v-if="loading"
          mode="indeterminate"
          style="height: 4px"
        />
        <pv-data-table
          :value="assignments"
          data-key="id"
          responsive-layout="scroll"
        >
          <pv-column field="plotId" :header="t('integration.plotId')" />
          <pv-column
            field="agronomistUserId"
            :header="t('integration.advisorId')"
          />
          <pv-column field="assignedAt" :header="t('integration.assignedAt')" />
          <pv-column
            ><template #body="{ data }"
              ><pv-button
                outlined
                :disabled="busy"
                :label="t('integration.reassign')"
                @click="
                  editing = data.id;
                  plotId = data.plotId;
                  advisorId = data.agronomistUserId;
                " /></template
          ></pv-column>
          <template #empty>{{ t("integration.noAssignments") }}</template>
        </pv-data-table>
        <form class="team-form" @submit.prevent="assign">
          <label for="team-plot">{{
            t("integration.plotId")
          }}</label><pv-input-number
            input-id="team-plot"
            v-model="plotId"
            :min="1"
            :disabled="busy || !!editing"
          />
          <label for="team-advisor">{{
            t("integration.advisorId")
          }}</label><pv-input-number
            input-id="team-advisor"
            v-model="advisorId"
            :min="1"
            :disabled="busy"
          />
          <pv-button
            type="submit"
            :loading="busy"
            :label="t(editing ? 'integration.reassign' : 'integration.assign')"
          />
          <pv-button
            v-if="editing"
            text
            :label="t('common.cancel')"
            @click="
              editing = null;
              plotId = null;
              advisorId = null;
            "
          />
        </form>
      </template>
      <pv-message v-if="error" severity="error" role="alert">{{
        error
      }}</pv-message>
    </template></pv-card
  >
</template>
<style scoped>
.team-form {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-block: 20px;
}
.team-form label {
  font-weight: 600;
}
@media (max-width: 640px) {
  .team-form {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
