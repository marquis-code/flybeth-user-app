<template>
  <div class="pkg-page">
    <p v-if="pending || redirecting" class="state">Loading{{ redirecting ? ' flights' : ' package' }}…</p>
    <p v-else-if="error" class="state">{{ error }}</p>

    <template v-else-if="pkg">
      <div class="hero" :style="pkg.images?.[0] ? { backgroundImage: `url(${pkg.images[0]})` } : {}">
        <div class="hero-shade" />
        <div class="hero-inner">
          <span v-if="pkg.dealType === 'flight' && (!pkg.source || pkg.source === 'business')" class="badge badge-curated">✈ Flybeth curated</span>
          <span v-if="discount" class="badge">{{ discount }}% off</span>
          <h1>{{ pkg.name }}</h1>
          <p class="meta">
            <span v-if="pkg.destination">📍 {{ pkg.destination }}</span>
            <span v-if="pkg.duration">🗓 {{ pkg.duration }} nights</span>
            <span v-if="pkg.stars">⭐ {{ pkg.stars }}-star</span>
          </p>
          <div class="price">
            <span class="from">From</span>
            <strong>{{ money(pkg.fromPrice || pkg.totalPrice) }}</strong>
            <s v-if="discount">{{ money(pkg.basePrice) }}</s>
            <span class="per">per person sharing</span>
          </div>
          <div v-if="compositionLabels.length" class="chips">
            <span v-for="label in compositionLabels" :key="label" class="chip">{{ label }}</span>
          </div>
        </div>
      </div>

      <div class="body">
        <div class="main">
          <h2>About this package</h2>
          <p class="description">{{ pkg.description }}</p>

          <template v-if="tierRows.length">
            <h2>Prices by occupancy</h2>
            <div class="tiers">
              <div v-for="tier in tierRows" :key="tier.key" class="tier">
                <span>{{ tier.label }}</span>
                <strong>{{ money(tier.value) }}</strong>
              </div>
            </div>
          </template>

          <template v-if="pkg.inclusions?.length">
            <h2>What's included</h2>
            <ul class="inclusions">
              <li v-for="item in pkg.inclusions" :key="item">{{ item }}</li>
            </ul>
          </template>

          <template v-if="pkg.exclusions?.length">
            <h2>Not included</h2>
            <ul class="exclusions">
              <li v-for="item in pkg.exclusions" :key="item">{{ item }}</li>
            </ul>
          </template>

          <template v-if="pkg.terms">
            <h2>Terms</h2>
            <p class="description">{{ pkg.terms }}</p>
          </template>
        </div>

        <aside class="card">
          <p class="card-title">Ready to go?</p>
          <ul class="facts">
            <li v-if="pkg.destination"><span>Destination</span><strong>{{ pkg.destination }}</strong></li>
            <li v-if="pkg.duration"><span>Duration</span><strong>{{ pkg.duration }} nights</strong></li>
            <li v-if="pkg.validUntil"><span>Travel until</span><strong>{{ formatDate(pkg.validUntil) }}</strong></li>
            <li><span>Provided by</span><strong>{{ sourceLabel }}</strong></li>
            <li v-if="pkg.bookingDeadline"><span>Book by</span><strong>{{ formatDate(pkg.bookingDeadline) }}</strong></li>
          </ul>
          <div v-if="pkg.contactPhone || pkg.contactEmail" class="contact">
            <p class="card-title">Talk to us</p>
            <a v-if="pkg.contactPhone" :href="`tel:${pkg.contactPhone}`">{{ pkg.contactPhone }}</a>
            <a v-if="pkg.contactEmail" :href="`mailto:${pkg.contactEmail}`">{{ pkg.contactEmail }}</a>
          </div>
          <NuxtLink :to="{ path: '/deals/book', query: { id: pkg._id } }" class="btn">Book this deal</NuxtLink>
          <NuxtLink to="/packages" class="link">Browse all packages</NuxtLink>
          <NuxtLink to="/contact" class="link">Ask a travel expert →</NuxtLink>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

const route = useRoute();
const config = useRuntimeConfig();

const pkg = ref<any>(null);
const pending = ref(true);
const error = ref('');
const redirecting = ref(false);

const { formatFrom } = useCurrencyConvert()

