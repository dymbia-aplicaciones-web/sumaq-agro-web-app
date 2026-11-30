<script setup>
import {onMounted, onBeforeUnmount, ref, watch} from "vue";
import {useI18n} from "vue-i18n";
import {useRouter} from "vue-router";
import useCropHealthStore from "../../../crop/application/crop.store.js";
import AuthenticationSection from "../../../iam/presentation/components/authentication-section.vue";
import useIamStore from "../../../iam/application/iam.store.js";
import useLayoutStore from "../../application/layout.store.js";
import {navigationFor} from './navigation-config.js';

const {t, locale} = useI18n();
const layoutStore = useLayoutStore();
const router = useRouter();
const crop = useCropHealthStore();
const iam = useIamStore();
const search = ref('');
const searchBox = ref(null);
const suggestions = ref([]);

const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
function findResults({query}) {
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) {
    suggestions.value = [];
    return;
  }
  const sections = iam.currentRole ? navigationFor(iam.currentRole) : [];
  const destinations = sections.flatMap(section => section.options.map(option => ({
    key: option.link, link: option.link, name: t(option.label), detail: t(section.title), icon: option.icon
  })));
  const plots = crop.plots.map(plot => ({
    key: `plot-${plot.id}`, plotId: plot.id, name: plot.name, detail: plot.region, icon: 'pi pi-map-marker'
  }));
  suggestions.value = [...plots, ...destinations].filter(item => {
    const haystack = normalize(`${item.name} ${item.detail ?? ''}`);
    return terms.every(term => haystack.includes(term));
  }).sort((a, b) =>
      Number(normalize(b.name).startsWith(terms[0])) - Number(normalize(a.name).startsWith(terms[0]))
  ).slice(0, 8);
}

watch([() => crop.plots, () => iam.currentRole, locale], () => {
  findResults({query: typeof search.value === 'string' ? search.value : ''});
});

function openResult({value}) {
  search.value = '';
  suggestions.value = [];
  layoutStore.closeSidebarOnHandset();
  if (value.link) {
    void router.push(value.link);
  } else if (crop.plots.some(plot => plot.id === value.plotId)) {
    crop.selectPlot(value.plotId);
    void router.push({name: 'crop-health-monitoring'});
  }
}

function focusSearch(event) {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' ||
      layoutStore.sidebarOpened || document.querySelector('[aria-modal="true"]')) return;
  const input = searchBox.value?.querySelector('input');
  if (!input) return;
  event.preventDefault();
  input.focus();
  input.select();
}

onMounted(() => window.addEventListener('keydown', focusSearch));
onBeforeUnmount(() => window.removeEventListener('keydown', focusSearch));
</script>

<template>
  <header class="topbar">
    <pv-button
        v-if="layoutStore.isHandset"
        icon="pi pi-bars"
        text rounded severity="secondary"
        :aria-label="t('layout.menu')"
        :aria-expanded="layoutStore.sidebarOpened"
        @click="layoutStore.toggleSidebar()"/>

    <div ref="searchBox" class="search">
      <pv-icon-field>
        <pv-input-icon class="pi pi-search"/>
        <pv-auto-complete v-model="search" :suggestions="suggestions" option-label="name" data-key="key" fluid
                          :placeholder="t(layoutStore.isHandset ? 'layout.workspace-search-short' : 'layout.workspace-search')"
                          :aria-label="t('layout.workspace-search')"
                          :pt="{pcInputText: {root: {'aria-keyshortcuts': 'Control+K Meta+K'}}}"
                          :empty-search-message="t(crop.scopeLoading ? 'common.loading' : 'layout.no-search-matches')"
                          @complete="findResults" @option-select="openResult">
          <template #option="{option}">
            <span class="search-option">
              <i :class="option.icon" aria-hidden="true"/>
              <span>
                <strong>{{ option.name }}</strong>
                <small v-if="option.detail">{{ option.detail }}</small>
              </span>
            </span>
          </template>
        </pv-auto-complete>
      </pv-icon-field>
      <kbd class="search-shortcut" aria-hidden="true">Ctrl K</kbd>
    </div>

    <span class="flex-auto"/>

    <span class="connection" :class="{ 'connection--online': layoutStore.isOnline }" role="status">
      <i :class="layoutStore.isOnline ? 'pi pi-cloud' : 'pi pi-ban'" aria-hidden="true"/>
      <span>{{ t(layoutStore.isOnline ? 'layout.connected' : 'layout.disconnected') }}</span>
    </span>

    <authentication-section/>
  </header>
</template>

<style scoped>
/* The bar stays on top while the content scrolls. */
.topbar {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;
  height: var(--sa-toolbar-height);
  padding: 0 var(--sa-gutter);
  border-bottom: 1px solid var(--sa-outline-variant);
  background: var(--sa-surface);
}

.search {
  position: relative;
  flex: 0 1 540px;
  min-width: 0;
}

.search :deep(.p-inputtext) {
  background: var(--sa-panel);
}

.search-shortcut {
  position: absolute;
  inset: 50% 9px auto auto;
  translate: 0 -50%;
  padding: 2px 7px;
  border: 1px solid var(--sa-outline-variant);
  border-radius: 5px;
  background: var(--sa-surface);
  color: var(--sa-on-surface-variant);
  font-size: 11px;
  pointer-events: none;
}

.search-option {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  white-space: normal;
  overflow-wrap: anywhere;
}

.search-option i { color: var(--sa-primary); }
.search-option strong, .search-option small { display: block; }
.search-option small { color: var(--sa-on-surface-variant); }

.connection {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--sa-outline-variant);
  border-radius: 8px;
  color: var(--sa-on-surface-variant);
  font-weight: 500;
  white-space: nowrap;
  transition: background-color var(--sa-feedback-time), color var(--sa-feedback-time);
}

.connection--online {
  border-color: transparent;
  background: var(--sa-secondary-container);
  color: var(--sa-on-secondary-container);
}

@media (max-width: 959.98px) {
  .topbar { gap: 7px; }
  .connection--online { display: none; }
  .search-shortcut { display: none; }
}

@media (max-width: 480px) {
  .topbar .flex-auto { display: none; }
  .search { flex: 1 1 0; }
  .connection { padding-inline: 7px; }
  .connection > span { position: absolute; clip-path: inset(50%); }
}

@media (min-width: 960px) {
  .search :deep(.p-inputtext) { padding-inline-end: 62px; }
}
</style>
