<template>
  <section v-if="promo" class="mx-auto max-w-7xl px-5 pt-10">
    <div class="overflow-hidden rounded-2xl bg-[#0A1A4F]">
      <div class="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div class="max-w-lg">
          <h2 class="text-2xl font-black text-white sm:text-[26px]">{{ promo.title }}</h2>
          <p v-if="promo.subtitle" class="mt-2 text-sm text-white/75">{{ promo.subtitle }}</p>
          <div class="mt-4 flex flex-wrap items-center gap-3">
            <span v-if="promo.badge" class="rounded-lg bg-[#FFC52F] px-3 py-1.5 text-sm font-black text-[#0B1B33]">{{ promo.badge }}</span>
            <span v-if="promo.code" class="rounded-lg border border-white/30 px-3 py-1.5 text-sm font-bold text-white">Code: {{ promo.code }}</span>
          </div>
          <NuxtLink v-if="promo.ctaLabel" :to="promo.ctaLink || '/packages'" class="mt-4 inline-flex rounded-full bg-[#2D6BFF] px-6 py-2.5 text-[13px] font-bold text-white">
            {{ promo.ctaLabel }}
          </NuxtLink>
        </div>
        <img v-if="promo.image" :src="promo.image" :alt="promo.title" class="h-40 w-full rounded-xl object-cover sm:w-64" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { promotionsApi } from '@/api_factory/modules/promotions';

const promo = ref<any>(null);

onMounted(async () => {
  try {
    const res: any = await promotionsApi.getPublic('app-banner');
    const payload = res?.data?.data ?? res?.data ?? [];
    promo.value = Array.isArray(payload) ? payload[0] || null : null;
  } catch { promo.value = null; }
});
</script>