const sourceLabel = computed(() => {
  const source = String(pkg.value?.source || 'business');
  if (source === 'duffel') return 'Duffel';
  if (source === 'amadeus') return 'Amadeus';
  if (source === 'partner') return 'Partner';
  return 'Flybeth';
});

const discount = computed(() => Number(pkg.value?.discountPercentage) || 0);
const formatPrice = (value: any) =>
  Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });

const currency = computed(() => String(pkg.value?.currency || 'USD').toUpperCase());
const money = (value: any) => formatFrom(value, currency.value);

const TIER_LABELS: Record<string, string> = {
  single: 'Per person (single)',
  sharing: 'Per person sharing (double)',
  family3: 'Family of 3',
  family4: 'Family of 4',
  family5: 'Family of 5',
  family6: 'Family of 6',
  family8: 'Family of 8',
};

const tierRows = computed(() => {
  const tiers = pkg.value?.priceTiers || {};
  return Object.entries(TIER_LABELS)
    .filter(([key]) => Number(tiers[key]) > 0)
    .map(([key, label]) => ({ key, label, value: Number(tiers[key]) }));
});

const COMPOSITION_LABELS: Array<[string, string]> = [
  ['flight', 'Flights'], ['hotel', 'Hotel'], ['visa', 'Visa'],
  ['transfers', 'Transfers'], ['tours', 'Tours'], ['car', 'Car hire'],
];

const compositionLabels = computed(() => {
  const composition = pkg.value?.composition || {};
  return COMPOSITION_LABELS.filter(([key]) => composition[key]).map(([, label]) => label);
});
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const apiBase = String(config.public.apiBase || '').replace(/\/+$/, '');

/** Turn a configured origin/destination label into an IATA code. */
const resolveAirportCode = async (text: string): Promise<string> => {
  const raw = String(text || '').trim();
  const bracketed = raw.match(/\(([A-Za-z]{3})\)/);
  if (bracketed) return bracketed[1].toUpperCase();
  if (/^[A-Za-z]{3}$/.test(raw)) return raw.toUpperCase();
  try {
    const res: any = await $fetch(`${apiBase}/airports/search`, { params: { q: raw.replace(/\(.*\)/, '').trim() } });
    const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
    if (list[0]?.code) return String(list[0].code).toUpperCase();
  } catch {}
  return '';
};

