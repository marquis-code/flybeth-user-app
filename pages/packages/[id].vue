<template>
  <div class="pkg-page">
    <p v-if="pending" class="state">Loading package…</p>
    <p v-else-if="error" class="state">{{ error }}</p>

    <template v-else-if="pkg">
      <div class="hero" :style="pkg.images?.[0] ? { backgroundImage: `url(${pkg.images[0]})` } : {}">
        <div class="hero-shade" />
        <div class="hero-inner">
          <span v-if="discount" class="badge">{{ discount }}% off</span>
          <h1>{{ pkg.name }}</h1>
          <p class="meta">
            <span v-if="pkg.destination">📍 {{ pkg.destination }}</span>
            <span v-if="pkg.duration">🗓 {{ pkg.duration }} nights</span>
            <span v-if="pkg.stars">⭐ {{ pkg.stars }}-star</span>
          </p>
          <div class="price">
            <span class="from">From</span>
            <strong>${{ formatPrice(pkg.totalPrice) }}</strong>
            <s v-if="discount">${{ formatPrice(pkg.basePrice) }}</s>
            <span class="per">per person</span>
          </div>
        </div>
      </div>

      <div class="body">
        <div class="main">
          <h2>About this package</h2>
          <p class="description">{{ pkg.description }}</p>

          <template v-if="pkg.inclusions?.length">
            <h2>What's included</h2>
            <ul class="inclusions">
              <li v-for="item in pkg.inclusions" :key="item">{{ item }}</li>
            </ul>
          </template>
        </div>

        <aside class="card">
          <p class="card-title">Ready to go?</p>
          <ul class="facts">
            <li v-if="pkg.destination"><span>Destination</span><strong>{{ pkg.destination }}</strong></li>
            <li v-if="pkg.duration"><span>Duration</span><strong>{{ pkg.duration }} nights</strong></li>
            <li v-if="pkg.validUntil"><span>Valid until</span><strong>{{ formatDate(pkg.validUntil) }}</strong></li>
          </ul>
          <NuxtLink to="/packages" class="btn">Browse all packages</NuxtLink>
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

const discount = computed(() => Number(pkg.value?.discountPercentage) || 0);
const formatPrice = (value: any) =>
  Number(value || 0).toLocaleString('en-US', { maximumFractionDigits: 0 });
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const apiBase = String(config.public.apiBase || '').replace(/\/+$/, '');

onMounted(async () => {
  try {
    const res: any = await $fetch(`${apiBase}/packages/${route.params.id}`);
    pkg.value = res?.data ?? res;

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
h2 { font-size: 17px; margin: 0 0 10px; color: #0b1b33; }
.description { font-size: 15px; line-height: 1.8; color: #44546a; margin: 0 0 26px; }
.inclusions { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.inclusions li { font-size: 14px; color: #334155; }
.inclusions li::before { content: '✓'; color: #0f7b52; font-weight: 900; margin-right: 8px; }
.card { background: #fff; border: 1px solid #dbe2ea; border-radius: 14px; padding: 22px; align-self: start; position: sticky; top: 90px; }
.card-title { font-size: 12px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; color: #8a97a8; margin: 0 0 14px; }
.facts { list-style: none; margin: 0 0 18px; padding: 0; display: grid; gap: 10px; }
.facts li { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
.facts span { color: #64748b; }
.facts strong { color: #0b1b33; font-weight: 700; }
.btn { display: block; text-align: center; background: #0f7b52; color: #fff; font-weight: 800; font-size: 14px; padding: 13px; border-radius: 9px; text-decoration: none; }
.link { display: block; text-align: center; margin-top: 12px; font-size: 13px; font-weight: 700; color: #0f7b52; text-decoration: none; }
@media (max-width: 860px) { .body { grid-template-columns: 1fr; } .card { position: static; } }
</style>
