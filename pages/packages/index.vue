<template>
  <div class="pk-root" @mousedown="handleGlobalMousedown">
    <FullScreenLoader :show="loading" moduleName="Packages" />

    <!-- ═══════════════ HERO / SEARCH ═══════════════ -->
    <section class="pk-hero relative z-30 bg-[#0D1DAD]">
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="absolute inset-0 bg-[radial-gradient(125%_120%_at_50%_-25%,#1A2ED4_0%,#0D1DAD_46%,#0A1485_100%)]"></div>
        <div
          class="absolute inset-0 opacity-[0.20]"
          style="background-image: radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px); background-size: 24px 24px;"
        ></div>
        <div class="absolute -right-24 top-6 h-72 w-72 rounded-full bg-[#EB4405]/20 blur-3xl"></div>
        <div class="absolute -left-20 bottom-0 h-60 w-60 rounded-full bg-[#3B82F6]/25 blur-3xl"></div>
      </div>

      <div class="pk-wrap relative z-10">

        <!-- Dynamic headline -->
        <div class="pk-headline">
          <span class="pk-eyebrow text-white/70">✦ Vacation Packages</span>
          <h1 class="pk-h1 text-white">
            <template v-if="searchQuery.destination">
              Escaping to <span class="text-[#FF8A00]">{{ searchQuery.destination }}</span>
            </template>
            <template v-else>
              Discover <span class="text-[#FF8A00]">dream getaways.</span>
            </template>
          </h1>
        </div>

        <!-- ── SEARCH BAR ── -->
        <div class="pk-bar">

          <!-- DESTINATION field -->
          <div class="pk-fld-wrap" style="flex: 1;">
            <LocationPicker 
              v-model="searchQuery.destination" 
              label="Destination" 
              placeholder="Where to?" 
            />
          </div>

          <!-- DURATION field -->
          <div class="pk-fld pk-fld--dur" :class="{ 'pk-fld--active': activeField === 'dur' }" ref="durRef">
            <div class="pk-fld-inner" @click="openField('dur')">
              <svg class="pk-fld-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              <div class="pk-fld-text">
                <span class="pk-fld-lbl">Duration</span>
                <span class="pk-fld-val" :class="{ 'pk-fld-val--set': searchQuery.duration }">
                  {{ searchQuery.duration ? searchQuery.duration + ' nights' : 'Any length' }}
                </span>
              </div>
            </div>
            <Transition name="fd">
              <div v-if="activeField === 'dur'" class="pk-drop pk-drop--dur">
                <span class="pk-drop-sec-label" style="padding: 14px 14px 8px; display: block;">Nights away</span>
                <div class="pk-dur-grid">
                  <button v-for="d in durationOptions" :key="d.value"
                    class="pk-dur-btn"
                    :class="{ 'pk-dur-btn--on': searchQuery.duration === d.value }"
                    @click="searchQuery.duration = d.value; activeField = null">
                    <span class="pk-dur-num">{{ d.label }}</span>
                    <span class="pk-dur-sub">{{ d.sub }}</span>
                  </button>
                </div>
              </div>
            </Transition>
          </div>

          <!-- BUDGET field -->
          <div class="pk-fld pk-fld--bud" :class="{ 'pk-fld--active': activeField === 'bud' }" ref="budRef">
            <div class="pk-fld-inner" @click="openField('bud')">
              <svg class="pk-fld-ico" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
              <div class="pk-fld-text">
                <span class="pk-fld-lbl">Budget</span>
                <span class="pk-fld-val" :class="{ 'pk-fld-val--set': searchQuery.budget }">
                  {{ searchQuery.budget ? searchQuery.budget : 'Any budget' }}
                </span>
              </div>
            </div>
            <Transition name="fd">
              <div v-if="activeField === 'bud'" class="pk-drop pk-drop--bud">
                <span class="pk-drop-sec-label" style="padding: 14px 14px 8px; display: block;">Price range</span>
                <div class="pk-bud-list">
                  <button v-for="b in budgetOptions" :key="b.value"
                    class="pk-bud-btn"
                    :class="{ 'pk-bud-btn--on': searchQuery.budget === b.value }"
                    @click="searchQuery.budget = b.value; activeField = null">
                    <span class="pk-bud-dot" :class="`pk-bud-dot--${b.tier}`"></span>
                    {{ b.label }}
                  </button>
                </div>
              </div>
            </Transition>
          </div>

          <!-- SEARCH BTN -->
          <button class="pk-search-btn" :class="{ 'pk-search-btn--busy': loading }" @click="handleSearch">
            <span class="pk-search-inner">
              <svg v-if="!loading" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              <span v-if="loading" class="pk-spin"></span>
              <span>{{ loading ? 'Searching' : 'Search' }}</span>
            </span>
          </button>

        </div><!-- /pk-bar -->
      </div><!-- /pk-wrap -->
    </section>

    <!-- ═══════════════ MAIN BODY ═══════════════ -->
    <div class="pk-wrap pk-main">

      <!-- Category pills -->
      <div class="pk-cats mt-6">
        <button
          class="pk-cat"
          :class="{ 'pk-cat--on': !activeCategory }"
          @click="activeCategory = ''"
        >
          <span>All Packages</span>
        </button>
        <button v-for="c in categories" :key="c.value"
          class="pk-cat"
          :class="{ 'pk-cat--on': activeCategory === c.value }"
          @click="activeCategory = activeCategory === c.value ? '' : c.value">
          <component :is="c.icon" class="w-4 h-4 mr-1.5" />
          <span>{{ c.label }}</span>
        </button>
      </div>

      <!-- Featured packages -->
      <Transition name="pk-fade">
        <div v-if="featuredPackages.length && !loading" class="pk-featured-section">
          <div class="pk-sec-hd">
            <div>
              <span class="pk-sec-label">Hand-Picked</span>
              <h2 class="pk-sec-title">Elite Curations</h2>
            </div>
            <span class="pk-sec-hint">{{ featuredPackages.length }} featured deals</span>
          </div>
          <div class="pk-featured-grid">
            <div v-for="pkg in featuredPackages.slice(0, 3)" :key="pkg._id || pkg.id"
              class="pk-featured-card"
              @click="selectPackage(pkg)">
              <div class="pk-fc-img-wrap">
                <img v-if="pkg.image || pkg.thumbnail || pkg.images?.[0]" :src="pkg.image || pkg.thumbnail || pkg.images?.[0]" :alt="pkg.name" class="pk-fc-img" />
                <div v-else class="pk-fc-img-ph">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </div>
                <div class="pk-fc-badge">✦ Featured</div>
                <div class="pk-fc-overlay"></div>
              </div>
              <div class="pk-fc-body">
                <div class="pk-fc-meta">
                  <span class="pk-fc-dest">{{ pkg.destination || pkg.name }}</span>
                  <span v-if="pkg.duration" class="pk-fc-dur">{{ pkg.duration }} nights</span>
                </div>
                <h3 class="pk-fc-title">{{ pkg.name }}</h3>
                <p v-if="pkg.description" class="pk-fc-desc">{{ pkg.description }}</p>
                <div class="pk-fc-footer">
                  <div class="pk-fc-price">
                    <span class="pk-fc-from">from</span>
                    <span class="pk-fc-amt">{{ formatFrom(packagePrice(pkg), pkg.currency) }}</span>
                    <span class="pk-fc-per">/ person</span>
                  </div>
                  <button class="pk-fc-btn">View deal →</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>

      <!-- Body grid -->
      <div class="pk-body">

        <!-- Sidebar -->
        <aside class="pk-sidebar" :class="{ 'pk-sidebar--open': mobileFilters }">
          <div class="pk-sbar">
            <div class="pk-sbar-hd">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              <span>Refine results</span>
              <button class="pk-reset" @click="clearFilters">Reset</button>
            </div>

            <div class="pk-sb-block">
              <p class="pk-sb-label">Category</p>
              <div class="pk-chips">
                <button v-for="c in categories" :key="c.value"
                  class="pk-chip"
                  :class="{ 'pk-chip--on': activeCategory === c.value }"
                  @click="activeCategory = activeCategory === c.value ? '' : c.value">
                  <component :is="c.icon" class="w-4 h-4 mr-1.5 inline-block" /> {{ c.label }}
                </button>
              </div>
            </div>

            <div class="pk-sb-block">
              <p class="pk-sb-label">Duration</p>
              <div class="pk-chips">
                <button v-for="d in durationOptions" :key="d.value"
                  class="pk-chip"
                  :class="{ 'pk-chip--on': searchQuery.duration === d.value }"
                  @click="searchQuery.duration = searchQuery.duration === d.value ? null : d.value">
                  {{ d.label }}
                </button>
              </div>
            </div>

            <div class="pk-sb-block">
              <p class="pk-sb-label">Max price <strong>{{ formatAmount(maxPriceFilter) }}</strong></p>
              <div class="pk-range-wrap">
                <input type="range" :min="minPrice" :max="maxPrice" step="50" v-model.number="maxPriceFilter" class="pk-range" />
                <div class="pk-range-ends">
                  <span>{{ formatAmount(minPrice) }}</span>
                  <span>{{ formatAmount(maxPrice) }}</span>
                </div>
              </div>
            </div>

            <div class="pk-sb-block">
              <p class="pk-sb-label">Star rating</p>
              <div class="pk-chips">
                <button v-for="s in [5, 4, 3]" :key="s"
                  class="pk-chip"
                  :class="{ 'pk-chip--on': activeStars.includes(s) }"
                  @click="toggleStar(s)">
                  {{ '★'.repeat(s) }}
                </button>
              </div>
            </div>
          </div>
        </aside>

        <!-- Results -->
        <div class="pk-results">

          <!-- Toolbar -->
          <div v-if="filteredPackages.length || loading" class="pk-toolbar">
            <span class="pk-rcount">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
              {{ filteredPackages.length }} packages found
            </span>
            <div class="pk-toolbar-r">
              <div class="pk-sort-wrap" ref="sortRef">
                <button class="pk-sort-btn" @click="sortOpen = !sortOpen">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M6 12h12M9 18h6"/></svg>
                  {{ currentSort.label }}
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="pk-chev" :class="{ 'pk-chev--up': sortOpen }"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                <Transition name="fd">
                  <div v-if="sortOpen" class="pk-sort-panel">
                    <button v-for="o in sortOptions" :key="o.value"
                      class="pk-sort-opt"
                      :class="{ 'pk-sort-opt--on': sortBy === o.value }"
                      @click="sortBy = o.value; sortOpen = false">
                      <span class="pk-sort-dot" :class="{ 'pk-sort-dot--on': sortBy === o.value }"></span>
                      {{ o.label }}
                    </button>
                  </div>
                </Transition>
              </div>
              <button class="pk-filter-mob" @click="mobileFilters = !mobileFilters">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
                Filters
                <span v-if="activeFilterCount" class="pk-badge">{{ activeFilterCount }}</span>
              </button>
            </div>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="pk-loading">
            <div v-for="n in 6" :key="n" class="pk-skel-card">
              <div class="pk-sk pk-sk--img"></div>
              <div class="pk-sk-body">
                <div class="pk-sk pk-sk--tag"></div>
                <div class="pk-sk pk-sk--lg"></div>
                <div class="pk-sk pk-sk--sm"></div>
                <div class="pk-sk-footer">
                  <div class="pk-sk pk-sk--price"></div>
                  <div class="pk-sk pk-sk--btn"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty -->
          <div v-else-if="!filteredPackages.length" class="pk-empty">
            <div class="pk-empty-ico">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
            </div>
            <h3 class="pk-empty-h">No packages found</h3>
            <p class="pk-empty-p">Try a different destination or widen your filters to see more options.</p>
            <button class="pk-empty-btn" @click="clearFilters(); searchQuery.destination = 'Maldives'; handleSearch()">Explore Maldives</button>
          </div>

          <!-- Package grid -->
          <div v-else class="pk-grid">
            <div v-for="pkg in paginatedPackages" :key="pkg._id || pkg.id"
              class="pk-card"
              @click="selectPackage(pkg)">
              <!-- Image -->
              <div class="pk-card-img-wrap">
                <img v-if="pkg.image || pkg.thumbnail || pkg.images?.[0]" :src="pkg.image || pkg.thumbnail || pkg.images?.[0]" :alt="pkg.name" class="pk-card-img" />
                <div v-else class="pk-card-img-ph">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg>
                </div>
                <!-- Badges -->
                <div class="pk-card-badges">
                  <span v-if="pkg.featured" class="pk-badge-tag pk-badge-tag--feat">✦ Featured</span>
                  <span v-if="pkg.discount" class="pk-badge-tag pk-badge-tag--disc">{{ pkg.discount }}% off</span>
                  <span v-if="pkg.dealType === 'flight' && (!pkg.source || pkg.source === 'business')" class="pk-badge-tag pk-badge-tag--curated">✈ Flybeth curated</span>
                </div>
                <!-- Star rating -->
                <div v-if="pkg.stars" class="pk-card-stars">
                  <span v-for="s in pkg.stars" :key="s">★</span>
                </div>
              </div>

              <!-- Body -->
              <div class="pk-card-body">
                <div class="pk-card-meta">
                  <span class="pk-card-dest">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    {{ pkg.destination || pkg.name }}
                  </span>
                  <span v-if="pkg.duration" class="pk-card-dur">{{ pkg.duration }}N</span>
                </div>

                <h3 class="pk-card-title">{{ pkg.name }}</h3>

                <p v-if="pkg.description" class="pk-card-desc">{{ pkg.description }}</p>

                <!-- Inclusions -->
                <div v-if="pkg.inclusions?.length" class="pk-incl">
                  <span v-for="inc in pkg.inclusions.slice(0,3)" :key="inc" class="pk-incl-chip">{{ inc }}</span>
                </div>

                <div class="pk-card-footer">
                  <div class="pk-card-price">
                    <span class="pk-card-from">from</span>
                    <span class="pk-card-amt">{{ formatFrom(packagePrice(pkg), pkg.currency) }}</span>
                    <span class="pk-card-per">/ person</span>
                  </div>
                  <button class="pk-card-btn" @click="selectPackage(pkg)">View →</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination Controls -->
          <div v-if="totalPages > 1" class="pk-pagination">
            <button 
              @click="currentPage--" 
              :disabled="currentPage === 1"
              class="pk-page-btn"
            >
              Previous
            </button>
            <span class="pk-page-info">
              Page {{ currentPage }} of {{ totalPages }}
            </span>
            <button 
              @click="currentPage++" 
              :disabled="currentPage === totalPages"
              class="pk-page-btn"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile filter overlay -->
    <Transition name="pk-ov">
      <div v-if="mobileFilters" class="pk-overlay" @click.self="mobileFilters = false"></div>
    </Transition>

  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'no-footer' })

