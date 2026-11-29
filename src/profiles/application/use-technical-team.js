import { FarmingApi } from '../../farming/infrastructure/farming-api.js';
import { computed, ref, watch } from "vue";
import { ProfilesApi } from "../infrastructure/profiles-api.js";
import { apiError } from "../../shared/infrastructure/api-error.js";

/** Coordinates the technical team workflow against the C# API. */
export function useTechnicalTeam(props, t, emit = () => {}) {
  const api = new ProfilesApi();
  const farming = new FarmingApi();
  const plots = ref([]);
  const advisors = computed(() => sent.value.filter(item => item.agronomistUserId && item.status?.toUpperCase() === "ACCEPTED"));
  const email = ref("");
  const assignments = ref([]);
  const sent = ref([]);
  const busy = ref(false);
  const loading = ref(false);
  const error = ref("");
  const plotId = ref(null);
  const advisorId = ref(null);
  const editing = ref(null);
  let revision = 0;
  watch(
    () => props.cooperativeId,
    async (id) => {
      const request = ++revision;
      plots.value = [];
      plotId.value = advisorId.value = editing.value = null;
      assignments.value = [];
      sent.value = [];
      error.value = "";
      if (!id) return;
      loading.value = true;
      try {
        const [data, invitations, members] = await Promise.all([
          api.getAssignmentsByCooperative(id), api.getInvitations(id), api.getCooperativeMembers(id),
        ]);
        if (request !== revision) return;
        assignments.value = data;
        sent.value = invitations;
        const options = await Promise.all(members.filter(m => m.active && m.userId).map(async member =>
          (await farming.getPlotsByOwner(member.userId)).map(plot => ({
            id: plot.id, label: [plot.name, member.fullName].filter(Boolean).join(" · "),
          }))
        ));
        if (request === revision) plots.value = options.flat();
      } catch (e) {
        if (request === revision)
          error.value = apiError(e, t("integration.loadError")).message;
      } finally {
        if (request === revision) loading.value = false;
      }
    },
    { immediate: true },
  );
  async function invite() {
    if (
      busy.value ||
      !props.cooperativeId ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
    )
      return;
    const request = revision;
    busy.value = true;
    error.value = "";
    try {
      const item = await api.inviteAgronomist(props.cooperativeId, email.value);
      if (request === revision) {
        sent.value = [item, ...sent.value.filter(existing => existing.id !== item.id)];
        email.value = "";
      }
    } catch (e) {
      if (request === revision)
        error.value = apiError(e, t("integration.saveError")).message;
    } finally {
      busy.value = false;
    }
  }
  async function assign() {
    if (
      busy.value ||
      !props.cooperativeId ||
      !Number.isSafeInteger(advisorId.value) ||
      advisorId.value < 1 ||
      (!editing.value &&
        (!Number.isSafeInteger(plotId.value) || plotId.value < 1))
    )
      return;
    busy.value = true;
    error.value = "";
    const request = revision;
    try {
      const { data } = editing.value
        ? await api.http.put(`/agronomist-assignments/${editing.value}`, {
            agronomistUserId: advisorId.value,
          })
        : await api.http.post("/agronomist-assignments", {
            cooperativeId: props.cooperativeId,
            plotId: plotId.value,
            agronomistUserId: advisorId.value,
          });
      if (request === revision) {
        assignments.value = [
          ...assignments.value.filter((x) => x.id !== data.id),
          data,
        ];
        editing.value = null;
        plotId.value = null;
        advisorId.value = null;
      }
    } catch (e) {
      if (request === revision)
        error.value = apiError(e, t("integration.saveError")).message;
    } finally {
      busy.value = false;
    }
  }
  return {
    plots, advisors, email,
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
  };
}
