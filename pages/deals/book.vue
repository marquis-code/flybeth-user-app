<template>
  <div class="min-h-screen bg-[#F4F7FB] py-8">
    <div class="mx-auto max-w-5xl px-4">
      <NuxtLink to="/" class="text-xs font-bold text-[#0450A0]">← Back</NuxtLink>

      <div v-if="loading" class="mt-6 rounded-2xl bg-white p-8 text-center text-sm text-gray-500">Loading deal…</div>
      <div v-else-if="error" class="mt-6 rounded-2xl bg-white p-8 text-center text-sm text-red-600">{{ error }}</div>

      <template v-else-if="deal">
        <!-- Stepper -->
        <div class="mt-4 rounded-2xl border border-[#DBE2EA] bg-white px-4 py-3">
          <CheckoutStepper :steps="steps" :currentStep="currentStep" />
        </div>

        <!-- Confirmation -->
        <div v-if="confirmation" class="mt-5 rounded-2xl border border-emerald-200 bg-white p-8 text-center">
          <p class="text-4xl">✅</p>
          <h2 class="mt-2 text-lg font-black text-[#0B1B33]">Booking received</h2>
          <p class="mt-1 text-sm text-[#5F7185]">
            Reference <strong class="font-mono">{{ confirmation.reference }}</strong>.
            <template v-if="!confirmation.paymentUrl">We will contact you shortly to complete payment.</template>
          </p>
          <NuxtLink to="/" class="mt-3 inline-block text-sm font-bold text-[#0450A0]">Return home</NuxtLink>
        </div>

        <div v-else class="mt-5 grid gap-5 lg:grid-cols-3">
          <!-- Deal summary -->
          <aside class="lg:col-span-1">
            <div class="sticky top-24 overflow-hidden rounded-2xl border border-[#DBE2EA] bg-white">
              <img v-if="deal.images?.[0]" :src="deal.images[0]" :alt="deal.name" class="h-36 w-full object-cover" />
              <div class="p-4">
                <p class="text-[10px] font-bold uppercase tracking-wider text-[#0450A0]">{{ typeLabel }}</p>
                <h1 class="mt-0.5 text-base font-black leading-snug text-[#0B1B33]">{{ deal.name }}</h1>
                <p class="mt-1 text-xs text-[#5F7185]">{{ deal.destination }}<span v-if="deal.duration"> · {{ deal.duration }} nights</span></p>
                <div class="mt-3 space-y-1 text-[11px] text-[#5F7185]">
                  <p v-if="deal.bookingDeadline">Book by {{ formatDate(deal.bookingDeadline) }}</p>
                  <p v-if="deal.contactPhone">Call {{ deal.contactPhone }}</p>
                </div>
                <div v-if="breakdown.length" class="mt-4 border-t border-[#EEF0F4] pt-3">
                  <div v-for="(line, idx) in breakdown" :key="idx" class="flex justify-between gap-2 py-0.5 text-[11px] text-[#5F7185]">
                    <span class="min-w-0 truncate">{{ line.label }}</span>
                    <span class="font-semibold text-[#0B1B33]">{{ money(line.amount) }}</span>
                  </div>
                  <div class="mt-1 flex justify-between border-t border-[#EEF0F4] pt-2 text-sm">
                    <span class="font-bold text-gray-500">Total</span>
                    <span class="font-black text-[#0B1B33]">{{ money(estimate) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <!-- Steps -->
          <div class="lg:col-span-2">
            <div class="rounded-2xl border border-[#DBE2EA] bg-white p-5 sm:p-6">
              <p v-if="stepError" class="mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{{ stepError }}</p>

              <!-- Step 0: Details -->
              <div v-if="currentStep === 0" class="space-y-4">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Traveller details</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">Tell us who is travelling and how you would like to pay for the stay.</p>
                </div>

                <div>
                  <label class="mb-1 block text-xs font-bold text-gray-700">Price option</label>
                  <select v-model="form.tier" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm">
                    <option v-for="t in tiers" :key="t.key" :value="t.key">{{ t.label }} — {{ money(t.price) }}</option>
                  </select>
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="mb-1 block text-xs font-bold text-gray-700">Adults</label>
                    <input v-model.number="form.adults" type="number" min="1" max="30" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
                  </div>
                  <div>
                    <label class="mb-1 block text-xs font-bold text-gray-700">Travel date</label>
                    <input v-model="form.travelDate" type="date" class="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm" />
                  </div>
                </div>

                <div v-if="!isFamilyTier">
                  <div class="mb-1 flex items-center justify-between">
                    <label class="text-xs font-bold text-gray-700">Children</label>
                    <button type="button" class="text-xs font-bold text-[#0450A0]" @click="addChild">+ Add child</button>
                  </div>
                  <div v-for="(child, idx) in form.children" :key="`child-${idx}`" class="mb-2 flex items-center gap-2">
                    <span class="text-xs text-gray-500">Child {{ idx + 1 }} age</span>
                    <input v-model.number="child.age" type="number" min="0" max="17" class="w-20 rounded-lg border border-gray-200 bg-gray-50/50 p-2 text-sm" />
                    <span class="flex-1 text-[11px] font-semibold text-[#0F7B52]">{{ childHint(child.age) }}</span>
                    <button type="button" class="text-gray-400 hover:text-red-600" @click="form.children.splice(idx, 1)">✕</button>
                  </div>
                  <p class="text-[11px] text-gray-400">Children get an age-based discount on per-person fares.</p>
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
              </div>

              <!-- Step 1: Customise -->
              <div v-if="currentStep === 1" class="space-y-4">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Customise your trip</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">Add extras to make your trip yours. Optional — skip if you don't need any.</p>
                </div>
                <div v-if="!customiseOptions.length" class="rounded-xl border border-dashed border-[#DBE2EA] bg-[#F4F7FB] px-4 py-6 text-center text-sm text-[#5F7185]">
                  No extras available right now — continue to the next step.
                </div>
                <label v-for="option in customiseOptions" :key="option._id"
                  class="flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition"
                  :class="selectedOptionIds.includes(option._id) ? 'border-[#0450A0] bg-[#0450A0]/5' : 'border-gray-200 hover:border-[#0450A0]/40'">
                  <div class="flex items-start gap-3">
                    <input type="checkbox" class="mt-1 h-4 w-4 rounded border-gray-300 text-[#0450A0]" :checked="selectedOptionIds.includes(option._id)" @change="toggleOption(option._id)" />
                    <div>
                      <p class="text-sm font-bold text-[#0B1B33]">{{ option.label }}</p>
                      <p class="text-[11px] text-[#5F7185]">{{ option.description }}</p>
                      <p class="mt-1 text-[11px] font-bold text-[#0450A0]">{{ money(option.price) }} {{ option.per === 'person' ? 'per person' : 'per booking' }}</p>
                    </div>
                  </div>
                  <span class="shrink-0 text-sm font-black text-[#0B1B33]">{{ money(optionAmount(option)) }}</span>
                </label>
              </div>

              <!-- Step 2: Protect -->
              <div v-if="currentStep === 2" class="space-y-4">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Protect your booking</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">Coverage for your trip — choose one option or continue without.</p>
                </div>
                <label class="flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition"
                  :class="!protectChoice ? 'border-[#0450A0] bg-[#0450A0]/5' : 'border-gray-200 hover:border-[#0450A0]/40'">
                  <input type="radio" name="protect" class="mt-1" :checked="!protectChoice" @change="protectChoice = ''" />
                  <div>
                    <p class="text-sm font-bold text-[#0B1B33]">No protection</p>
                    <p class="text-[11px] text-[#5F7185]">Continue without extra coverage</p>
                  </div>
                </label>
                <label v-for="option in protectOptions" :key="option._id"
                  class="flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition"
                  :class="protectChoice === option._id ? 'border-[#0450A0] bg-[#0450A0]/5' : 'border-gray-200 hover:border-[#0450A0]/40'">
                  <div class="flex items-start gap-3">
                    <input type="radio" name="protect" class="mt-1" :checked="protectChoice === option._id" @change="protectChoice = option._id" />
                    <div>
                      <p class="text-sm font-bold text-[#0B1B33]">{{ option.label }}</p>
                      <p class="text-[11px] text-[#5F7185]">{{ option.description }}</p>
                      <p class="mt-1 text-[11px] font-bold text-[#0450A0]">{{ money(option.price) }} {{ option.per === 'person' ? 'per person' : 'per booking' }}</p>
                    </div>
                  </div>
                  <span class="shrink-0 text-sm font-black text-[#0B1B33]">{{ money(optionAmount(option)) }}</span>
                </label>
              </div>

              <!-- Step 3: Summary -->
              <div v-if="currentStep === 3" class="space-y-4">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Review &amp; pay</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">Check your details before continuing to payment.</p>
                </div>
                <div class="space-y-2 rounded-xl bg-[#F4F7FB] p-4 text-sm">
                  <div class="flex justify-between gap-2"><span class="text-gray-500">Deal</span><span class="font-semibold text-[#0B1B33] text-right">{{ deal.name }}</span></div>
                  <div class="flex justify-between gap-2"><span class="text-gray-500">Price option</span><span class="font-semibold text-[#0B1B33]">{{ tierLabel }}</span></div>
                  <div class="flex justify-between gap-2"><span class="text-gray-500">Travellers</span><span class="font-semibold text-[#0B1B33]">{{ form.adults }} adult(s)<template v-if="form.children.length">, {{ form.children.length }} child(ren)</template></span></div>
                  <div v-if="form.travelDate" class="flex justify-between gap-2"><span class="text-gray-500">Travel date</span><span class="font-semibold text-[#0B1B33]">{{ formatDate(form.travelDate) }}</span></div>
                  <div class="flex justify-between gap-2"><span class="text-gray-500">Contact</span><span class="font-semibold text-[#0B1B33] text-right">{{ form.name }}<br />{{ form.email }}</span></div>
                </div>
                <div v-if="selectedOptionsDetails.length" class="space-y-1 rounded-xl border border-[#DBE2EA] p-4">
                  <p class="text-[10px] font-bold uppercase tracking-wider text-gray-400">Selected extras</p>
                  <div v-for="o in selectedOptionsDetails" :key="o._id" class="flex justify-between text-sm">
                    <span class="text-[#5F7185]">{{ o.label }}</span>
                    <span class="font-semibold text-[#0B1B33]">{{ money(optionAmount(o)) }}</span>
                  </div>
                </div>
                <div class="flex justify-between rounded-xl bg-[#F4F7FB] px-4 py-3">
                  <span class="text-xs font-bold uppercase tracking-wider text-gray-500">Total to pay</span>
                  <span class="text-lg font-black text-[#0B1B33]">{{ money(estimate) }}</span>
                </div>
                <button type="button" :disabled="submitting" class="w-full rounded-xl bg-[#0450A0] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60" @click="submit">
                  {{ submitting ? 'Please wait…' : 'Continue to payment' }}
                </button>
                <p class="text-center text-[11px] text-gray-400">You will be redirected to our secure payment page to complete payment.</p>
              </div>

              <!-- Navigation -->
              <div v-if="currentStep < 3" class="mt-5 flex items-center justify-between border-t border-[#EEF0F4] pt-4">
                <button v-if="currentStep > 0" type="button" class="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600" @click="currentStep--">Back</button>
                <span v-else />
                <button type="button" class="rounded-xl bg-[#0450A0] px-6 py-2.5 text-sm font-bold text-white" @click="next">Continue</button>
              </div>
              <div v-if="currentStep === 3" class="mt-5 border-t border-[#EEF0F4] pt-4">
                <button type="button" class="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600" @click="currentStep--">Back</button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { packagesApi } from '@/api_factory/modules/packages';
import { dealBookingsApi } from '@/api_factory/modules/dealBookings';
import { dealOptionsApi } from '@/api_factory/modules/dealOptions';
import CheckoutStepper from '~/components/checkout/CheckoutStepper.vue';

const route = useRoute();
const deal = ref<any>(null);
const loading = ref(true);
const error = ref('');
const submitting = ref(false);
const stepError = ref('');
const confirmation = ref<any>(null);

const steps = ['Details', 'Customise', 'Protect', 'Summary'];
const currentStep = ref(0);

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

const { formatFrom } = useCurrencyConvert()
const { currentCurrency } = useSettings()

const symbol = (currency: string) =>
  currency === 'NGN' ? '₦' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '$';
const money = (value: any) => formatFrom(value, deal.value?.currency || 'USD');

const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const form = reactive({
  tier: '', adults: 1, children: [] as Array<{ age: number }>, travelDate: '',
  name: '', email: '', phone: '', notes: '',
});

const addChild = () => form.children.push({ age: 8 });

const bands = computed(() => (Array.isArray(deal.value?.childPricing) ? deal.value.childPricing : []));
const isFamilyTier = computed(() => form.tier.startsWith('family'));
const bandFor = (age: number) => bands.value.find((b: any) => age >= b.minAge && age <= b.maxAge);
const childHint = (age: number) => {
  const band = bandFor(Number(age));
  return band ? `${band.label}: ${band.percent}% of adult fare` : 'No age band: full adult fare';
};

const peopleCount = computed(() => (form.adults || 1) + form.children.length);

/* ── Options ─────────────────────────────────────────────── */
const options = ref<any[]>([]);
const selectedOptionIds = ref<string[]>([]);

const customiseOptions = computed(() => options.value.filter((o) => o.group === 'customise'));
const protectOptions = computed(() => options.value.filter((o) => o.group === 'protect'));

const optionAmount = (option: any) =>
  Number(option.price || 0) * (option.per === 'person' ? peopleCount.value : 1);

const toggleOption = (id: string) => {
  const idx = selectedOptionIds.value.indexOf(id);
  if (idx >= 0) selectedOptionIds.value.splice(idx, 1);
  else selectedOptionIds.value.push(id);
};

const selectedOptionsDetails = computed(() =>
  [...customiseOptions.value, ...protectOptions.value].filter((o) => selectedOptionIds.value.includes(o._id)),
);

/** Single-choice protection step, backed by the shared selected ids. */
const protectChoice = computed({
  get: () =>
    selectedOptionIds.value.find((id) => protectOptions.value.some((o) => o._id === id)) || '',
  set: (id: string) => {
    selectedOptionIds.value = selectedOptionIds.value.filter(
      (x) => !protectOptions.value.some((o) => o._id === x),
    );
    if (id) selectedOptionIds.value.push(id);
  },
});

/* ── Pricing ─────────────────────────────────────────────── */
const breakdown = computed(() => {
  const t = tiers.value.find((x) => x.key === form.tier);
  if (!t) return [] as Array<{ label: string; amount: number }>;
  const people = peopleCount.value;
  const lines: Array<{ label: string; amount: number }> = [];

  if (form.tier.startsWith('family')) {
    const size = Number(form.tier.replace('family', '')) || 1;
    const units = Math.ceil(people / size);
    lines.push({ label: `${t.label} × ${units} package${units > 1 ? 's' : ''} (${people} people)`, amount: t.price * units });
  } else {
    lines.push({ label: `Adults × ${form.adults || 1}`, amount: t.price * (form.adults || 1) });
    form.children.forEach((child) => {
      const band = bandFor(Number(child.age));
      const percent = band ? Number(band.percent) : 100;
      lines.push({
        label: `${band?.label || 'Child'}, age ${child.age} (${percent}%)`,
        amount: (t.price * percent) / 100,
      });
    });
  }

  for (const option of selectedOptionsDetails.value) {
    lines.push({ label: option.label, amount: optionAmount(option) });
  }
  return lines;
});

const estimate = computed(() => breakdown.value.reduce((sum, line) => sum + line.amount, 0));
const tierLabel = computed(() => tiers.value.find((t) => t.key === form.tier)?.label || form.tier);

/* ── Navigation ──────────────────────────────────────────── */
const next = () => {
  stepError.value = '';
  if (currentStep.value === 0) {
    if (!form.name.trim()) { stepError.value = 'Please enter the lead traveller\'s name'; return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) { stepError.value = 'Please enter a valid email'; return; }
    if (!tiers.value.some((t) => t.key === form.tier)) { stepError.value = 'Please choose a price option'; return; }
    if (form.children.some((c) => c.age === null || c.age === undefined || c.age < 0 || c.age > 17)) {
      stepError.value = 'Enter an age between 0 and 17 for each child'; return;
    }
  }
  currentStep.value = Math.min(3, currentStep.value + 1);
};

onMounted(async () => {
  try {
    const res: any = await packagesApi.getById(String(route.query.id || ''));
    const payload = res?.data?.data ?? res?.data;
    if (!payload || !payload._id) throw new Error('Deal not found');
    deal.value = payload;
    form.tier = tiers.value[0]?.key || '';
    if (payload.validFrom) form.travelDate = String(payload.validFrom).slice(0, 10);

    try {
      const optRes: any = await dealOptionsApi.getPublic();
      options.value = optRes?.data?.data ?? optRes?.data ?? [];
    } catch { options.value = []; }
  } catch (e: any) {
    error.value = e?.message || 'Deal not available';
  } finally {
    loading.value = false;
  }
});

const submit = async () => {
  stepError.value = '';
  submitting.value = true;
  try {
    const res: any = await dealBookingsApi.create({
      dealId: deal.value._id,
      tier: form.tier,
      adults: form.adults,
      children: form.children.map((c) => Number(c.age)),
      options: selectedOptionIds.value,
      paymentCurrency: currentCurrency.value.code,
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
    confirmation.value = payload?.booking || payload || { reference: '—', paymentUrl: payload?.paymentUrl };
  } catch (e: any) {
    const msg = e?.response?.data?.message || e?.message || 'Could not create booking';
    stepError.value = Array.isArray(msg) ? msg.join(' · ') : msg;
  } finally {
    submitting.value = false;
  }
};
</script>