import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useFetchAllPackages } from '~/composables/modules/packages/useFetchAllPackages'
import { useFetchFeaturedPackages } from '~/composables/modules/packages/useFetchFeaturedPackages'
import { useSettings } from '@/composables/useSettings'
import LocationPicker from '@/components/LocationPicker.vue'

const route = useRoute()
const { formatPrice } = useSettings()
const { convert, formatAmount, formatFrom } = useCurrencyConvert()

const { loading, packages, fetchAllPackages } = useFetchAllPackages()
const { featuredPackages, fetchFeaturedPackages } = useFetchFeaturedPackages()

// ── Refs ──────────────────────────────────────────────────────────────
const activeField = ref<string | null>(null)
const durRef = ref<HTMLElement | null>(null)
const budRef = ref<HTMLElement | null>(null)
const sortRef = ref<HTMLElement | null>(null)
const sortOpen = ref(false)
const mobileFilters = ref(false)
const activeCategory = ref('')
const activeStars = ref<number[]>([])
const maxPriceFilter = ref(99999)
const sortBy = ref('recommended')

const currentPage = ref(1)
const itemsPerPage = 6

const searchQuery = ref({ destination: '', duration: null as number | null, budget: '' })

// ── Data ─────────────────────────────────────────────────────────────
import { Umbrella, Building2, Binoculars, Gem, MountainSnow, Heart, Users, Landmark } from 'lucide-vue-next'

