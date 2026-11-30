<script setup>
import {useI18n} from 'vue-i18n';

const {t} = useI18n();
const year = new Date().getFullYear();
const site = 'https://sumaqagro-landing-page.pages.dev';
const links = [
  {path: '/service', label: 'terms'},
  {path: '/policy', label: 'privacy'},
  {path: '/cookie', label: 'cookies'}
];
</script>

<template>
  <footer class="legal-footer">
    <p>© {{ year }} SumaqAgro. {{ t('legalFooter.rights') }}</p>
    <nav :aria-label="t('legalFooter.label')">
      <a v-for="link in links" :key="link.path" :href="site + link.path"
         target="_blank" rel="noopener noreferrer">
        {{ t('legalFooter.' + link.label) }}
      </a>
    </nav>
  </footer>
</template>

<style scoped>
.legal-footer, nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .5rem 1rem;
}
.legal-footer {
  justify-content: space-between;
  margin-top: 1.25rem;
  padding: 1rem 0;
  border-top: 1px solid var(--sa-outline-variant);
  font-size: .875rem;
}
p { margin: 0; }
a { color: inherit; text-underline-offset: .2em; }
</style>
