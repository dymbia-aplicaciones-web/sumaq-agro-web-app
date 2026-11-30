<script setup>
import LegalFooter from './legal-footer.vue';
import RouteContent from './route-content.vue';
import LeftSidebar from "./left-sidebar.vue";
import Toolbar from "./toolbar.vue";
import useLayoutStore from "../../application/layout.store.js";
import {ref, watch} from 'vue';
import {useI18n} from 'vue-i18n';
import {useRoute} from 'vue-router';

/**
 * Shell of the private pages: side menu, top bar and the routed content
 * (Angular `Layout`). On wide screens the side menu is always visible;
 * below 960px it opens over the content from the top bar.
 */
const layoutStore = useLayoutStore();
const {t} = useI18n();
const route = useRoute();
const mainContent = ref(null);

watch(() => route.path, () => {
  if (mainContent.value) mainContent.value.scrollTop = 0;
  if (document.activeElement === document.body) mainContent.value?.focus({preventScroll: true});
}, {flush: 'post'});
</script>

<template>
  <div class="layout">
    <a class="skip-link" href="#main-content" @click.prevent="mainContent?.focus()">{{ t('layout.skip-content') }}</a>
    <aside v-if="!layoutStore.isHandset" class="sidebar">
      <left-sidebar/>
    </aside>
    <pv-drawer v-else v-model:visible="layoutStore.sidebarOpened" :aria-label="t('layout.navigation')" class="sidebar-drawer">
      <template #container>
        <left-sidebar/>
      </template>
    </pv-drawer>

    <div class="main-area">
      <toolbar/>
      <main id="main-content" ref="mainContent" class="content" tabindex="-1">
        <route-content class="workspace-width"/>
      </main>
      <legal-footer class="workspace-width workspace-footer"/>
    </div>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  height: 100vh;
  height: 100dvh;
  background: var(--sa-surface-container-low);
}

.sidebar {
  flex: none;
  width: var(--sa-sidebar-width);
  height: 100%;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--sa-outline-variant) transparent;
  border-right: 1px solid var(--sa-outline-variant);
  background: var(--sa-surface);
}

/* Only the routed content scrolls between the toolbar and footer. */
.main-area {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  flex: 1;
  min-width: 0;
}

.content {
  overflow-x: hidden;
  overflow-y: auto;
  padding-block: 24px 32px;
}

.workspace-width {
  width: calc(100% - 2 * var(--sa-gutter));
  max-width: calc(var(--sa-content-width) - 2 * var(--sa-gutter));
  margin-inline: auto;
}

.legal-footer.workspace-footer {
  margin-block-start: 0;
  padding-block-end: max(1rem, env(safe-area-inset-bottom));
}

.content:focus { outline: none; }

.skip-link {
  position: absolute;
  z-index: 10;
  inset: 12px auto auto 12px;
  padding: 8px 14px;
  border-radius: var(--sa-radius-control);
  background: var(--sa-panel);
  color: var(--sa-primary);
}

.skip-link:not(:focus) {
  clip-path: inset(50%);
}

@media (max-width: 959.98px) {
  .content {
    padding-block: 18px 24px;
  }
}
</style>

<style>
.sidebar-drawer.p-drawer {
  width: var(--sa-sidebar-width);
  max-width: 90vw;
  border: none;
  overflow: auto;
  background: var(--sa-surface);
}

@media (prefers-reduced-motion: no-preference) {
  .sidebar-drawer.p-drawer.p-drawer-enter-active {
    animation-duration: 320ms;
    animation-timing-function: var(--sa-ease-out);
  }

  .sidebar-drawer.p-drawer.p-drawer-leave-active {
    animation-duration: 190ms;
  }
}
</style>
