<template>
  <div class="min-h-screen bg-[#F4F7FB] py-10">
    <div class="mx-auto max-w-3xl px-4">
      <NuxtLink to="/" class="text-xs font-bold text-[#0450A0]">← Back</NuxtLink>

      <div v-if="loading" class="mt-6 rounded-2xl bg-white p-8 text-center text-sm text-gray-500">Loading deal…</div>
      <div v-else-if="error" class="mt-6 rounded-2xl bg-white p-8 text-center text-sm text-red-600">{{ error }}</div>

      <div v-else-if="deal" class="mt-4 grid gap-5 md:grid-cols-5">
        <!-- deal summary -->
        <aside class="md:col-span-2">
          <div class="overflow-hidden rounded-2xl border border-[#DBE2EA] bg-white">
            <img v-if="deal.images?.[0]" :src="deal.images[0]" :alt="deal.name" class="h-40 w-full object-cover" />
            <div class="p-4">
              <p class="text-[10px] font-bold uppercase tracking-wider text-[#0450A0]">{{ typeLabel }}</p>
              <h1 class="mt-0.5 text-lg font-black leading-snug text-[#0B1B33]">{{ deal.name }}</h1>
              <p class="mt-1 text-xs text-[#5F7185]">{{ deal.destination }}<span v-if="deal.duration"> · {{ deal.duration }} nights</span></p>
              <div class="mt-3 space-y-1 text-xs text-[#5F7185]">
                <p v-if="deal.bookingDeadline">Book by {{ formatDate(deal.bookingDeadline) }}</p>
                <p v-if="deal.contactPhone">Call {{ deal.contactPhone }}</p>
              </div>
            </div>
          </div>
        </aside>

        <!-- form -->
        <div class="md:col-span-3">
          <div v-if="confirmation" class="rounded-2xl border border-emerald-200 bg-white p-6">
            <p class="text-3xl">✅</p>
            <h2 class="mt-2 text-lg font-black text-[#0B1B33]">Booking received</h2>
            <p class="mt-1 text-sm text-[#5F7185]">
              Reference <strong class="font-mono">{{ confirmation.reference }}</strong>.
              <template v-if="!confirmation.paymentUrl">We will contact you shortly to complete payment.</template>
            </p>
            <NuxtLink to="/" class="mt-3 inline-block text-sm font-bold text-[#0450A0]">Return home</NuxtLink>
          </div>

          <form v-else class="space-y-4 rounded-2xl border border-[#DBE2EA] bg-white p-5 sm:p-6" @submit.prevent="submit">
            <h2 class="text-lg font-black text-[#0B1B33]">Book this deal</h2>
            <p v-if="formError" class="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{{ formError }}</p>

            <div>
              <label class="mb-1 block text-xs font-bold text-gray-700">Price option</label>
              <select v-model="form.tier" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm">
                <option v-for="t in tiers" :key="t.key" :value="t.key">{{ t.label }} — {{ money(t.price) }}</option>
              </select>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="mb-1 block text-xs font-bold text-gray-700">Travellers</label>
                <input v-model.number="form.travellers" type="number" min="1" max="40" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-bold text-gray-700">Travel date</label>
                <input v-model="form.travelDate" type="date" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
              </div>
            </div>

            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label class="mb-1 block text-xs font-bold text-gray-700">Full name *</label>
                <input v-model="form.name" required class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
              </div>
              <div>
                <label class="mb-1 block text-xs font-bold text-gray-700">Email *</label>
                <input v-model="form.email" type="email" required class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
              </div>
            </div>
            <div>
              <label class="mb-1 block text-xs font-bold text-gray-700">Phone</label>
              <input v-model="form.phone" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
            </div>
            <div>
              <label class="mb-1 block text-xs font-bold text-gray-700">Notes</label>
              <textarea v-model="form.notes" rows="2" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
            </div>

            <div class="flex items-center justify-between rounded-xl bg-[#F4F7FB] px-4 py-3">
              <span class="text-xs font-bold uppercase tracking-wider text-gray-500">Estimated total</span>
              <span class="text-lg font-black text-[#0B1B33]">{{ money(estimate) }}</span>
            </div>

            <button type="submit" :disabled="submitting" class="w-full rounded-xl bg-[#0450A0] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60">
              {{ submitting ? 'Please wait…' : 'Continue to payment' }}
            </button>
            <p class="text-center text-[11px] text-gray-400">You will be redirected to Paystack to complete payment securely.</p>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { packagesApi } from '@/api_factory/modules/packages';
