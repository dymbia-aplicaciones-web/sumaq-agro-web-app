<script setup>
import { useI18n } from "vue-i18n";
import { useRegionalBulletins } from "../../application/use-regional-bulletins.js";
const props = defineProps({
  region: { type: String, default: "" },
  agronomistId: { type: Number, default: null },
});
const emit = defineEmits(["changed", "imported"]);
const { t } = useI18n();
const { items, title, content, loading, busy, error, publish } =
  useRegionalBulletins(props, t, emit);
</script>
<template>
  <section class="bulletins">
    <h2>{{ t("integration.bulletins") }}</h2>
    <pv-progress-bar v-if="loading" mode="indeterminate" style="height: 4px" />
    <pv-message v-if="error" severity="error">{{ error }}</pv-message>
    <p v-if="!loading && !error && !items.length">
      {{ t("integration.noBulletins") }}
    </p>
    <pv-card v-for="item in items" :key="item.id"
      ><template #title>{{ item.title }}</template
      ><template #subtitle
        >{{ item.region }} · {{ item.publishedAt?.slice(0, 10) }}</template
      ><template #content
        ><p class="bulletin-content">{{ item.content }}</p></template
      ></pv-card
    >
    <form
      v-if="agronomistId && region"
      class="bulletin-form"
      @submit.prevent="publish"
    >
      <label for="bulletin-title">{{
        t("integration.title")
      }}</label><pv-input-text
        id="bulletin-title"
        v-model="title"
        required
        :disabled="busy"
      />
      <label for="bulletin-content">{{
        t("integration.content")
      }}</label><pv-textarea
        id="bulletin-content"
        v-model="content"
        required
        rows="4"
        :disabled="busy"
      />
      <pv-button
        type="submit"
        icon="pi pi-send"
        :label="t('integration.publish')"
        :loading="busy"
        :disabled="!title.trim() || !content.trim()"
      />
    </form>
  </section>
</template>
<style scoped>
.bulletins,
.bulletin-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.bulletin-content {
  white-space: pre-line;
}
.bulletin-form {
  padding: 20px;
  border: 1px solid var(--sa-outline-variant);
  border-radius: 16px;
}
</style>
