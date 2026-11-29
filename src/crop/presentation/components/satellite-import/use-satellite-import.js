import { ref, watch } from "vue";
import { CropHealthApi } from "../../../infrastructure/crop-api.js";
import { apiError } from "../../../../shared/infrastructure/api-error.js";

/** Coordinates the satellite import workflow against the C# API. */
export function useSatelliteImport(props, t, emit = () => {}) {
  const start = ref("");
  const end = ref("");
  const busy = ref(false);
  const error = ref("");
  let revision = 0;
  watch(
    () => props.plotId,
    () => {
      revision++;
      error.value = "";
    },
  );
  async function run(latest = false) {
    if (busy.value || (!latest && (!start.value || !end.value))) return;
    if (!latest && start.value > end.value) {
      error.value = t("integration.invalidDates");
      return;
    }
    const request = revision;
    busy.value = true;
    error.value = "";
    try {
      const api = new CropHealthApi();
      const observation = latest ? await api.importLatestObservation(props.plotId) : await api.importObservation(
        props.plotId,
        new Date(start.value + "T00:00:00Z").toISOString(),
        new Date(end.value + "T23:59:59Z").toISOString(),
      );
      if (request === revision) emit("imported", observation);
    } catch (e) {
      if (request === revision)
        error.value = apiError(e, t("integration.loadError")).message;
    } finally {
      busy.value = false;
    }
  }
  return { start, end, busy, error, run };
}