onMounted(async () => {
  try {
    const res: any = await $fetch(`${apiBase}/packages/${route.params.id}`);
    const deal = res?.data ?? res;

    // Flight deals open the live flight-results flow (same page as a flight
    // search), with the curated deal highlighted above the supplier results.
    if (deal?.dealType === 'flight') {
      redirecting.value = true;
      const origin = (await resolveAirportCode(deal.departureCity || 'Lagos')) || 'LOS';
      const destination = await resolveAirportCode(deal.destination || '');
      const day = 86400000;
      const minDate = new Date(Date.now() + 14 * day);
      let departure = deal.validFrom ? new Date(deal.validFrom) : minDate;
      if (Number.isNaN(departure.getTime()) || departure < minDate) departure = minDate;
      const until = deal.validUntil ? new Date(deal.validUntil) : null;
      if (until && departure > until) departure = minDate;
      const nights = Number(deal.duration) || 0;
      const query: Record<string, string> = {
        origin,
        departureDate: departure.toISOString().slice(0, 10),
        adults: '1',
        cabinClass: 'economy',
        type: nights > 0 ? 'roundtrip' : 'oneway',
        deal: String(deal._id || route.params.id),
      };
      if (destination) query.destination = destination;
      if (nights > 0) {
        query.returnDate = new Date(departure.getTime() + nights * day).toISOString().slice(0, 10);
      }
      await navigateTo({ path: '/flights', query }, { replace: true });
      return;
    }

    pkg.value = deal;

    const image = pkg.value?.images?.[0] || 'https://flybeth.com/og-package.jpg';
    const title = `${pkg.value.name}${discount.value ? ` — ${discount.value}% off` : ''} | Flybeth`;
    const description = String(pkg.value.description || '').slice(0, 180);
    const url = `https://flybeth.com/packages/${route.params.id}`;

    useHead({
      title,
      link: [{ rel: 'canonical', href: url }],
      meta: [
        { name: 'description', content: description },
        { property: 'og:type', content: 'product' },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:image', content: image },
        { property: 'og:image:alt', content: pkg.value.name },
        { property: 'og:url', content: url },
        { property: 'og:site_name', content: 'Flybeth' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
        { name: 'twitter:image', content: image },
        { name: 'theme-color', content: '#0D1DAD' },
      ],
    });
  } catch (e: any) {
    error.value = 'This package is no longer available.';
  } finally {
    pending.value = false;
  }
});
</script>

<style scoped>
.pkg-page { max-width: 1120px; margin: 0 auto; padding: 0 20px 64px; }
.state { padding: 80px 0; text-align: center; color: #64748b; }
.hero { position: relative; margin-top: 20px; border-radius: 18px; overflow: hidden; min-height: 360px; background: #0d1dad center/cover no-repeat; display: flex; align-items: flex-end; }
.hero-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(11, 27, 51, .15) 0%, rgba(11, 27, 51, .88) 100%); }
.hero-inner { position: relative; padding: 32px; color: #fff; width: 100%; }
.badge { display: inline-block; background: #eb4405; color: #fff; font-size: 11px; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; padding: 5px 11px; border-radius: 999px; }
.hero h1 { font-size: clamp(28px, 4vw, 42px); margin: 12px 0 8px; letter-spacing: -.02em; font-weight: 900; }
.meta { display: flex; gap: 16px; flex-wrap: wrap; font-size: 13px; color: rgba(255, 255, 255, .85); margin: 0 0 14px; }
.price { display: flex; align-items: baseline; gap: 10px; }
.price .from { font-size: 12px; text-transform: uppercase; letter-spacing: .1em; color: rgba(255, 255, 255, .7); }
.price strong { font-size: 30px; font-weight: 900; }
.price s { color: rgba(255, 255, 255, .6); font-size: 15px; }
.price .per { font-size: 12px; color: rgba(255, 255, 255, .7); }
.body { display: grid; grid-template-columns: 1.6fr .9fr; gap: 28px; margin-top: 32px; }
.body .main > h2:first-child { margin-top: 0; }
h2 { font-size: 17px; margin: 28px 0 10px; color: #0b1b33; }
.description { font-size: 15px; line-height: 1.8; color: #44546a; margin: 0 0 26px; }
.inclusions { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.inclusions li { font-size: 14px; color: #334155; }
.inclusions li::before { content: '✓'; color: #0f7b52; font-weight: 900; margin-right: 8px; }
.exclusions { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.exclusions li { font-size: 14px; color: #64748b; }
.exclusions li::before { content: '✕'; color: #b91c1c; font-weight: 900; margin-right: 8px; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.chip { background: rgba(255,255,255,.16); border: 1px solid rgba(255,255,255,.3); color: #fff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
.tiers { display: grid; gap: 8px; margin-bottom: 26px; }
.tier { display: flex; justify-content: space-between; gap: 12px; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 14px; font-size: 14px; color: #334155; }
.tier strong { color: #0b1b33; }
.contact { margin-top: 14px; padding-top: 14px; border-top: 1px solid #eef0f4; display: grid; gap: 6px; }
.contact a { font-size: 13px; font-weight: 700; color: #0f7b52; text-decoration: none; }
.card { background: #fff; border: 1px solid #dbe2ea; border-radius: 14px; padding: 22px; align-self: start; position: sticky; top: 90px; }
.card-title { font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #8a97a8; margin: 0 0 14px; }
.facts { list-style: none; margin: 0 0 18px; padding: 0; display: grid; gap: 10px; }
.facts li { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
.facts span { color: #64748b; }
.facts strong { color: #0b1b33; font-weight: 700; }
.btn { display: block; text-align: center; background: #0f7b52; color: #fff; font-weight: 800; font-size: 14px; padding: 13px; border-radius: 9px; text-decoration: none; }
.link { display: block; text-align: center; margin-top: 12px; font-size: 13px; font-weight: 700; color: #0f7b52; text-decoration: none; }
@media (max-width: 860px) { .body { grid-template-columns: 1fr; } .card { position: static; } }

.badge-curated { background: #e8eeff; color: #0450a0; margin-right: 8px; }
</style>