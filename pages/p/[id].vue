<template>
  <div class="redirect">
    <p>Opening your package…</p>
    <NuxtLink :to="`/packages/${id}`">Continue to the package →</NuxtLink>
  </div>
</template>

<script setup lang="ts">
/**
 * Fallback for share links. When the Vercel rewrite is active this route is
 * never reached (the API serves the crawler-readable preview), but if the
 * proxy is missing or delayed visitors land here instead of a 404.
 */
const route = useRoute();
const id = String(route.params.id || '');

if (import.meta.client) {
  navigateTo(`/packages/${id}`, { replace: true });
}
</script>

<style scoped>
.redirect { min-height: 60vh; display: grid; place-content: center; gap: 12px; text-align: center; font-family: inherit; color: #0b1b33; }
a { color: #0f7b52; font-weight: 700; }
</style>