import { dealBookingsApi } from '@/api_factory/modules/dealBookings';

const route = useRoute();
const deal = ref<any>(null);
const loading = ref(true);
const error = ref('');
const submitting = ref(false);
const formError = ref('');
const confirmation = ref<any>(null);

const TIER_LABELS: Record<string, string> = {
  single: 'Per person (single)',
  sharing: 'Per person sharing (double)',
  family3: 'Family of 3',
  family4: 'Family of 4',
  family5: 'Family of 5',
  family6: 'Family of 6',
  family8: 'Family of 8',
};

const TYPE_LABELS: Record<string, string> = {
  flight: 'Flight', hotel: 'Hotel', transfer: 'Transfer', activity: 'Tour',
  car: 'Car rental', package: 'Holiday package', cruise: 'Cruise',
};

const typeLabel = computed(() => TYPE_LABELS[deal.value?.dealType] || 'Deal');

const tiers = computed(() => {
  const t = deal.value?.priceTiers || {};
  return Object.entries(TIER_LABELS)
    .filter(([key]) => Number(t[key]) > 0)
    .map(([key, label]) => ({ key, label, price: Number(t[key]) }));
});

const symbol = (currency: string) =>
  currency === 'NGN' ? '₦' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
const money = (value: any) =>
  `${symbol(String(deal.value?.currency || 'USD').toUpperCase())}${Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;

const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const form = reactive({ tier: '', travellers: 1, travelDate: '', name: '', email: '', phone: '', notes: '' });

const estimate = computed(() => {
  const t = tiers.value.find((x) => x.key === form.tier);
  if (!t) return 0;
  const size = form.tier.startsWith('family') ? Number(form.tier.replace('family', '')) || 1 : 1;
  const units = form.tier.startsWith('family') ? Math.ceil((form.travellers || 1) / size) : (form.travellers || 1);
  return t.price * units;
});

onMounted(async () => {
  try {
    const res: any = await packagesApi.getById(String(route.query.id || ''));
    const payload = res?.data?.data ?? res?.data;
    if (!payload || !payload._id) throw new Error('Deal not found');
    deal.value = payload;
    form.tier = tiers.value[0]?.key || '';
    if (payload.validFrom) form.travelDate = String(payload.validFrom).slice(0, 10);
  } catch (e: any) {
    error.value = e?.message || 'Deal not available';
  } finally {
    loading.value = false;
  }
});

const submit = async () => {
  formError.value = '';
  submitting.value = true;
  try {
    const res: any = await dealBookingsApi.create({
      dealId: deal.value._id,
      tier: form.tier,
      travellers: form.travellers,
      travelDate: form.travelDate || undefined,
      name: form.name,
      email: form.email,
      phone: form.phone,
      notes: form.notes,
    });
    const payload = res?.data?.data ?? res?.data;
    if (payload?.paymentUrl) {
      window.location.href = payload.paymentUrl;
      return;
    }
    confirmation.value = payload?.booking || payload || { reference: '—' };
  } catch (e: any) {
    const msg = e?.response?.data?.message || e?.message || 'Could not create booking';
    formError.value = Array.isArray(msg) ? msg.join(' · ') : msg;
  } finally {
    submitting.value = false;
  }
};
</script>
