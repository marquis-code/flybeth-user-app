<template>
  <div class="min-h-screen bg-white" />
</template>

<script setup lang="ts">
/**
 * Legacy/marketing link target. The public catalogue lives at /packages, so
 * /deals (used by promo CTAs) forwards there, preserving any query string
 * such as ?type=hotel.
 */
definePageMeta({ layout: false })

const route = useRoute()

onMounted(() => {
  navigateTo({ path: '/packages', query: route.query }, { replace: true })
})
</script>
