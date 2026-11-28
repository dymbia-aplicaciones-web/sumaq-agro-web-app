import { ref, watch } from "vue";
import { CropHealthApi } from "../../../infrastructure/crop-api.js";
import { apiError } from "../../../../shared/infrastructure/api-error.js";

/** Coordinates the regional bulletins workflow against the C# API. */
export function useRegionalBulletins(props, t, emit = () => {}) {
  const api = new CropHealthApi();
  const items = ref([]);
  const title = ref("");
  const content = ref("");
  const loading = ref(false);
  const busy = ref(false);
  const error = ref("");
  let revision = 0;
  watch(
    () => props.region,
    async (region) => {
      const request = ++revision;
      items.value = [];
      error.value = "";
      title.value = "";
      content.value = "";
      if (!region) return;
      loading.value = true;
      try {
        const data = await api.getBulletinsByRegion(region);
        if (request === revision) items.value = data;
      } catch (e) {
        if (request === revision)
          error.value = apiError(e, t("integration.loadError")).message;
      } finally {
        if (request === revision) loading.value = false;
      }
    },
    { immediate: true },
  );
  async function publish() {
    if (
      busy.value ||
      !title.value.trim() ||
      !content.value.trim() ||
      !props.agronomistId
    )
      return;
    const request = revision;
    busy.value = true;
    error.value = "";
    try {
      const data = await api.publishBulletin({
        agronomistId: props.agronomistId,
        region: props.region,
        title: title.value,
        content: content.value,
      });
      if (request === revision) {
        items.value = [data, ...items.value];
        title.value = "";
        content.value = "";
      }
    } catch (e) {
      if (request === revision)
        error.value = apiError(e, t("integration.saveError")).message;
    } finally {
      busy.value = false;
    }
  }
  return { items, title, content, loading, busy, error, publish };
}
