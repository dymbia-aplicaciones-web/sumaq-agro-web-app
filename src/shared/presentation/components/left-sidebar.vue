<script setup>
import {computed, ref, onMounted, onBeforeUnmount} from "vue";
import {useI18n} from "vue-i18n";
import {useRoute, useRouter} from "vue-router";
import LanguageSwitcher from "./language-switcher.vue";
import {activeNavigationLink, navigationFor} from "./navigation-config.js";
import useIamStore from "../../../iam/application/iam.store.js";
import useLayoutStore from "../../application/layout.store.js";
const logo = import.meta.env.BASE_URL + 'assets/logo-sumaqagro.png';

const online = ref(navigator.onLine);
const updateConnection = () => online.value = navigator.onLine;
onMounted(() => { window.addEventListener('online', updateConnection); window.addEventListener('offline', updateConnection); });
onBeforeUnmount(() => { window.removeEventListener('online', updateConnection); window.removeEventListener('offline', updateConnection); });

const { t } = useI18n();
const router = useRouter();
const route = useRoute();
const iamStore = useIamStore();
const layoutStore = useLayoutStore();

/** Side menu generated from the selected user's experience. */
const sections = computed(() => iamStore.currentRole ? navigationFor(iamStore.currentRole) : []);
const activeLink = computed(() => iamStore.currentRole ? activeNavigationLink(iamStore.currentRole, route.path) : null);
</script>

<template>
  <nav class="sidebar-inner" :aria-label="t('layout.navigation')">
    <router-link class="brand" to="/" @click="layoutStore.closeSidebarOnHandset()">
      <img :src="logo" alt="" width="43" height="43"/>
      <span class="brand-text">
        <span class="brand-name">Sumaq<span class="brand-accent">Agro</span></span>
        <span class="brand-tagline">{{ t('app.tagline') }}</span>
      </span>
    </router-link>

    <template v-for="(section, index) in sections" :key="section.title">
      <div class="menu-section">
        <h3 class="menu-title">{{ t(section.title) }}</h3>
        <router-link
            v-for="option in section.options"
            :key="option.link"
            :to="option.link"
            class="menu-item"
            :class="{ 'menu-item--active': activeLink === option.link }"
            :aria-current="activeLink === option.link ? 'page' : undefined"
            @click="layoutStore.closeSidebarOnHandset()">
          <i :class="option.icon" aria-hidden="true"/>
          <span>{{ t(option.label) }}</span>
        </router-link>
      </div>
      <pv-divider v-if="index < sections.length - 1" class="my-1"/>
    </template>

    <div v-if="!online" class="offline-reference">
      <i class="pi pi-wifi" aria-hidden="true"/>
      <span>{{ t('layout.offline-mode') }}</span>
    </div>

    <div class="sidebar-footer">
      <language-switcher/>
      <pv-button class="sign-out" icon="pi pi-sign-out" :label="t('layout.sign-out')" @click="iamStore.signOut(router)"/>
    </div>
  </nav>
</template>

<style scoped>
.sidebar-inner {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  padding: 16px 12px 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
  padding: 4px 8px 11px;
  border-radius: var(--sa-radius-control);
  color: inherit;
  text-decoration: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-name {
  color: var(--sa-tertiary);
  font-size: 22px;
  line-height: 27px;
  letter-spacing: -0.035em;
  font-weight: 600;
}

.brand-accent {
  color: var(--sa-primary);
}

.brand-tagline {
  color: var(--sa-on-surface-variant);
  font-size: 11px;
  font-weight: 500;
}

.menu-section {
  display: grid;
  gap: 3px;
  padding: 3px 0 5px;
}

.menu-title {
  display: flex;
  align-items: center;
  min-height: 25px;
  margin: 0;
  padding: 0 12px;
  color: var(--sa-on-surface-variant);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.menu-item {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: 11px;
  min-height: 42px;
  padding: 8px 12px;
  border-radius: var(--sa-radius-control);
  color: var(--sa-on-surface-variant);
  text-decoration: none;
  font-size: 13px;
  transition: color var(--sa-feedback-time), background-color var(--sa-feedback-time);
}

.menu-item::before {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background: var(--sa-secondary-container);
  content: '';
  opacity: 0;
  scale: 0.94 1;
  transform-origin: left center;
  transition: opacity var(--sa-feedback-time), scale var(--sa-enter-time) var(--sa-ease-out);
}

.menu-item i {
  flex: 0 0 1.15rem;
  font-size: 1rem;
  text-align: center;
}

.menu-item:hover:not(.menu-item--active) {
  background: var(--sa-surface-container-low);
}

.menu-item--active {
  color: var(--sa-on-secondary-container);
  font-weight: 600;
}

.menu-item--active::before {
  opacity: 1;
  scale: 1;
}

.menu-item--active i {
  color: var(--sa-primary);
}

.offline-reference {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 40px;
  padding: 0 16px;
  color: var(--sa-on-surface-variant);
}

.offline-reference i {
  font-size: 1.1rem;
}

.sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
  padding: 16px 4px 0;
}

/* Same teal as the dashboard cards, a bit darker. */
.sign-out.p-button {
  width: 100%;
  border-color: var(--sa-sign-out);
  background: var(--sa-sign-out);
  color: var(--sa-on-tertiary);
}

.sign-out.p-button:hover {
  background: var(--sa-on-tertiary-fixed-variant);
  border-color: var(--sa-on-tertiary-fixed-variant);
}

@media (prefers-reduced-motion: reduce) {
  .menu-item::before {
    scale: none;
    transition-property: opacity;
  }
}
</style>
