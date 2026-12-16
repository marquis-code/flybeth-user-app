<template>
  <section v-if="showCurated" class="mx-auto max-w-7xl px-5 py-14">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-black tracking-tight text-[#0B1B33] sm:text-[26px]">
          {{ heading }}
        </h2>
        <p class="mt-1 text-[12px] text-[#8A97A8]">{{ caption }}</p>
      </div>
      <NuxtLink
        v-if="deals.length"
        :to="`/packages?type=${type}`"
        class="text-[12px] font-bold text-[#0450A0] hover:underline"
      >See all {{ noun }} deals →</NuxtLink>
    </div>

    <div v-if="loading" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div v-for="n in 4" :key="n" class="animate-pulse overflow-hidden rounded-lg border border-[#DBE2EA] bg-white">
        <div class="h-28 bg-[#EEF2F7]" />
        <div class="space-y-2 p-4">
          <div class="h-3 w-2/3 rounded bg-[#EEF2F7]" />
          <div class="h-3 w-1/2 rounded bg-[#F4F7FB]" />
        </div>
      </div>
    </div>

    <div v-if="deals.length" class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <NuxtLink
        v-for="deal in deals"
        :key="deal._id"
        :to="`/packages/${deal._id}`"
        class="group overflow-hidden rounded-lg border border-[#DBE2EA] bg-white transition hover:border-[#0450A0]/40 hover:shadow-md"
      >
        <div class="relative h-32 overflow-hidden bg-[#EEF2F7]">
          <img
            v-if="deal.images && deal.images[0]"
            :src="deal.images[0]"
            :alt="deal.name"
            loading="lazy"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <span v-if="deal.discountPercentage > 0" class="absolute left-2 top-2 rounded bg-[#EB4405] px-2 py-0.5 text-[10px] font-bold text-white">
            {{ deal.discountPercentage }}% off
          </span>
          <span v-if="isCuratedFlight(deal)" class="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-[#0450A0] shadow-sm">
            Flybeth curated
          </span>
        </div>
        <div class="p-4">
          <p class="text-[10px] font-bold uppercase tracking-wider text-[#8A97A8]">{{ deal.destination || typeNoun }}</p>
          <h3 class="mt-0.5 line-clamp-2 text-[15px] font-bold leading-snug text-[#0B1B33]">{{ deal.name }}</h3>
          <div class="mt-3 flex items-end justify-between">
            <div>
              <p class="text-[10px] uppercase tracking-wider text-[#8A97A8]">From</p>
              <p class="text-[17px] font-black text-[#0B1B33]">{{ formatFrom(deal.fromPrice || deal.totalPrice, deal.currency) }}</p>
            </div>
            <span class="text-[11px] font-bold text-[#0450A0] group-hover:underline">View →</span>
          </div>
        </div>
      </NuxtLink>
    </div>

    <p v-if="!deals.length && !isFlight" class="mt-6 rounded-lg border border-dashed border-[#DBE2EA] bg-[#F4F7FB] px-5 py-8 text-center text-sm text-[#5F7185]">
      No {{ noun }} deals are published right now — check back soon.
    </p>
  </section>

  <!-- Flight tab: live supplier fares shown on the landing page as well -->
  <DealsRail v-if="isFlight" :origin="originCode" :limit="limit" :title="liveTitle" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { packagesApi } from '@/api_factory/modules/packages';
// DealsRail lives in components/home/
import DealsRail from '~/components/home/DealsRail.vue';

const props = defineProps<{
  /** flight | hotel | car | transfer | activity | package | cruise */
  type: string;
  /** Label of the active widget tab, used in the heading. */
  label: string;
  limit?: number;
}>();

const deals = ref<any[]>([]);
const loading = ref(true);

const limit = computed(() => props.limit || 8);

const isFlight = computed(() => props.type === 'flight');
/** Only Flybeth's own (curated) flight deals get the curated tag. */
const isCuratedFlight = (deal: any) =>
  props.type === 'flight' && deal?.dealType === 'flight' && (!deal?.source || deal.source === 'business');
// Curated rails render when they have content; flights always also show live fares.
const showCurated = computed(() => !isFlight.value || loading.value || deals.value.length > 0);

const { originCode, originCity, resolveOrigin } = useDefaultOrigin();
const liveTitle = computed(() => `Live fares from ${originCity.value}`);

onMounted(() => { resolveOrigin(); });

const NOUNS: Record<string, string> = {
  flight: 'flight',
  hotel: 'hotel',
  car: 'car rental',
  transfer: 'transfer',
  activity: 'tour',
  package: 'holiday package',
  cruise: 'cruise',
};

const noun = computed(() => NOUNS[props.type] || 'travel');

const typeNoun = computed(() => props.type === 'package' ? 'Holiday package' : props.label);

const HEADINGS: Record<string, string> = {
  flight: 'Flight deals',
  hotel: 'Hotel deals',
  transfer: 'Transfer deals',
  activity: 'Activities & tours deals',
  car: 'Car rental deals',
  package: 'Holiday package deals',
  cruise: 'Cruise deals',
};

const { content } = useSiteContent();
const { formatFrom } = useCurrencyConvert();

const heading = computed(() => content(`deals.${props.type}.title`, HEADINGS[props.type] || `${props.label} deals`));

const caption = computed(() => content(`deals.${props.type}.caption`, 'Curated by Flybeth — booked with a real human on call 24/7.'));

const symbol = (currency: string) =>
  currency === 'NGN' ? '₦' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';

const money = (value: any, currency = 'USD') =>
  `${symbol(String(currency || 'USD').toUpperCase())}${Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

const fetchDeals = async () => {
  loading.value = true;
  deals.value = [];
  try {
    const res: any = await packagesApi.getAll({ type: props.type, limit: 12 });
    const payload = res?.data?.data ?? res?.data ?? [];
    const items = Array.isArray(payload) ? payload : (payload.items || []);
    deals.value = items.slice(0, limit.value);
  } catch {
    deals.value = [];
  } finally {
    loading.value = false;
  }
};

watch(() => props.type, fetchDeals, { immediate: true });
</script>
