import { ref, watch } from "vue";
import { ProfilesApi } from "../infrastructure/profiles-api.js";
import { apiError } from "../../shared/infrastructure/api-error.js";

/** Coordinates the technical team workflow against the C# API. */
export function useTechnicalTeam(props, t, emit = () => {}) {
  const api = new ProfilesApi();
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
      assignments.value = [];
      sent.value = [];
      error.value = "";
      if (!id) return;
      loading.value = true;
      try {
        const data = await api.getAssignmentsByCooperative(id);
        if (request === revision) assignments.value = data;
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
        sent.value = [item, ...sent.value];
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
  };
}
