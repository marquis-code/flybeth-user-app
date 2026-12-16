<template>
  <section v-if="items.length" class="mx-auto max-w-7xl px-5 pt-10">
    <div class="overflow-hidden rounded-2xl bg-[#0A1A4F] p-5 sm:p-7">
      <div class="grid gap-4 lg:grid-cols-5">
        <div class="flex flex-col justify-center lg:col-span-1">
          <h2 class="text-2xl font-black leading-tight text-white sm:text-[26px]">{{ heading }}</h2>
          <p class="mt-2 text-[13px] leading-relaxed text-white/70">{{ caption }}</p>
          <NuxtLink v-if="ctaLabel" :to="ctaLink" class="mt-4 inline-flex w-fit rounded-full bg-white px-5 py-2.5 text-[12px] font-bold text-[#0450A0]">
            {{ ctaLabel }}
          </NuxtLink>
        </div>

        <NuxtLink
          v-for="promo in items"
          :key="promo._id"
          :to="promo.ctaLink || promo.link || '/packages'"
          class="group relative overflow-hidden rounded-xl bg-[#0B2A6B]"
        >
          <img v-if="promo.image" :src="promo.image" :alt="promo.title" class="h-56 w-full object-cover opacity-90 transition duration-500 group-hover:scale-105 sm:h-64" />
          <div v-else class="h-56 w-full bg-gradient-to-b from-[#1B3F9E] to-[#0A1A4F] sm:h-64"></div>
          <div class="absolute inset-0 bg-gradient-to-b from-black/10 via-black/20 to-black/70"></div>
          <div class="absolute inset-x-0 top-3 flex flex-col items-center px-3 text-center">
            <p class="text-sm font-black text-white drop-shadow">{{ promo.title }}</p>
            <p v-if="promo.badge" class="mt-1.5 rounded-lg bg-[#FFC52F] px-3 py-1 text-sm font-black text-[#0B1B33]">{{ promo.badge }}</p>
            <p v-if="promo.description" class="mt-1 text-[11px] font-semibold text-white/90">{{ promo.description }}</p>
          </div>
          <div v-if="promo.code" class="absolute inset-x-3 bottom-3 rounded-full bg-white px-3 py-2 text-center">
            <p class="text-[9px] font-bold uppercase tracking-wider text-gray-500">Use coupon</p>
            <button type="button" class="text-[13px] font-black tracking-wide text-[#0450A0]" @click.prevent.stop="copy(promo.code)">{{ promo.code }}</button>
          </div>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { promotionsApi } from '@/api_factory/modules/promotions';

const { content } = useSiteContent();
const items = ref<any[]>([]);
const copied = ref('');

const heading = computed(() => content('promo.strip.title', 'More ways to save'));
const caption = computed(() => content('promo.strip.caption', 'Travel deals, app offers and extra rewards.'));
const ctaLabel = computed(() => content('promo.strip.cta', 'Explore all deals'));
const ctaLink = computed(() => content('promo.strip.ctaLink', '/packages'));

const copy = async (code: string) => {
  try {
    await navigator.clipboard.writeText(code);
    copied.value = code;
    setTimeout(() => (copied.value = ''), 1500);
  } catch { /* ignore */ }
};

onMounted(async () => {
  try {
    const res: any = await promotionsApi.getPublic('home-strip');
    const payload = res?.data?.data ?? res?.data ?? [];
    items.value = (Array.isArray(payload) ? payload : []).slice(0, 4);
  } catch { items.value = []; }
});
</script>