// Packages have no `category` field. The chips match real package content:
// `terms` are compared (case-insensitively) against the name, destination,
// description and inclusions of each package, so every chip can actually
// return results instead of emptying the grid.
const categories = [
  { value: 'beach', label: 'Beach', icon: Umbrella, terms: ['beach', 'island', 'maldives', 'seychelles', 'bali', 'overwater'] },
  { value: 'city', label: 'City Break', icon: Building2, terms: ['city', 'urban', 'dubai', 'paris'] },
  { value: 'safari', label: 'Safari', icon: Binoculars, terms: ['safari', 'desert'] },
  { value: 'luxury', label: 'Luxury', icon: Gem, terms: ['luxury', '5-star', 'villa', 'chalet', 'resort'] },
  { value: 'adventure', label: 'Adventure', icon: MountainSnow, terms: ['adventure', 'ski', 'alps', 'snorkel', 'hike'] },
  { value: 'honeymoon', label: 'Honeymoon', icon: Heart, terms: ['romantic', 'honeymoon', 'private villa'] },
  { value: 'family', label: 'Family', icon: Users, terms: ['family', 'all-inclusive', 'kids', 'breakfast'] },
  { value: 'cultural', label: 'Cultural', icon: Landmark, terms: ['cultural', 'temple', 'museum', 'eiffel', 'heritage', 'cruise'] },
]

