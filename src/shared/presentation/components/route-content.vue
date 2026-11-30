<script setup>
import {onBeforeUnmount, ref, watch} from 'vue';
import {useRoute} from 'vue-router';

const route = useRoute();
const surface = ref(null);
let entrance;

// Keep the RouterView mounted as usual so Vue can reuse views for route parameter changes.
watch(() => route.path, () => {
  entrance?.cancel();
  if (!surface.value?.animate) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  entrance = surface.value.animate(
    reduceMotion
      ? [{opacity: 0.94}, {opacity: 1}]
      : [{opacity: 0.86, translate: '0 5px'}, {opacity: 1, translate: 'none'}],
    {duration: reduceMotion ? 90 : 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)'}
  );
}, {flush: 'post'});

onBeforeUnmount(() => entrance?.cancel());
</script>

<template>
  <div ref="surface" class="route-content">
    <router-view/>
  </div>
</template>
