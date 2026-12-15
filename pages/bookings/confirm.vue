<template>
  <div class="min-h-screen bg-[#F4F7FB] py-16">
    <div class="mx-auto max-w-lg px-4 text-center">
      <div class="rounded-2xl border border-[#DBE2EA] bg-white p-8">
        <template v-if="loading"><p class="text-sm text-gray-500">Confirming your payment…</p></template>
        <template v-else-if="booking">
          <p class="text-4xl">{{ icon }}</p>
          <h1 class="mt-3 text-xl font-black text-[#0B1B33]">{{ title }}</h1>
          <p class="mt-2 text-sm text-[#5F7185]">
            Reference <strong class="font-mono">{{ booking.reference }}</strong><br />
            {{ booking.dealName }} · {{ booking.travellers }} traveller(s)
          </p>
          <p class="mt-3 text-lg font-black text-[#0B1B33]">{{ money(booking.amount, booking.currency) }}</p>
          <NuxtLink to="/" class="mt-5 inline-block rounded-xl bg-[#0450A0] px-6 py-2.5 text-sm font-bold text-white">Back home</NuxtLink>
        </template>
        <template v-else>
          <p class="text-4xl">⚠️</p>
          <h1 class="mt-3 text-xl font-black text-[#0B1B33]">We couldn't find that booking</h1>
          <p class="mt-2 text-sm text-[#5F7185]">{{ error || 'Check the link or contact support.' }}</p>
          <NuxtLink to="/" class="mt-5 inline-block rounded-xl bg-[#0450A0] px-6 py-2.5 text-sm font-bold text-white">Back home</NuxtLink>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { dealBookingsApi } from '@/api_factory/modules/dealBookings';

const route = useRoute();
const booking = ref<any>(null);
const loading = ref(true);
const error = ref('');

const icon = computed(() => (['paid', 'confirmed'].includes(booking.value?.status) ? '✅' : '⏳'));
const title = computed(() =>
  ['paid', 'confirmed'].includes(booking.value?.status)
    ? 'Payment successful — booking confirmed!'
    : 'Booking received — awaiting payment confirmation');

const money = (value: any, currency = 'USD') => {
  const sym = currency === 'NGN' ? '₦' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
  return `${sym}${Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
};

onMounted(async () => {
  const reference = String(route.query.reference || '');
  if (!reference) { loading.value = false; return; }
  try {
    const res: any = await dealBookingsApi.verify(reference);
    booking.value = res?.data?.data ?? res?.data ?? null;
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || '';
  } finally {
    loading.value = false;
  }
});
</script>