const durationOptions = [
  { value: 3, label: '3 nights', sub: 'Weekend' },
  { value: 5, label: '5 nights', sub: 'Short break' },
  { value: 7, label: '7 nights', sub: 'Classic' },
  { value: 10, label: '10 nights', sub: 'Extended' },
  { value: 14, label: '14 nights', sub: 'Fortnight' },
]

const budgetOptions = [
  { value: 'Economy', label: 'Economy (under $1,000)', tier: 'eco' },
  { value: 'Standard', label: 'Standard ($1,000 – $2,500)', tier: 'std' },
  { value: 'Premium', label: 'Premium ($2,500 – $5,000)', tier: 'pre' },
  { value: 'Luxury', label: 'Luxury ($5,000+)', tier: 'lux' },
]

const sortOptions = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price_asc', label: 'Price — low to high' },
  { value: 'price_desc', label: 'Price — high to low' },
  { value: 'duration', label: 'Duration — shortest' },
]

const currentSort = computed(() => sortOptions.find(o => o.value === sortBy.value)!)

// ── Field management ──────────────────────────────────────────────────
const openField = (field: string) => {
  activeField.value = activeField.value === field ? null : field
}

const handleGlobalMousedown = (e: MouseEvent) => {
  const refs: Record<string, any> = { dur: durRef, bud: budRef }
  if (activeField.value) {
    const r = refs[activeField.value]?.value
    if (r && !r.contains(e.target as Node)) activeField.value = null
  }
  if (sortRef.value && !sortRef.value.contains(e.target as Node)) sortOpen.value = false
}

// ── Filters & computed ────────────────────────────────────────────────
/**
 * Packages have NO `price` field. `totalPrice` is the FINAL customer price
 * (charged as-is) and `basePrice` is the pre-discount price, so both the
 * filters and the payload read `totalPrice ?? basePrice`.
 */
const packagePrice = (p: any): number => {
  const value = p?.totalPrice ?? p?.basePrice ?? 0
  const num = typeof value === 'number' ? value : parseFloat(String(value ?? ''))
  return Number.isFinite(num) ? num : 0
}

const packageDuration = (p: any): number => {
  const num = Number(p?.duration)
  return Number.isFinite(num) ? num : 0
}

/** Case-insensitive text match used by the category chips. */
const packageMatchesCategory = (p: any, category: string): boolean => {
  if (!category) return true
  const chip = categories.find((c) => c.value === category)
  if (!chip) return true
  // Exact packageType match first (e.g. a future `hotel+flight` chip)…
  if (String(p?.packageType || '').toLowerCase() === category.toLowerCase()) return true
  // …then the theme keywords against everything the customer can read.
  const haystack = [
    p?.name,
    p?.destination,
    p?.description,
    ...(Array.isArray(p?.inclusions) ? p.inclusions : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return chip.terms.some((term) => haystack.includes(term.toLowerCase()))
}

const priceInSelected = (p: any) => convert(packagePrice(p), p?.currency || 'USD')
const minPrice = computed(() => {
  const prices = (packages.value || []).map(priceInSelected).filter((p: number) => p > 0)
  if (!prices.length) return 0
  return Math.floor(Math.min(...prices))
})
const maxPrice = computed(() => {
  const prices = (packages.value || []).map(priceInSelected).filter((p: number) => p > 0)
  if (!prices.length) return 10000
  return Math.max(1000, Math.ceil(Math.max(...prices)))
})
watch(maxPrice, v => { maxPriceFilter.value = v }, { immediate: true })

const filteredPackages = computed(() => {
  if (!packages.value) return []
  const q = String(searchQuery.value.destination || '').trim().toLowerCase()
  const duration = searchQuery.value.duration
  return packages.value.filter((p: any) => {
    const price = priceInSelected(p)
    if (price > maxPriceFilter.value) return false
    if (!packageMatchesCategory(p, activeCategory.value)) return false
    if (activeStars.value.length && !activeStars.value.includes(p.stars)) return false
    // Destination + duration are filtered client-side as well so they keep
    // working even when the request is served from cache.
    if (duration && packageDuration(p) > Number(duration)) return false
    if (q && !`${p.destination || ''} ${p.name || ''}`.toLowerCase().includes(q)) return false
    return true
  })
})

const sortedPackages = computed(() =>
  [...filteredPackages.value].sort((a: any, b: any) => {
    const pa = priceInSelected(a)
    const pb = priceInSelected(b)
    if (sortBy.value === 'price_asc') return pa - pb
    if (sortBy.value === 'price_desc') return pb - pa
    if (sortBy.value === 'duration') return (packageDuration(a) || 99) - (packageDuration(b) || 99)
    return 0
  })
)

const paginatedPackages = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage
  return sortedPackages.value.slice(start, start + itemsPerPage)
})

const totalPages = computed(() => Math.ceil(sortedPackages.value.length / itemsPerPage))

watch([filteredPackages, sortBy], () => {
  currentPage.value = 1
})

const activeFilterCount = computed(() =>
  (activeCategory.value ? 1 : 0) + activeStars.value.length + (maxPriceFilter.value < maxPrice.value ? 1 : 0)
)

// ── Actions ───────────────────────────────────────────────────────────
const handleSearch = () => {
  activeField.value = null
  fetchAllPackages({ q: searchQuery.value.destination, duration: searchQuery.value.duration, ...(route.query.type ? { type: String(route.query.type) } : {}) })
}

