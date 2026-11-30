<script setup>
import { useI18n } from "vue-i18n";
import { useTechnicalTeam } from "../../application/use-technical-team.js";
const props = defineProps({ cooperativeId: { type: Number, default: null } });
const emit = defineEmits(["changed", "imported"]);
const { t } = useI18n();
const {
  email,
  plots, advisors, assignments,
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
          <pv-column :header="t('integration.plotChoice')"><template #body="{data}">{{ plots.find(p => p.id === data.plotId)?.label ?? '—' }}</template></pv-column>
          <pv-column :header="t('integration.advisorChoice')"><template #body="{data}">{{ advisors.find(a => a.agronomistUserId === data.agronomistUserId)?.email ?? '—' }}</template></pv-column>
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
          <label for="team-plot">{{ t('integration.plotChoice') }}</label>
          <pv-select input-id="team-plot" v-model="plotId" :options="plots" option-label="label" option-value="id" filter :placeholder="t('integration.plotChoice')" :disabled="busy || !!editing" />
          <label for="team-advisor">{{ t('integration.advisorChoice') }}</label>
          <pv-select input-id="team-advisor" v-model="advisorId" :options="advisors" option-label="email" option-value="agronomistUserId" filter :placeholder="t('integration.advisorChoice')" :disabled="busy" />
          <span v-if="!loading && !error && !plots.length">{{ t('integration.needMemberPlots') }}</span>
          <span v-if="!loading && !error && !advisors.length">{{ t('integration.needAdvisor') }}</span>
          <pv-button
            type="submit"
            :loading="busy"
            :disabled="!plotId || !advisorId || loading"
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
