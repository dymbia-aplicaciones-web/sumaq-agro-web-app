<script setup>
import { ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useI18n } from "vue-i18n";
import { SubscriptionsApi } from "../../infrastructure/subscriptions-api.js";
import { apiError } from "../../../shared/infrastructure/api-error.js";
import { paymentCheckoutAvailable } from "../../infrastructure/payment-checkout.js";
import useIamStore from "../../../iam/application/iam.store.js";
import useSubscriptionsStore from "../../application/subscriptions.store.js";
const { t } = useI18n();
const route = useRoute();
const store = useSubscriptionsStore();
const iam = useIamStore();
const result = ref(null);
const busy = ref(false);
const error = ref("");
let revision = 0;
watch(
  () => route.query.payment_id ?? route.query.collection_id,
  async (id) => {
    const request = ++revision;
    result.value = null;
    error.value = "";
    if (!paymentCheckoutAvailable) {
      error.value = t("integration.paymentPending");
      return;
    }
    if (typeof id !== "string" || !/^\d+$/.test(id)) {
      error.value = t("integration.invalidPayment");
      return;
    }
    busy.value = true;
    try {
      const payment = await new SubscriptionsApi().confirmPayment(id);
      if (request === revision) {
        result.value = payment;
        await store.loadMySubscription(iam.currentUserId);
      }
    } catch (e) {
      if (request === revision)
        error.value = apiError(e, t("integration.loadError")).message;
    } finally {
      if (request === revision) busy.value = false;
    }
  },
  { immediate: true },
);
</script>
<template>
  <main class="page">
    <h1>{{ t("integration.paymentResult") }}</h1>
    <pv-progress-bar v-if="busy" mode="indeterminate" style="height: 4px" />
    <pv-message v-if="error" severity="warn">{{ error }}</pv-message><pv-card
      v-if="result"
      ><template #title>{{ result.status }}</template
      ><template #content>{{ result.transactionToken }}</template></pv-card
    >
    <router-link :to="{ name: 'subscriptions-billing' }">{{
      t("subscriptions.billing.title")
    }}</router-link>
  </main>
</template>