const selectPackage = (pkg: any) => {
  if (!pkg) return
  // The FULL package object is stored: the checkout page reads
  // `flightDetails` / `stayDetails` off it to price `dyn_` package ids.
  try { sessionStorage.setItem('selectedPackage', JSON.stringify(pkg)) } catch {}
  if (import.meta.client) {
    sessionStorage.setItem('flybeth_checkout_payload', JSON.stringify({
      type: 'package',
      id: String(pkg._id || pkg.id || 'unknown'),
      name: String(pkg.name || 'Travel package'),
      // `totalPrice` is the final customer price and is charged as-is.
      price: packagePrice(pkg),
    }))
  }
  navigateTo({ path: '/checkout' })
}

const toggleStar = (s: number) => {
  const i = activeStars.value.indexOf(s)
  if (i >= 0) activeStars.value.splice(i, 1); else activeStars.value.push(s)
}

const clearFilters = () => {
  activeCategory.value = ''
  activeStars.value = []
  maxPriceFilter.value = maxPrice.value
  searchQuery.value.duration = null
}

onMounted(() => {
  if (import.meta.client) {
    try {
      const saved = localStorage.getItem('flybeth_last_packages_search')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.destination) searchQuery.value.destination = String(parsed.destination)
        if (parsed.duration) searchQuery.value.duration = Number(parsed.duration)
      }
    } catch(e) {}
  }
  fetchFeaturedPackages()
  handleSearch()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@1,700&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

.pk-root {
  min-height: 100vh;
  background: #fff;
  font-family: 'Satoshi', sans-serif;
  color: #111;
}

.pk-wrap {
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 24px;
}

/* ── Hero ──────────────────────────────────────────────────────────── */
.pk-hero {
  background: #0D1DAD;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 44px 0 56px;
  position: relative;
  overflow: visible;
}

.pk-hero-bg { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }

