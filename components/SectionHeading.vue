<template>
  <div class="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <p
        v-if="eyebrow"
        class="text-[10.5px] font-bold uppercase tracking-[0.16em]"
        :style="{ color: accent }"
      >{{ eyebrow }}</p>
      <h2 class="mt-1.5 text-2xl font-black tracking-tight text-slate-900 sm:text-[28px]">{{ title }}</h2>
    </div>
    <NuxtLink
      v-if="linkTo"
      :to="linkTo"
      class="group inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
      :style="{ color: accent }"
    >
      {{ linkLabel || 'View all' }}
      <span class="transition-transform group-hover:translate-x-0.5">→</span>
    </NuxtLink>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  eyebrow?: string
  title: string
  linkTo?: string
  linkLabel?: string
  /** Accent colour for the eyebrow and link — pages can pass their own brand colour. */
  accent?: string
}>(), {
  accent: '#0D1DAD',
})
</script>
