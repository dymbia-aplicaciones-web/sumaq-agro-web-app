import { computed, reactive, ref, watch } from "vue";
import { HarvestCertificationApi } from "../infrastructure/harvest-certification-api.js";
import { ProfilesApi } from "../../profiles/infrastructure/profiles-api.js";
import { apiError } from "../../shared/infrastructure/api-error.js";

/** Coordinates the batch workbench workflow against the C# API. */
export function useBatchWorkbench(props, t, emit = () => {}) {
  const api = new HarvestCertificationApi();
  const batches = ref([]);
  const cooperativeId = ref(null);
  const selected = ref(null);
  const busy = ref(false);
  const error = ref("");
  const certificate = ref(null);
  const lookup = ref("");
  const confirmRevoke = ref(false);
  const operation = ref("register");
  let revision = 0;
  const schemas = {
    register: ["batchCode", "memberId", "plotId", "cropType", "harvestedOn"],
    weight: ["grossWeightKg", "tareKg"],
    sample: ["sampleIdentifier", "sampleWeightKg"],
    "potato-calibers": [
      "firstPercentage",
      "secondPercentage",
      "thirdPercentage",
      "pestDamagePercentage",
    ],
    "coffee-cupping": [
      "aroma",
      "flavor",
      "acidity",
      "body",
      "totalScore",
      "fermentDefect",
    ],
    issue: ["certificateNumber"],
  };
  const form = reactive({});
  const fields = computed(() => schemas[operation.value]);
  const textFields = ["batchCode", "sampleIdentifier", "certificateNumber"];
  const labels = (field) => t("integration.batchFields." + field);
  watch(operation, () => {
    Object.keys(form).forEach((key) => delete form[key]);
    error.value = "";
  });
  const chosen = computed(() =>
    batches.value.find((x) => x.id === selected.value),
  );
  const operations = computed(() => [
    "register",
    ...(chosen.value?.status === "PENDING"
      ? [
          chosen.value.netWeightKg == null
            ? "weight"
            : !chosen.value.sampleIdentifier
              ? "sample"
              : chosen.value.cropType === "ANDEAN_POTATO"
                ? "potato-calibers"
                : "coffee-cupping",
        ]
      : chosen.value?.status === "GRADED"
        ? ["issue"]
        : []),
  ]);
  async function reload() {
    const request = ++revision;
    error.value = "";
    try {
      const org = await new ProfilesApi().getCooperativeByDirector(
        props.userId,
      );
      if (request !== revision) return;
      cooperativeId.value = org?.id ?? null;
      if (!org) return;
      const { data } = await api.getBatchesByCooperative(org.id);
      if (request === revision) batches.value = data;
    } catch (e) {
      if (request === revision)
        error.value = apiError(e, t("integration.loadError")).message;
    }
  }
  watch(
    () => props.userId,
    () => {
      batches.value = [];
      selected.value = null;
      certificate.value = null;
      void reload();
    },
    { immediate: true },
  );
  async function submit() {
    if (busy.value || !cooperativeId.value) return;
    busy.value = true;
    error.value = "";
    const current = operation.value;
    try {
      const payload = Object.fromEntries(
        fields.value.map((field) => [field, form[field]]),
      );
      if (current === "register") {
        if (
          !props.members.some(
            (m) =>
              m.id === payload.memberId &&
              m.plots.some((p) => p.id === payload.plotId),
          )
        )
          throw new Error(t("integration.invalidMemberPlot"));
        await api.createBatch({
          ...payload,
          cooperativeId: cooperativeId.value,
        });
      } else if (current === "issue") {
        const { data } = await api.createCertificate({
          certificateNumber: payload.certificateNumber,
          harvestBatchId: selected.value,
          issuedByUserId: props.userId,
        });
        certificate.value = data;
      } else {
        if (!chosen.value || !operations.value.includes(current)) return;
        if (current === "weight" && payload.grossWeightKg <= payload.tareKg)
          throw new Error(t("integration.invalidWeight"));
        if (
          current === "potato-calibers" &&
          Math.abs(
            payload.firstPercentage +
              payload.secondPercentage +
              payload.thirdPercentage -
              100,
          ) > 0.01
        )
          throw new Error(t("integration.invalidPercentages"));
        if (current === "coffee-cupping")
          payload.fermentDefect = !!payload.fermentDefect;
        await api.recordEvaluationStep(selected.value, current, payload);
      }
      await reload();
      emit("changed");
      operation.value = "register";
    } catch (e) {
      error.value = e.response
        ? apiError(e, t("integration.saveError")).message
        : e.message;
    } finally {
      busy.value = false;
    }
  }
  async function find() {
    if (busy.value || !lookup.value.trim()) return;
    busy.value = true;
    error.value = "";
    certificate.value = null;
    confirmRevoke.value = false;
    try {
      certificate.value = await api.findCertificate(lookup.value.trim());
    } catch (e) {
      error.value = apiError(e, t("integration.loadError")).message;
    } finally {
      busy.value = false;
    }
  }
  async function revoke() {
    if (busy.value || !certificate.value || !confirmRevoke.value) return;
    busy.value = true;
    error.value = "";
    try {
      certificate.value = await api.revokeCertificate(certificate.value.id);
      emit("changed");
      confirmRevoke.value = false;
    } catch (e) {
      error.value = apiError(e, t("integration.saveError")).message;
    } finally {
      busy.value = false;
    }
  }
  return {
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
  };
}