.pk-headline { margin-bottom: 28px; position: relative; z-index: 10; }
.pk-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255, 255, 255, 0.7); display: block; margin-bottom: 10px; }
.pk-h1 { font-family: 'Satoshi', sans-serif; font-size: clamp(26px, 4vw, 44px); font-weight: 800; line-height: 1.12; color: #ffffff; letter-spacing: -0.03em; }
.pk-h1 em, .pk-h1 span { font-style: normal; color: #FF8A00; }

/* ── Search bar ────────────────────────────────────────────────────── */
.pk-bar {
  background: #fff;
  border: 1.5px solid #e0e0d8;
  border-radius: 16px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.06);
  display: flex;
  align-items: stretch;
  position: relative;
  z-index: 50;
  overflow: visible;
  padding: 8px;
  gap: 8px;
}

.pk-fld { position: relative; flex: 1; min-width: 0; }
.pk-fld--dest { flex: 2; }
.pk-fld--dur { flex: 1.2; }
.pk-fld--bud { flex: 1.4; }

.pk-fld-wrap {
  border: 1px solid #e0e0d8;
  border-radius: 12px;
  background: #fff;
}

.pk-fld-inner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  height: 100%;
  cursor: pointer;
  border: 1px solid #e0e0d8;
  border-radius: 12px;
  transition: all 0.15s;
  background: #fff;
  min-width: 0;
}
.pk-fld-inner:hover { border-color: #1d7a4f; background: #f0f7f3; }
.pk-fld--active .pk-fld-inner { border-color: #1d7a4f; background: #f0f7f3; }

.pk-fld-ico { color: #aaa; flex-shrink: 0; }
.pk-fld-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; overflow: hidden; }
.pk-fld-lbl { font-size: 9px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #bbb; white-space: nowrap; }
.pk-fld-val { font-size: 13px; font-weight: 500; color: #bbb; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pk-fld-val--set { color: #111; }

/* Search button */
.pk-search-btn {
  flex-shrink: 0;
  background: #0D1DAD;
  border: none;
  border-radius: 9999px;
  color: #fff;
  font-family: 'Satoshi', sans-serif;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  padding: 0 28px;
  margin: 6px;
  min-width: 100px;
  transition: all 0.2s;
  align-self: stretch;
}
.pk-search-btn:hover { background: #002a66; }
.pk-search-btn--busy { opacity: 0.75; cursor: wait; }
.pk-search-inner { display: flex; align-items: center; justify-content: center; gap: 7px; white-space: nowrap; }
.pk-spin { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Dropdowns ─────────────────────────────────────────────────────── */
.pk-drop {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  background: #fff;
  border: 1px solid #e0e0d8;
  border-radius: 14px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.05);
  z-index: 999;
  overflow: hidden;
}

.pk-drop--dest { width: max(300px, 100%); min-width: 300px; max-width: 400px; }
.pk-drop--dur { width: 260px; }
.pk-drop--bud { width: 280px; }

.pk-drop-search {
  display: flex; align-items: center; gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid #f0f0ea;
  background: #fafaf8;
  color: #aaa;
}
.pk-drop-input { flex: 1; border: none; background: transparent; font-family: 'Satoshi', sans-serif; font-size: 13px; font-weight: 400; color: #111; outline: none; min-width: 0; }
.pk-drop-input::placeholder { color: #ccc; }
.pk-drop-clear { background: none; border: none; color: #bbb; cursor: pointer; padding: 2px; display: flex; align-items: center; transition: color 0.15s; }
.pk-drop-clear:hover { color: #111; }

.pk-drop-section { padding: 14px; }
.pk-drop-sec-label { font-size: 9px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #bbb; display: block; margin-bottom: 10px; }

.pk-drop-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; }
.pk-pop-item {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 10px;
  background: #f8f8f5;
  border: none; border-radius: 10px;
  cursor: pointer;
  transition: background 0.12s;
  text-align: left;
}
.pk-pop-item:hover { background: #edf5f1; }
.pk-pop-flag { font-size: 16px; line-height: 1; }
.pk-pop-name { font-size: 12px; font-weight: 600; color: #111; }

.pk-drop-results { padding: 8px; }
.pk-loc-result {
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 9px 10px;
  background: none; border: none; border-radius: 8px;
  cursor: pointer; font-family: 'Satoshi', sans-serif;
  transition: background 0.12s; color: #555; text-align: left;
}
.pk-loc-result:hover { background: #f5f5f0; }
.pk-loc-city { font-size: 13px; font-weight: 500; color: #111; flex: 1; text-align: left; }
.pk-drop-empty { padding: 16px; text-align: center; font-size: 12px; color: #bbb; }

/* Duration grid */
.pk-dur-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 10px 14px 14px; }
.pk-dur-btn {
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 10px 8px;
  background: #fafaf7; border: 1.5px solid transparent;
  border-radius: 10px; cursor: pointer;
  transition: all 0.14s; text-align: center;
}
.pk-dur-btn:hover { border-color: #cce8d8; }
.pk-dur-btn--on { background: #edf5f1; border-color: #1d7a4f; }
.pk-dur-num { font-size: 12px; font-weight: 600; color: #111; }
.pk-dur-sub { font-size: 9px; color: #bbb; font-weight: 500; }
.pk-dur-btn--on .pk-dur-num { color: #1d7a4f; }

/* Budget list */
.pk-bud-list { padding: 8px 8px 12px; }
.pk-bud-btn {
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 9px 11px;
  background: none; border: none; border-radius: 8px;
  font-family: 'Satoshi', sans-serif; font-size: 12px; font-weight: 500;
  color: #333; cursor: pointer; text-align: left;
  transition: background 0.12s;
}
.pk-bud-btn:hover { background: #f5f5f0; }
.pk-bud-btn--on { font-weight: 600; color: #1d7a4f; background: #f0f7f3; }
.pk-bud-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.pk-bud-dot--eco { background: #aaa; }
.pk-bud-dot--std { background: #60a5fa; }
.pk-bud-dot--pre { background: #f59e0b; }
.pk-bud-dot--lux { background: #1d7a4f; }

/* ── Main content ──────────────────────────────────────────────────── */
.pk-main { padding-top: 64px; padding-bottom: 60px; }

/* Category pills */
.pk-cats {
  display: flex;
  flex-wrap: nowrap;
  overflow-x: auto;
  gap: 8px;
  margin-bottom: 28px;
  padding: 4px 2px 10px;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.pk-cats::-webkit-scrollbar {
  display: none;
}
.pk-cat {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  background: #fff;
  border: 1.5px solid #e2e8f0;
  border-radius: 9999px;
  font-family: 'Satoshi', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: #334155;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
}
.pk-cat:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
}
.pk-cat--on {
  background: #0D1DAD;
  border-color: #0D1DAD;
  color: #fff;
  box-shadow: 0 4px 12px rgba(13, 29, 173, 0.2);
}

/* Featured section */
.pk-featured-section { margin-bottom: 40px; }
.pk-sec-hd {
  display: flex; align-items: flex-end; justify-content: space-between;
  margin-bottom: 20px; gap: 10px;
}
.pk-sec-label { font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #1d7a4f; display: block; margin-bottom: 4px; }
.pk-sec-title { font-size: 24px; font-weight: 700; color: #111; letter-spacing: -0.02em; }
.pk-sec-hint { font-size: 11px; color: #bbb; white-space: nowrap; }

.pk-featured-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }

/* Featured card */
.pk-featured-card {
  background: #fff; border: 1.5px solid #eaeae3;
  border-radius: 16px; overflow: hidden;
  cursor: pointer; transition: all 0.2s;
}
.pk-featured-card:hover { border-color: #1d7a4f; box-shadow: 0 8px 28px rgba(29,122,79,0.08); transform: translateY(-2px); }

.pk-fc-img-wrap { position: relative; height: 200px; overflow: hidden; }
.pk-fc-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
.pk-featured-card:hover .pk-fc-img { transform: scale(1.04); }
.pk-fc-img-ph { width: 100%; height: 100%; background: #f0f7f3; display: flex; align-items: center; justify-content: center; color: #1d7a4f; }
.pk-fc-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%); }
.pk-fc-badge { position: absolute; top: 12px; left: 12px; background: #1d7a4f; color: #fff; font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 3px 8px; border-radius: 4px; }

.pk-fc-body { padding: 16px; }
.pk-fc-meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
.pk-fc-dest { font-size: 10px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #1d7a4f; }
.pk-fc-dur { font-size: 10px; font-weight: 600; color: #bbb; background: #f5f5f0; padding: 2px 7px; border-radius: 4px; }
.pk-fc-title { font-size: 15px; font-weight: 700; color: #111; margin-bottom: 6px; letter-spacing: -0.01em; }
.pk-fc-desc { font-size: 11px; color: #888; line-height: 1.6; margin-bottom: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.pk-fc-footer { display: flex; align-items: center; justify-content: space-between; }
.pk-fc-price { display: flex; align-items: baseline; gap: 3px; }
.pk-fc-from { font-size: 10px; color: #aaa; }
.pk-fc-amt { font-size: 20px; font-weight: 700; color: #111; letter-spacing: -0.03em; }
.pk-fc-per { font-size: 10px; color: #aaa; }
.pk-fc-btn { font-size: 11px; font-weight: 600; color: #0D1DAD; background: none; border: none; cursor: pointer; transition: opacity 0.15s; }
.pk-fc-btn:hover { opacity: 0.7; }

/* ── Body grid ─────────────────────────────────────────────────────── */
.pk-body { display: grid; grid-template-columns: 240px 1fr; gap: 24px; align-items: start; }

/* Sidebar */
.pk-sidebar { position: sticky; top: 20px; }
.pk-sbar {
  background: #fff; border: 1px solid #eaeae3;
  border-radius: 14px; padding: 18px;
  max-height: calc(100vh - 100px); overflow-y: auto;
}
.pk-sbar-hd { display: flex; align-items: center; gap: 7px; font-size: 10px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #111; padding-bottom: 14px; border-bottom: 1px solid #f0f0ea; margin-bottom: 18px; }
.pk-reset { margin-left: auto; font-size: 9px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #bbb; background: none; border: none; cursor: pointer; transition: color 0.15s; }
.pk-reset:hover { color: #1d7a4f; }

.pk-sb-block { margin-bottom: 20px; }
.pk-sb-label { font-size: 9px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #bbb; display: block; margin-bottom: 10px; }
.pk-sb-label strong { color: #111; text-transform: none; letter-spacing: 0; font-size: 12px; }

.pk-chips { display: flex; flex-direction: column; gap: 5px; }
.pk-chip {
  padding: 8px 12px; background: #fafaf7;
  border: 1.5px solid transparent; border-radius: 8px;
  font-family: 'Satoshi', sans-serif; font-size: 12px; font-weight: 500; color: #555;
  cursor: pointer; text-align: left; transition: all 0.14s;
}
.pk-chip:hover { border-color: #cce8d8; color: #1d7a4f; }
.pk-chip--on { background: #edf5f1; border-color: #1d7a4f; color: #1d7a4f; font-weight: 600; }

.pk-range-wrap { display: flex; flex-direction: column; gap: 7px; }
.pk-range { width: 100%; -webkit-appearance: none; height: 3px; background: #e8e8e0; border-radius: 2px; outline: none; cursor: pointer; accent-color: #1d7a4f; }
.pk-range::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; background: #fff; border: 2px solid #1d7a4f; border-radius: 50%; cursor: pointer; box-shadow: 0 1px 6px rgba(29,122,79,0.2); }
.pk-range-ends { display: flex; justify-content: space-between; font-size: 10px; color: #bbb; }

/* Toolbar */
.pk-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
.pk-rcount { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 500; color: #aaa; }
.pk-toolbar-r { display: flex; align-items: center; gap: 8px; }

.pk-sort-wrap { position: relative; }
.pk-sort-btn { display: flex; align-items: center; gap: 6px; padding: 7px 12px; background: #fff; border: 1px solid #e0e0d8; border-radius: 9px; font-family: 'Satoshi', sans-serif; font-size: 11px; font-weight: 500; color: #333; cursor: pointer; white-space: nowrap; transition: border-color 0.14s; }
.pk-sort-btn:hover { border-color: #aaa; }
.pk-chev { transition: transform 0.18s; color: #aaa; }
.pk-chev--up { transform: rotate(180deg); }

.pk-sort-panel { position: absolute; right: 0; top: calc(100% + 5px); background: #fff; border: 1px solid #e0e0d8; border-radius: 12px; padding: 5px; min-width: 210px; z-index: 100; box-shadow: 0 8px 28px rgba(0,0,0,0.08); }
.pk-sort-opt { display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px 11px; border: none; border-radius: 7px; background: none; font-family: 'Satoshi', sans-serif; font-size: 12px; color: #333; cursor: pointer; text-align: left; transition: background 0.12s; }
.pk-sort-opt:hover { background: #f5f5f0; }
.pk-sort-opt--on { font-weight: 600; color: #1d7a4f; }
.pk-sort-dot { width: 5px; height: 5px; border-radius: 50%; background: #d8d8d0; flex-shrink: 0; }
.pk-sort-dot--on { background: #1d7a4f; }

.pk-filter-mob { display: none; align-items: center; gap: 6px; padding: 7px 14px; background: #0D1DAD; border: none; border-radius: 9999px; font-family: 'Satoshi', sans-serif; font-size: 11px; font-weight: 700; color: #fff; cursor: pointer; position: relative; }
.pk-badge { position: absolute; top: -5px; right: -5px; width: 16px; height: 16px; background: #FF8A00; border-radius: 50%; font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

/* Loading */
.pk-loading { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.pk-skel-card { background: #fff; border: 1px solid #eaeae3; border-radius: 14px; overflow: hidden; animation: pulse 1.5s ease-in-out infinite; }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.45; } }
.pk-sk { background: #f0f0ea; border-radius: 5px; }
.pk-sk--img { height: 180px; border-radius: 0; }
.pk-sk-body { padding: 16px; display: flex; flex-direction: column; gap: 8px; }
.pk-sk--tag { height: 16px; width: 60px; border-radius: 4px; }
.pk-sk--lg { height: 14px; width: 80%; }
.pk-sk--sm { height: 11px; width: 55%; }
.pk-sk-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 8px; }
.pk-sk--price { height: 20px; width: 80px; }
.pk-sk--btn { height: 32px; width: 80px; border-radius: 9999px; }

/* Empty */
.pk-empty { display: flex; flex-direction: column; align-items: center; padding: 72px 24px; gap: 10px; text-align: center; background: #fff; border: 1px solid #eaeae3; border-radius: 14px; }
.pk-empty-ico { width: 56px; height: 56px; border-radius: 14px; background: #f5fbf7; display: flex; align-items: center; justify-content: center; color: #1d7a4f; margin-bottom: 4px; }
.pk-empty-h { font-size: 20px; font-weight: 700; color: #111; }
.pk-empty-p { font-size: 13px; color: #aaa; max-width: 300px; line-height: 1.6; }
.pk-empty-btn { margin-top: 6px; padding: 10px 22px; background: #0D1DAD; border: none; border-radius: 9999px; font-family: 'Satoshi', sans-serif; font-size: 12px; font-weight: 700; color: #fff; cursor: pointer; transition: background 0.18s; }
.pk-empty-btn:hover { background: #002a66; }

/* Package grid */
.pk-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }

/* Package card */
.pk-card {
  background: #fff; border: 1.5px solid #eaeae3;
  border-radius: 14px; overflow: hidden;
  cursor: pointer; transition: all 0.2s;
}
.pk-card:hover { border-color: #1d7a4f; box-shadow: 0 6px 24px rgba(29,122,79,0.07); transform: translateY(-2px); }

.pk-card-img-wrap { position: relative; height: 160px; overflow: hidden; }
.pk-card-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s; }
.pk-card:hover .pk-card-img { transform: scale(1.04); }
.pk-card-img-ph { width: 100%; height: 100%; background: #f0f7f3; display: flex; align-items: center; justify-content: center; color: #1d7a4f; opacity: 0.5; }

.pk-card-badges { position: absolute; top: 10px; left: 10px; display: flex; gap: 5px; }
.pk-badge-tag { font-size: 9px; font-weight: 700; letter-spacing: 0.06em; padding: 3px 7px; border-radius: 4px; }
.pk-badge-tag--feat { background: #1d7a4f; color: #fff; }
.pk-badge-tag--disc { background: #fff3e0; color: #c06010; }
.pk-badge-tag--curated { background: #e8eeff; color: #0450a0; }

.pk-card-stars { position: absolute; bottom: 10px; right: 10px; color: #f59e0b; font-size: 10px; background: rgba(0,0,0,0.45); padding: 2px 7px; border-radius: 4px; letter-spacing: 1px; }

.pk-card-body { padding: 14px; }
.pk-card-meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 5px; }
.pk-card-dest { display: flex; align-items: center; gap: 4px; font-size: 9px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #1d7a4f; }
.pk-card-dur { font-size: 9px; font-weight: 700; color: #bbb; background: #f5f5f0; padding: 2px 6px; border-radius: 4px; }

.pk-card-title { font-size: 14px; font-weight: 700; color: #111; margin-bottom: 6px; letter-spacing: -0.01em; }
.pk-card-desc { font-size: 11px; color: #888; line-height: 1.55; margin-bottom: 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.pk-incl { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 12px; }
.pk-incl-chip { font-size: 9px; font-weight: 600; color: #555; background: #f5f5f0; padding: 2px 7px; border-radius: 4px; }

.pk-card-footer { display: flex; align-items: center; justify-content: space-between; }
.pk-card-price { display: flex; align-items: baseline; gap: 3px; }
.pk-card-from { font-size: 10px; color: #aaa; }
.pk-card-amt { font-size: 18px; font-weight: 700; color: #111; letter-spacing: -0.03em; }
.pk-card-per { font-size: 10px; color: #aaa; }
.pk-card-btn { padding: 7px 16px; background: #0D1DAD; border: none; border-radius: 9999px; font-family: 'Satoshi', sans-serif; font-size: 11px; font-weight: 700; color: #fff; cursor: pointer; transition: background 0.15s; }
.pk-card-btn:hover { background: #002a66; }

/* Overlay */
.pk-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.38); z-index: 150; backdrop-filter: blur(2px); }

/* Pagination */
.pk-pagination { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 40px; padding: 20px 0; }
.pk-page-btn { padding: 8px 18px; background: #0D1DAD; border: none; border-radius: 9999px; font-family: 'Satoshi', sans-serif; font-size: 12px; font-weight: 700; color: #fff; cursor: pointer; transition: background 0.18s; }
.pk-page-btn:hover:not(:disabled) { background: #002a66; }
.pk-page-btn:disabled { background: #e0e0d8; color: #aaa; cursor: not-allowed; }
.pk-page-info { font-family: 'Satoshi', sans-serif; font-size: 12px; font-weight: 700; color: #111; letter-spacing: 0.02em; }

/* ── Transitions ───────────────────────────────────────────────────── */
.fd-enter-active, .fd-leave-active { transition: opacity 0.16s ease, transform 0.16s ease; }
.fd-enter-from { opacity: 0; transform: translateY(-6px) scale(0.98); }
.fd-leave-to { opacity: 0; transform: translateY(-3px) scale(0.99); }

.pk-fade-enter-active, .pk-fade-leave-active { transition: opacity 0.28s ease; }
.pk-fade-enter-from, .pk-fade-leave-to { opacity: 0; }

.pk-ov-enter-active, .pk-ov-leave-active { transition: opacity 0.22s ease; }
.pk-ov-enter-from, .pk-ov-leave-to { opacity: 0; }

/* ── Responsive ────────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .pk-body { grid-template-columns: 1fr; }
  .pk-sidebar { position: static; }
  .pk-sbar { display: none; }
  .pk-sidebar--open .pk-sbar {
    display: block; position: fixed;
    bottom: 0; left: 0; right: 0;
    border-radius: 18px 18px 0 0;
    z-index: 200; max-height: 85vh; overflow-y: auto;
  }
  .pk-filter-mob { display: flex; }
  .pk-featured-grid { grid-template-columns: repeat(2, 1fr); }
  .pk-featured-grid > :last-child { grid-column: 1 / -1; }
}

@media (max-width: 860px) {
  .pk-bar { flex-wrap: wrap; border-radius: 20px; padding: 12px; gap: 8px; }
  .pk-fld-wrap { flex: 1 0 100%; border: 1.5px solid #e0e0d8; border-radius: 16px; }
  .pk-fld--dur { flex: 1 0 calc(50% - 4px); }
  .pk-fld--bud { flex: 1 0 calc(50% - 4px); }
  .pk-search-btn { flex: 1 0 100%; margin: 4px 0 0; border-radius: 9999px; min-height: 50px; }
}

@media (max-width: 640px) {
  .pk-wrap { padding: 0 14px; }
  .pk-hero { padding: 28px 0 44px; }
  .pk-fld--dur, .pk-fld--bud { flex: 1 0 100%; }
  .pk-drop--dest { max-width: calc(100vw - 28px); }
  .pk-drop--dur, .pk-drop--bud { width: calc(100vw - 28px); }
  .pk-featured-grid { grid-template-columns: 1fr; }
  .pk-grid { grid-template-columns: 1fr; }
}
</style>