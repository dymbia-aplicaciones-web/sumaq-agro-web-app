<script setup>
/**
 * Card with an icon and a short message: errors, empty lists or limits
 * (Angular `MessageCard`). Buttons go in the `actions` slot.
 */
defineProps({
  /** PrimeIcons class shown before the message. */
  icon: { type: String, default: 'pi pi-info-circle' },
  /** Message, already translated. */
  message: { type: String, required: true },
  /** `true` for errors, so screen readers announce the message. */
  alert: { type: Boolean, default: false }
});
</script>

<template>
  <pv-card class="message-card sa-card" :class="{ 'message-card--alert': alert }" :role="alert ? 'alert' : undefined">
    <template #content>
      <div class="message-body">
        <i :class="icon" class="message-icon" aria-hidden="true"/>
        <span>{{ message }}</span>
      </div>
    </template>
    <template v-if="$slots.actions" #footer>
      <div class="message-actions">
        <slot name="actions"/>
      </div>
    </template>
  </pv-card>
</template>

<style scoped>
.message-card {
  --p-card-body-padding: clamp(16px, 2vw, 24px);
  --p-card-body-gap: 12px;
}

.message-body, .message-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.message-body { overflow-wrap: anywhere; }
.message-actions { justify-content: flex-end; flex-wrap: wrap; }

.message-icon {
  display: grid;
  flex: 0 0 36px;
  place-items: center;
  height: 36px;
  border-radius: var(--sa-radius-control);
  background: var(--sa-secondary-container);
  color: var(--sa-primary);
}

.message-card--alert {
  --p-card-color: var(--sa-error);
}

.message-card--alert .message-icon {
  background: var(--sa-error-container);
  color: var(--sa-on-error-container);
}

@media (max-width: 479px) {
  .message-actions > :deep(.p-button) { width: 100%; }
}
</style>
