<template>
  <div class="fp-root" @mousedown="handleGlobalMousedown">
    <FullScreenLoader :show="loading" moduleName="Flights" />

    <!-- ═══════════════ HERO / SEARCH ═══════════════ -->
    <section class="fp-hero relative z-30 bg-[#0D1DAD]" :class="{'fp-hero--dest': searchQuery.destination}">
      <!-- Brand #0D1DAD background with radial gradient and dotted grid pattern -->
      <div class="pointer-events-none absolute inset-0 overflow-hidden">
        <div class="absolute inset-0 bg-[radial-gradient(125%_120%_at_50%_-25%,#1A2ED4_0%,#0D1DAD_46%,#0A1485_100%)]"></div>
        <div
          class="absolute inset-0 opacity-[0.22]"
          style="background-image: radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px); background-size: 24px 24px;"
        ></div>
        <div class="absolute -right-24 top-6 h-72 w-72 rounded-full bg-[#EB4405]/20 blur-3xl"></div>
        <div class="absolute -left-20 bottom-0 h-60 w-60 rounded-full bg-[#3B82F6]/25 blur-3xl"></div>
      </div>

      <div class="fp-wrap relative z-10 pt-4 pb-2">

        <!-- Dynamic headline -->
        <div class="fp-headline" :class="{'fp-headline--dest': searchQuery.destination}">
          <template v-if="searchQuery.destination">
            <span class="fp-eyebrow text-white/70">✦ Featured Destination</span>
            <h1 class="fp-h1 text-white">Flights to <span class="text-[#FF8A00]">{{ lookupCity(searchQuery.destination).split(' (')[0] }}</span></h1>
            <p class="mt-2 text-sm text-white/75 max-w-xl">
              Compare live airline fares, flight schedules, and book with flexible payment options.
            </p>
          </template>
          <template v-else>
            <span class="fp-eyebrow text-white/70">✦ Flight Search</span>
            <h1 class="fp-h1 text-white">
              <template v-if="searchQuery.origin && !searchQuery.destination">
                Flying from <span class="text-[#FF8A00]">{{ searchQuery.origin }}</span>
              </template>
              <template v-else>
                Search <span class="text-[#FF8A00]">any flight.</span>
              </template>
            </h1>
            <p class="mt-2 text-sm text-white/75 max-w-xl">
              Compare live fares from hundreds of airlines, then book in one secure checkout.
            </p>
          </template>
        </div>
        <!-- ── HOME PAGE SEARCH WIDGET ── -->
        <div class="mt-6 w-full relative z-20">
          <SearchWidget 
            theme="cheapoair" 
            :initial-departure="searchQuery.departureDate"
            :initial-return="searchQuery.returnDate"
          />
        </div>
      </div><!-- /fp-wrap -->
    </section>

    <!-- ═══════════════ MAIN BODY ═══════════════ -->
    <div class="fp-wrap fp-main">

      <!-- Purpose strip -->
      <Transition name="fp-fade">
        <div v-if="prediction && !purposeLoading" class="fp-purpose">
          <span class="fp-purpose-pip" :class="prediction.result === 'BUSINESS' ? 'pip--biz' : 'pip--lei'"></span>
          <span class="fp-purpose-copy">
            <strong>{{ prediction.result === 'BUSINESS' ? 'Business trip detected' : 'Leisure mode' }}</strong>
            · {{ prediction.result === 'BUSINESS' ? 'Prioritising comfort and schedule reliability.' : 'Curating best-value routes and local experiences.' }}
          </span>
          <NuxtLink v-if="prediction.result !== 'BUSINESS'" to="/things-to-do" class="fp-purpose-cta">Explore →</NuxtLink>
        </div>
      </Transition>

      <!-- Destination Info Blocks moved down to bottom -->



      <!-- Curated deal banner (arrived from a Flybeth flight deal) -->
      <div v-if="featuredDeal" class="mb-4 overflow-hidden rounded-2xl border border-[#DBE2EA] bg-white shadow-sm sm:mb-5">
        <div class="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
          <img
            v-if="featuredDeal.images?.[0]"
            :src="featuredDeal.images[0]"
            :alt="featuredDeal.name"
            class="h-40 w-full rounded-xl object-cover sm:h-24 sm:w-36 sm:shrink-0"
          />
          <div class="min-w-0 flex-1">
            <span class="inline-flex items-center gap-1 rounded-full bg-[#E8EEFF] px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-[#0450A0]">✈ Flybeth curated</span>
            <p class="mt-2 text-[17px] font-black leading-snug tracking-tight text-[#0B1B33] sm:mt-1.5 sm:text-[18px]">{{ featuredDeal.name }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#5F7185] sm:mt-1.5">
              <span v-if="featuredDeal.destination" class="font-semibold text-[#3D5A7A]">{{ featuredDeal.destination }}</span>
              <span v-if="featuredDeal.duration" class="whitespace-nowrap">· {{ featuredDeal.duration }} nights</span>
              <span v-if="featuredDeal.stars" class="whitespace-nowrap">· {{ featuredDeal.stars }}-star</span>
              <span class="whitespace-nowrap rounded-full bg-[#F4F7FB] px-2.5 py-1 sm:bg-transparent sm:p-0">
                from <strong class="text-sm font-black text-[#0B1B33]">{{ formatFrom(featuredDeal.fromPrice || featuredDeal.totalPrice, featuredDeal.currency) }}</strong>
              </span>
            </div>
          </div>
          <div class="flex w-full items-center gap-2 sm:w-auto sm:shrink-0">
            <NuxtLink
              :to="`/deals/book?id=${featuredDeal._id}`"
              class="flex-1 rounded-xl bg-[#0450A0] px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#033e80] sm:flex-none"
            >Book this deal</NuxtLink>
            <button type="button" class="shrink-0 rounded-xl border border-gray-200 px-3.5 py-2.5 text-xs font-bold text-gray-500 transition hover:text-gray-800" @click="dismissFeaturedDeal">Dismiss</button>
          </div>
        </div>
      </div>

      <!-- Body grid -->
      <div class="fp-body">

        <!-- Sidebar -->
        <aside class="fp-sidebar" :class="{ 'fp-sidebar--open': mobileFilters }">
          <div class="fp-sbar">
            <div class="fp-sbar-hd">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
              <span>Filter by</span>
              <button class="fp-reset" @click="clearFilters">Reset</button>
            </div>

            <!-- Steps -->
            <div class="fp-sb-block" v-if="Object.keys(filterMetadata.stops).length">
              <div class="flex justify-between items-end mb-2">
                <p class="fp-sb-label m-0">Steps</p>
                <span class="text-xs text-gray-500 font-semibold">From</span>
              </div>
              <label v-for="s in [{label: 'Nonstop', value: 0}, {label: '1 Stop', value: 1}, {label: '2+ Stops', value: 2}]" :key="s.value" class="fp-chk-row" style="justify-content: space-between;" v-show="filterMetadata.stops[s.value]">
                <div class="flex items-center gap-2">
                  <span class="fp-chk" :class="{ 'fp-chk--on': activeStops.includes(s.value) }" @click.prevent="toggleStop(s.value)">
                    <svg v-if="activeStops.includes(s.value)" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span class="fp-chk-label">{{ s.label }} ({{ filterMetadata.stops[s.value]?.count }})</span>
                </div>
                <span class="text-xs font-semibold text-gray-700">{{ formatPrice(filterMetadata.stops[s.value]?.minPrice) }}</span>
              </label>
            </div>

            <!-- Airlines -->
            <div class="fp-sb-block" v-if="Object.keys(filterMetadata.airlines).length">
              <div class="flex justify-between items-end mb-2">
                <p class="fp-sb-label m-0">Airlines</p>
                <span class="text-xs text-gray-500 font-semibold">From</span>
              </div>
              <template v-for="(meta, al, index) in filterMetadata.airlines" :key="al">
                <label v-if="showAllAirlines || index < 5" class="fp-chk-row" style="justify-content: space-between;">
                  <div class="flex items-center gap-2">
                    <span class="fp-chk" :class="{ 'fp-chk--on': activeAirlines.includes(String(al)) }" @click.prevent="toggleAirline(String(al))">
                      <svg v-if="activeAirlines.includes(String(al))" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                    </span>
                    <span class="fp-chk-label">{{ al }} ({{ meta.count }})</span>
                  </div>
                  <span class="text-xs font-semibold text-gray-700">{{ formatPrice(meta.minPrice) }}</span>
                </label>
              </template>
              <button v-if="Object.keys(filterMetadata.airlines).length > 5" @click="showAllAirlines = !showAllAirlines" class="text-xs text-[#0D1DAD] font-semibold mt-2 text-left w-full hover:underline">
                {{ showAllAirlines ? 'Show less' : 'Show more' }}
              </button>
            </div>

            <!-- Preferred Class -->
            <div class="fp-sb-block" v-if="Object.keys(filterMetadata.cabinClasses).length">
              <div class="flex justify-between items-end mb-2">
                <p class="fp-sb-label m-0">Preferred class</p>
                <span class="text-xs text-gray-500 font-semibold">From</span>
              </div>
              <template v-for="c in [{value: 'economy', label: 'Economy'}, {value: 'premium_economy', label: 'Premium economy'}, {value: 'business', label: 'Business class'}, {value: 'first', label: 'First class'}]" :key="c.value">
                <label class="fp-chk-row" style="justify-content: space-between;" v-if="filterMetadata.cabinClasses[c.value]">
                  <div class="flex items-center gap-2">
                    <span class="fp-chk" :class="{ 'fp-chk--on': activeCabinClasses.includes(c.value) }" @click.prevent="toggleCabinClass(c.value)">
                      <svg v-if="activeCabinClasses.includes(c.value)" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                    </span>
                    <span class="fp-chk-label">{{ c.label }} ({{ filterMetadata.cabinClasses[c.value]?.count }})</span>
                  </div>
                  <span class="text-xs font-semibold text-gray-700">{{ formatPrice(filterMetadata.cabinClasses[c.value]?.minPrice) }}</span>
                </label>
              </template>
            </div>

            <!-- Travel and Baggage -->
            <div class="fp-sb-block">
              <div class="flex justify-between items-end mb-2">
                <p class="fp-sb-label m-0">Travel and baggage</p>
              </div>
              <label class="fp-chk-row">
                <div class="flex items-center gap-2">
                  <span class="fp-chk" :class="{ 'fp-chk--on': activeTravelBaggage.includes('seat') }" @click.prevent="toggleTravelBaggage('seat')">
                    <svg v-if="activeTravelBaggage.includes('seat')" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span class="fp-chk-label">Seat choice included</span>
                </div>
              </label>
              <label class="fp-chk-row">
                <div class="flex items-center gap-2">
                  <span class="fp-chk" :class="{ 'fp-chk--on': activeTravelBaggage.includes('carryon') }" @click.prevent="toggleTravelBaggage('carryon')">
                    <svg v-if="activeTravelBaggage.includes('carryon')" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span class="fp-chk-label">Carry-on bag included</span>
                </div>
              </label>
              <label class="fp-chk-row">
                <div class="flex items-center gap-2">
                  <span class="fp-chk" :class="{ 'fp-chk--on': activeTravelBaggage.includes('nocancel') }" @click.prevent="toggleTravelBaggage('nocancel')">
                    <svg v-if="activeTravelBaggage.includes('nocancel')" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span class="fp-chk-label">No cancel fee</span>
                </div>
              </label>
              <label class="fp-chk-row">
                <div class="flex items-center gap-2">
                  <span class="fp-chk" :class="{ 'fp-chk--on': activeTravelBaggage.includes('changes') }" @click.prevent="toggleTravelBaggage('changes')">
                    <svg v-if="activeTravelBaggage.includes('changes')" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                  <span class="fp-chk-label">Changes included</span>
                </div>
              </label>
            </div>

            <!-- Total Travel Time -->
            <div class="fp-sb-block">
              <p class="fp-sb-label mb-2">Total travel time</p>
              <span class="text-xs font-semibold text-gray-700 block mb-2">Under {{ Math.ceil(maxDurationFilter / 60) }}h</span>
              <div class="fp-range-wrap">
                <input type="range" :min="minDuration" :max="maxDuration" step="30" v-model.number="maxDurationFilter" class="fp-range fp-range-blue" />
              </div>
            </div>

            <!-- Departure Time in Origin -->
            <div class="fp-sb-block" v-if="searchQuery.origin">
              <p class="fp-sb-label mb-2">Departure time in {{ lookupCity(searchQuery.origin).split(' (')[0] }}</p>
              <div class="grid grid-cols-2 gap-2 mt-2">
                <button 
                  class="flex flex-col items-center justify-center p-2 rounded-lg border text-xs text-gray-600 transition-colors"
                  :class="activeDepTimes.includes('morning') ? 'border-[#0D1DAD] bg-blue-50/50 font-bold text-black' : 'border-gray-200 hover:border-gray-300 bg-white'"
                  @click="toggleDepTime('morning')"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-1"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  Morning
                  <span class="text-[9px] font-normal mt-0.5 text-gray-400 block whitespace-nowrap text-center">(5am - 12pm)</span>
                </button>
                <button 
                  class="flex flex-col items-center justify-center p-2 rounded-lg border text-xs text-gray-600 transition-colors"
                  :class="activeDepTimes.includes('afternoon') ? 'border-[#0D1DAD] bg-blue-50/50 font-bold text-black' : 'border-gray-200 hover:border-gray-300 bg-white'"
                  @click="toggleDepTime('afternoon')"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-1"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  Afternoon
                  <span class="text-[9px] font-normal mt-0.5 text-gray-400 block whitespace-nowrap text-center">(12pm - 6pm)</span>
                </button>
                <button 
                  class="flex flex-col items-center justify-center p-2 rounded-lg border text-xs text-gray-600 transition-colors col-span-2 sm:col-span-1"
                  :class="activeDepTimes.includes('evening') ? 'border-[#0D1DAD] bg-blue-50/50 font-bold text-black' : 'border-gray-200 hover:border-gray-300 bg-white'"
                  @click="toggleDepTime('evening')"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-1"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                  Evening
                  <span class="text-[9px] font-normal mt-0.5 text-gray-400 block whitespace-nowrap text-center">(6pm - 12am)</span>
                </button>
              </div>
            </div>

            <!-- Arrival Time in Destination -->
            <div class="fp-sb-block" v-if="searchQuery.destination">
              <p class="fp-sb-label mb-2">Arrival time in {{ lookupCity(searchQuery.destination).split(' (')[0] }}</p>
              <div class="grid grid-cols-2 gap-2 mt-2">
                <button 
                  class="flex flex-col items-center justify-center p-2 rounded-lg border text-xs text-gray-600 transition-colors"
                  :class="activeArrTimes.includes('morning') ? 'border-[#0D1DAD] bg-blue-50/50 font-bold text-black' : 'border-gray-200 hover:border-gray-300 bg-white'"
                  @click="toggleArrTime('morning')"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-1"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  Morning
                  <span class="text-[9px] font-normal mt-0.5 text-gray-400 block whitespace-nowrap text-center">(5am - 12pm)</span>
                </button>
                <button 
                  class="flex flex-col items-center justify-center p-2 rounded-lg border text-xs text-gray-600 transition-colors"
                  :class="activeArrTimes.includes('afternoon') ? 'border-[#0D1DAD] bg-blue-50/50 font-bold text-black' : 'border-gray-200 hover:border-gray-300 bg-white'"
                  @click="toggleArrTime('afternoon')"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-1"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                  Afternoon
                  <span class="text-[9px] font-normal mt-0.5 text-gray-400 block whitespace-nowrap text-center">(12pm - 6pm)</span>
                </button>
                <button 
                  class="flex flex-col items-center justify-center p-2 rounded-lg border text-xs text-gray-600 transition-colors col-span-2 sm:col-span-1"
                  :class="activeArrTimes.includes('evening') ? 'border-[#0D1DAD] bg-blue-50/50 font-bold text-black' : 'border-gray-200 hover:border-gray-300 bg-white'"
                  @click="toggleArrTime('evening')"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-1"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                  Evening
                  <span class="text-[9px] font-normal mt-0.5 text-gray-400 block whitespace-nowrap text-center">(6pm - 12am)</span>
                </button>
              </div>
            </div>

            <!-- Arrival Airports -->
            <div class="fp-sb-block" v-if="Object.keys(filterMetadata.arrivalAirports).length">
              <div class="flex justify-between items-end mb-2">
                <p class="fp-sb-label m-0">Arrival airports</p>
                <span class="text-xs text-gray-500 font-semibold">From</span>
              </div>
              <template v-for="(meta, code) in filterMetadata.arrivalAirports" :key="code">
                <label class="fp-chk-row" style="justify-content: space-between;">
                  <div class="flex items-center gap-2">
                    <span class="fp-chk" :class="{ 'fp-chk--on': activeArrivalAirports.includes(String(code)) }" @click.prevent="toggleArrivalAirport(String(code))">
                      <svg v-if="activeArrivalAirports.includes(String(code))" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                    </span>
                    <span class="fp-chk-label">{{ code }} ({{ lookupCity(String(code)).split(' (')[0] }}) ({{ meta.count }})</span>
                  </div>
                  <span class="text-xs font-semibold text-gray-700">{{ formatPrice(meta.minPrice) }}</span>
                </label>
              </template>
            </div>

            <!-- Layover Airport -->
            <div class="fp-sb-block" v-if="Object.keys(filterMetadata.layovers).length">
              <div class="flex justify-between items-end mb-2">
                <p class="fp-sb-label m-0">Layover airport</p>
                <span class="text-xs text-gray-500 font-semibold">From</span>
              </div>
              <template v-for="(meta, code, index) in filterMetadata.layovers" :key="code">
                <label v-if="showAllLayovers || index < 5" class="fp-chk-row" style="justify-content: space-between;">
                  <div class="flex items-center gap-2">
                    <span class="fp-chk" :class="{ 'fp-chk--on': activeLayoverAirports.includes(String(code)) }" @click.prevent="toggleLayoverAirport(String(code))">
                      <svg v-if="activeLayoverAirports.includes(String(code))" width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4"><polyline points="20 6 9 17 4 12"/></svg>
                    </span>
                    <span class="fp-chk-label">{{ code }} ({{ lookupCity(String(code)).split(' (')[0] }}) ({{ meta.count }})</span>
                  </div>
                  <span class="text-xs font-semibold text-gray-700">{{ formatPrice(meta.minPrice) }}</span>
                </label>
              </template>
              <button v-if="Object.keys(filterMetadata.layovers).length > 5" @click="showAllLayovers = !showAllLayovers" class="text-xs text-[#0D1DAD] font-semibold mt-2 text-left w-full hover:underline">
                {{ showAllLayovers ? 'Show less' : 'Show more' }}
              </button>
            </div>
            
          </div>
        </aside>

        <!-- Results -->
        <div class="fp-results">

          <!-- Toolbar -->
          <div v-if="displayedFlights.length" class="fp-toolbar">
            <span class="fp-rcount">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.61 6.61l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
              {{ sortedFlights.length }} flights found
            </span>
            <div class="fp-toolbar-r">
              <div class="fp-sort-wrap" ref="sortRef">
                <button class="fp-sort-btn" @click.stop="sortOpen = !sortOpen">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M6 12h12M9 18h6"/></svg>
                  {{ currentSort.label }}
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="fp-chev" :class="{ 'fp-chev--up': sortOpen }"><path d="M6 9l6 6 6-6"/></svg>
                </button>
                <Transition name="fd">
                  <div v-if="sortOpen" class="fp-sort-panel" @mousedown.stop>
                    <button v-for="o in sortOptions" :key="o.value" class="fp-sort-opt" :class="{ 'fp-sort-opt--on': sortBy === o.value }" @click="sortBy = o.value; sortOpen = false">
                      <span class="fp-sort-dot" :class="{ 'fp-sort-dot--on': sortBy === o.value }"></span>
                      {{ o.label }}
                    </button>
                  </div>
                </Transition>
              </div>
              <button class="fp-filter-mob" @click="mobileFilters = !mobileFilters">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/></svg>
                Filters
                <span v-if="activeFilterCount" class="fp-badge">{{ activeFilterCount }}</span>
              </button>
            </div>
          </div>

          <!-- Loading -->
          <div v-if="loading" class="fp-loading">
            <div v-for="n in 4" :key="n" class="fp-skel-card">
              <div class="fp-sk fp-sk--logo"></div>
              <div class="fp-sk-grp">
                <div class="fp-sk fp-sk--lg"></div>
                <div class="fp-sk fp-sk--sm"></div>
              </div>
              <div class="fp-sk fp-sk--price"></div>
            </div>
          </div>

          <!-- Creative Empty State -->
          <div v-else-if="!displayedFlights.length" class="my-6">
            <EmptyState 
              variant="flights"
              title="No flights found for this route"
              :origin="searchQuery.origin"
              :destination="searchQuery.destination"
              :origin-label="lookupCity(searchQuery.origin).split(' (')[0]"
              :destination-label="lookupCity(searchQuery.destination).split(' (')[0]"
              :dates="searchQuery.departureDate ? `${searchQuery.departureDate}${searchQuery.returnDate ? ' – ' + searchQuery.returnDate : ''}` : ''"
              message="We couldn't find live airline fares for the selected dates and route. Airlines may not operate scheduled services on these exact dates or seats are currently sold out."
              action-label="Adjust Travel Dates"
              secondary-action-label="Reset Filters"
              @action="handleAdjustDates"
              @secondary-action="clearFilters"
              @route-select="handleRouteSelect"
              @tip-action="handleTipAction"
            />
          </div>

          <!-- Creative Filter Mismatch Empty State -->
          <div v-else-if="!loading && displayedFlights.length && sortedFlights.length === 0" class="my-6">
            <EmptyState 
              variant="search"
              title="No flights match your filters"
              message="Your active filters are excluding all available results. Reset your stops, airline, or price filters to see available flights."
              action-label="Reset all filters"
              @action="clearFilters"
            />
          </div>

          <!-- Results & Carousels -->
          <div v-if="sortedFlights.length" class="fp-groups">
            <!-- Date Pricing Carousel -->
            <DatePricingCarousel 
              v-if="searchQuery.departureDate"
              :basePrice="minPrice" 
              :departureDate="searchQuery.departureDate" 
              :returnDate="searchQuery.returnDate" 
              @select="handleDateSelect"
            />

            <!-- Airline Pricing Carousel -->
            <AirlinePricingCarousel 
              :flights="sortedFlights" 
              :activeAirlines="activeAirlines" 
              @toggle="toggleAirline" 
            />

            <template v-for="(flight, index) in sortedFlights" :key="flight.id || index">
              <FlightGroup
                :id="`group-${(flight.airline || '').replace(/\\s+/g, '-')}`"
                :flight="flight"
                :isRecommended="index === 0 && sortBy === 'price'"
                :passengersCount="searchQuery.adults + searchQuery.children + searchQuery.infantsOnLap + searchQuery.infantsInSeat"
                @select="openVariantsDrawer"
              />
              <FlightAdCarousel v-if="(index + 1) % 2 === 0 && index < sortedFlights.length - 1" class="my-4 h-32" />
            </template>
          </div>
        </div>

      </div>

      <!-- Destination Info Blocks (Moved from top) - Commented out per request
      <div v-if="searchQuery.destination" class="fp-dest-features mt-8">
        <div class="fp-df-grid">
          <div class="fp-df-item">
            <svg class="fp-df-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.81a19.79 19.79 0 01-3.07-8.63A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.61 6.61l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
            <h4 class="fp-df-h">Over 600 airlines</h4>
            <p class="fp-df-p">Search and compare flights from over 600 global airlines to find the best deal.</p>
          </div>
          <div class="fp-df-item">
            <svg class="fp-df-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="5" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            <h4 class="fp-df-h">Fly now, pay later</h4>
            <p class="fp-df-p">Spread the cost of your flights to {{ lookupCity(searchQuery.destination).split(' (')[0] }} with flexible payment options.</p>
          </div>
          <div class="fp-df-item">
            <svg class="fp-df-icon" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            <h4 class="fp-df-h">Book with confidence</h4>
            <p class="fp-df-p">Secure your booking with ease, top-tier encryption, and 24/7 dedicated support.</p>
          </div>
        </div>

        <div class="fp-df-paylater">
          <div class="fp-df-pl-content">
            <h2 class="fp-df-pl-h2">Buy flights to {{ lookupCity(searchQuery.destination).split(' (')[0] }} and pay later</h2>
            <p class="fp-df-pl-p">At Flybeth, you can book your flights and pay for them in flexible installments. Choose from Klarna, Afterpay, Affirm and more at checkout.</p>
            <div class="fp-df-pl-badges">
              <span class="fp-pl-badge" style="background:#FFA8B6;color:#000;">Klarna.</span>
              <span class="fp-pl-badge" style="background:#B2FCE4;color:#000;">afterpay</span>
              <span class="fp-pl-badge" style="background:#004CFF;color:#fff;">Affirm</span>
            </div>
          </div>
        </div>
      </div>
      -->

    </div>

    <!-- Mobile filter overlay -->
    <Transition name="fp-ov">
      <div v-if="mobileFilters" class="fp-overlay" @click.self="mobileFilters = false"></div>
    </Transition>

    <!-- Availability Check Modal -->
    <AvailabilityCheckModal :visible="checkingAvailability" />

    <!-- Flight Variants Side Drawer -->
    <SideDrawer 
      :visible="showVariantsDrawer" 
      @close="showVariantsDrawer = false"
      widthClass="w-[760px]"
    >
      <template #title>
        Select fare to {{ lookupCity(searchQuery.destination).split(' (')[0] }}
      </template>
      <template #default>
        <div class="fd-drawer-content" v-if="selectedFlightSchedule">
          <!-- Flight Itineraries (Outbound, Return, Multi-city) -->
          <div class="space-y-4 mb-4">
            <div 
              v-for="(itin, itinIdx) in drawerItineraries" 
              :key="itinIdx" 
              class="fd-flight-summary-card"
            >
              <div class="flex items-center justify-between flex-wrap gap-4">
                <div class="flex items-center gap-3">
                  <div class="h-10 w-10 rounded-lg bg-white border border-gray-100 flex items-center justify-center p-1.5 flex-shrink-0 shadow-xs">
                    <img v-if="itin.airlineLogo" :src="itin.airlineLogo" :alt="itin.airline" class="h-full w-full object-contain" />
                    <div v-else class="h-full w-full bg-gray-100 rounded flex items-center justify-center">
                      <span class="text-black font-bold text-xs">{{ (itin.airline || 'FL').slice(0, 2).toUpperCase() }}</span>
                    </div>
                  </div>
                  <div>
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#0D1DAD]/10 text-[#0D1DAD]">
                        {{ itin.title }}
                      </span>
                      <span v-if="formatFlightDate(itin.departureTime)" class="text-xs font-bold text-gray-800 bg-white border border-gray-200 px-2 py-0.5 rounded">
                        📅 {{ formatFlightDate(itin.departureTime) }}
                      </span>
                      <h4 class="font-bold text-black text-sm leading-tight">{{ itin.airline }}</h4>
                    </div>
                    <span class="text-xs text-gray-600 font-semibold mt-1 block">
                      {{ formatTime(itin.departureTime) }} - {{ formatTime(itin.arrivalTime) }} 
                      ({{ formatDuration(itin.duration) }}, {{ itin.stops === 0 ? 'nonstop' : `${itin.stops} stop${itin.stops > 1 ? 's' : ''}` }})
                    </span>
                  </div>
                </div>
                <button 
                  @click="showDrawerFlightDetails = !showDrawerFlightDetails" 
                  class="text-xs font-bold text-[#0D1DAD] hover:text-[#002a66] flex items-center gap-1 transition-colors"
                >
                  {{ showDrawerFlightDetails ? 'Hide details' : 'Show details' }}
                  <ChevronDown class="w-3.5 h-3.5 transition-transform duration-300" :class="showDrawerFlightDetails ? 'rotate-180' : ''" />
                </button>
              </div>

              <!-- Segment timeline (collapsible) -->
              <div v-if="showDrawerFlightDetails" class="mt-5 pt-5 border-t border-gray-200/60">
                <div class="space-y-6 relative border-l-2 border-gray-200 ml-4 pl-6">
                  <div v-for="(segment, idx) in itin.segments" :key="idx" class="relative">
                    <!-- Node indicator -->
                    <div class="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[#0D1DAD] ring-4 ring-white shadow-xs"></div>

                    <!-- Segment Header -->
                    <div class="flex flex-wrap gap-2 items-center mb-2.5">
                      <span class="text-xs font-bold text-gray-900">{{ segment.operatingCarrier || segment.airline || itin.airline }}</span>
                      <span class="text-[11px] font-bold text-gray-700 bg-gray-200/70 px-2 py-0.5 rounded">
                        {{ segment.flightNumber }}
                      </span>
                      <span class="text-[11px] font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded" v-if="segment.aircraft">
                        ✈ {{ segment.aircraft }}
                      </span>
                      <span class="text-[11px] font-medium text-gray-500 bg-gray-50 border border-gray-200 px-2 py-0.5 rounded" v-if="segment.cabinClass">
                        {{ segment.cabinClass }}
                      </span>
                    </div>

                    <!-- Times & Airports Card -->
                    <div class="space-y-2 text-sm bg-white p-3.5 rounded-xl border border-gray-200/70 shadow-xs">
                      <!-- Departure -->
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-black text-black text-base">{{ formatTime(segment.departureTime) }}</span>
                            <span class="font-extrabold text-[#0D1DAD]">{{ segment.origin }}</span>
                            <span class="text-xs text-gray-600 font-medium" v-if="lookupCity(segment.origin)">— {{ lookupCity(segment.origin).split(' (')[0] }}</span>
                            <span class="text-xs text-gray-500 font-semibold" v-if="segment.originTerminal">(Terminal {{ segment.originTerminal }})</span>
                          </div>
                          <div v-if="formatFlightDate(segment.departureTime)" class="text-[11px] font-semibold text-gray-500 mt-0.5">
                            📅 {{ formatFlightDate(segment.departureTime) }}
                          </div>
                        </div>
                      </div>

                      <!-- Duration Badge -->
                      <div class="py-1">
                        <span class="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-md">
                          <Clock class="w-3.5 h-3.5 text-gray-600" />
                          Flight duration: {{ formatDuration(segment.duration) }}
                        </span>
                      </div>

                      <!-- Arrival -->
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <div class="flex items-center gap-2 flex-wrap">
                            <span class="font-black text-black text-base">{{ formatTime(segment.arrivalTime) }}</span>
                            <span class="font-extrabold text-[#0D1DAD]">{{ segment.destination }}</span>
                            <span class="text-xs text-gray-600 font-medium" v-if="lookupCity(segment.destination)">— {{ lookupCity(segment.destination).split(' (')[0] }}</span>
                            <span class="text-xs text-gray-500 font-semibold" v-if="segment.destinationTerminal">(Terminal {{ segment.destinationTerminal }})</span>
                          </div>
                          <div v-if="formatFlightDate(segment.arrivalTime)" class="text-[11px] font-semibold text-gray-500 mt-0.5 flex items-center gap-1.5">
                            📅 {{ formatFlightDate(segment.arrivalTime) }}
                            <span v-if="formatFlightDate(segment.arrivalTime) !== formatFlightDate(segment.departureTime)" class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              +1 day
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- Connection Layover Box -->
                    <div 
                      v-if="Number(idx) < itin.segments.length - 1" 
                      class="mt-4 mb-2 -ml-2 py-2.5 px-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between gap-3 text-xs shadow-xs"
                    >
                      <div class="flex items-center gap-2">
                        <Clock class="w-4 h-4 text-amber-600 shrink-0" />
                        <span class="font-bold text-amber-950">
                          Connection layover in {{ segment.destination }}
                          <span v-if="lookupCity(segment.destination)" class="font-medium text-amber-800">
                            ({{ lookupCity(segment.destination).split(' (')[0] }})
                          </span>
                        </span>
                      </div>
                      <span 
                        v-if="calcLayover(segment, itin.segments[Number(idx) + 1])" 
                        class="font-black text-amber-900 bg-amber-200/80 px-2.5 py-1 rounded-md text-xs shrink-0 whitespace-nowrap"
                      >
                        ⏱ {{ calcLayover(segment, itin.segments[Number(idx) + 1]) }} layover
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Variants grid -->
          <div class="fd-variant-grid space-y-3 pb-8 overflow-y-auto">
            <div 
              v-for="variant in activeFlightVariants" 
              :key="variant.offerId || variant.id"
              class="fd-variant-card bg-white rounded-2xl border border-gray-200 hover:border-[#0D1DAD]/40 hover:shadow-md transition-all p-4 sm:p-5"
            >
              <!-- Card Top Header: Brand, Cabin Pill, & Price -->
              <div class="flex items-start justify-between gap-4 w-full">
                <div class="flex-1 min-w-0">
                  <div class="flex items-center flex-wrap gap-2">
                    <h4 class="text-base font-black text-gray-900 tracking-tight">{{ getFareVariantDetails(variant).brandName }}</h4>
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-50 text-[#0D1DAD] border border-blue-100">
                      {{ getFareVariantDetails(variant).cabinLabel }}
                    </span>
                  </div>
                  <p class="text-xs text-gray-500 font-medium mt-0.5">
                    {{ searchQuery.type === 'roundtrip' ? 'Round trip' : searchQuery.type === 'multicity' ? 'Multi-city' : 'One way' }} · {{ searchQuery.adults + searchQuery.children + searchQuery.infantsOnLap + searchQuery.infantsInSeat }} traveler{{ (searchQuery.adults + searchQuery.children + searchQuery.infantsOnLap + searchQuery.infantsInSeat) !== 1 ? 's' : '' }}
                  </p>
                </div>

                <!-- Price display -->
                <div class="text-right shrink-0">
                  <span class="text-xl sm:text-2xl font-black text-gray-950 tracking-tight block leading-none">
                    {{ formatPrice(variant.priceWithCommission || variant.price || 0) }}
                  </span>
                  <span class="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mt-1">Total fare</span>
                </div>
              </div>

              <!-- Compact Inclusions Grid -->
              <div class="w-full mt-3.5 pt-3.5 border-t border-gray-100">
                <ul class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  <!-- Seat -->
                  <li class="flex items-center gap-2 text-gray-700 font-medium">
                    <Check class="w-4 h-4 text-emerald-600 shrink-0" v-if="getFareVariantDetails(variant).seatText.includes('included')" />
                    <span v-else class="w-4 h-4 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[11px] font-bold shrink-0">+</span>
                    <span class="truncate">{{ getFareVariantDetails(variant).seatText }}</span>
                  </li>
                  <!-- Carry-on -->
                  <li class="flex items-center gap-2 text-gray-700 font-medium">
                    <Check class="w-4 h-4 text-emerald-600 shrink-0" v-if="getFareVariantDetails(variant).carryOn.includes('included')" />
                    <span v-else class="w-4 h-4 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[11px] font-bold shrink-0">+</span>
                    <span class="truncate">{{ getFareVariantDetails(variant).carryOn }}</span>
                  </li>
                  <!-- Checked bags -->
                  <li class="flex items-center gap-2 text-gray-700 font-medium">
                    <Check class="w-4 h-4 text-emerald-600 shrink-0" v-if="getFareVariantDetails(variant).checkedBags.includes('included')" />
                    <span v-else class="w-4 h-4 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[11px] font-bold shrink-0">+</span>
                    <span class="truncate">{{ getFareVariantDetails(variant).checkedBags }}</span>
                  </li>
                  <!-- Refundability -->
                  <li class="flex items-center gap-2 text-gray-700 font-medium">
                    <Check class="w-4 h-4 text-emerald-600 shrink-0" v-if="getFareVariantDetails(variant).refundText.includes('Fully') || getFareVariantDetails(variant).refundText.includes('Refundable')" />
                    <span v-else class="w-4 h-4 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center text-[11px] font-bold shrink-0">✕</span>
                    <span class="truncate">{{ getFareVariantDetails(variant).refundText }}</span>
                  </li>
                  <!-- Changeability -->
                  <li class="flex items-center gap-2 text-gray-700 font-medium">
                    <Check class="w-4 h-4 text-emerald-600 shrink-0" v-if="getFareVariantDetails(variant).changeText.includes('included')" />
                    <span v-else class="w-4 h-4 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[11px] font-bold shrink-0">+</span>
                    <span class="truncate">{{ getFareVariantDetails(variant).changeText }}</span>
                  </li>
                </ul>
              </div>

              <!-- Card Action Bar: Fare details link + Pill button -->
              <div class="flex items-center justify-between gap-3 w-full mt-4 pt-3 border-t border-gray-100">
                <button 
                  type="button"
                  @click="toggleVariant(variant.offerId || variant.id)"
                  class="text-xs font-bold text-[#0D1DAD] hover:text-[#002a66] flex items-center gap-1.5 transition-colors"
                >
                  <span>Fare rules & policy</span>
                  <ChevronDown class="w-3.5 h-3.5 transition-transform duration-300" :class="expandedVariants[variant.offerId || variant.id] ? 'rotate-180' : ''" />
                </button>

                <button 
                  type="button"
                  @click="selectVariant(variant)"
                  class="bg-[#0D1DAD] hover:bg-[#0A1485] text-white px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm tracking-wide shadow-sm hover:shadow active:scale-95 transition-all flex items-center gap-2 shrink-0"
                >
                  <span>Select Fare</span>
                  <ArrowRight class="w-4 h-4" />
                </button>
              </div>

              <!-- Expanded Policy Details -->
              <div v-show="expandedVariants[variant.offerId || variant.id]" class="w-full mt-3 pt-3 border-t border-gray-100 bg-slate-50/70 p-3 rounded-xl text-xs text-gray-600 space-y-1.5">
                <div class="font-bold text-gray-800">Fare Policy Information</div>
                <div class="text-[11px] leading-relaxed text-gray-500">
                  Tickets booked under this fare category follow the airline's standard conditions of carriage. Seat assignments and itinerary changes are subject to carrier availability.
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </SideDrawer>

  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'no-footer' })

import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import SideDrawer from '@/components/ui/SideDrawer.vue'
import { Plane, Star, Luggage, Users, Clock, Briefcase, Archive, Check, X, ArrowRight, ChevronDown, Info } from 'lucide-vue-next'
import { useSearchFlights } from '@/composables/modules/flights/useSearchFlights'
import { useFetchPopularFlights } from '@/composables/modules/flights/useFetchPopularFlights'
import { useTripPurpose } from '@/composables/modules/flights/useTripPurpose'
import { flightsApi } from '@/api_factory/modules/flights'
import { packagesApi } from '@/api_factory/modules/packages'
import FlightGroup from '@/components/FlightGroup.vue'
import FlightAdCarousel from '@/components/FlightAdCarousel.vue'
import AvailabilityCheckModal from '@/components/AvailabilityCheckModal.vue'
import { useSettings, localeToCurrency } from '@/composables/useSettings'
import LocationPicker from '@/components/LocationPicker.vue'
import Occupancypicker from '@/components/Occupancypicker.vue'
import { useAmadeusLocations } from '@/composables/modules/flights/useAmadeusLocations'
import DatePricingCarousel from '@/components/flights/DatePricingCarousel.vue'
import AirlinePricingCarousel from '@/components/flights/AirlinePricingCarousel.vue'
import { useCustomToast } from '@/composables/core/useCustomToast'

const { loading, flights, searchFlights } = useSearchFlights()
const { popularFlights, fetchPopularFlights } = useFetchPopularFlights()
const { loading: purposeLoading, prediction, predictTripPurpose } = useTripPurpose()
const { setCurrency, formatPrice } = useSettings()
const { detectNearestAirports } = useAmadeusLocations()
const { formatFrom } = useCurrencyConvert()
const featuredDeal = ref<any>(null)
const { showToast } = useCustomToast()

// Top-level router and route
const router = useRouter()
const route = useRoute()

// ── Refs ──────────────────────────────────────────────────────────────
const activeField = ref<string | null>(null)
const openField = (field: string) => {
  activeField.value = field
}
const dateRef = ref<HTMLElement | null>(null)
const sortRef = ref<HTMLElement | null>(null)

const expandedVariants = ref<Record<string, boolean>>({})
const toggleVariant = (id: string) => {
  expandedVariants.value[id] = !expandedVariants.value[id]
}

// ── Fare Variants side drawer Refs ────────────────────────────────────
const showVariantsDrawer = ref(false)
const selectedFlightSchedule = ref<any>(null)
const activeFlightVariants = ref<any[]>([])
const showDrawerFlightDetails = ref(true)
const calViewDate = ref(new Date())
const sortOpen = ref(false)
const mobileFilters = ref(false)

// Advanced Filter States
const activeStops = ref<number[]>([])
const activeAirlines = ref<string[]>([])
const activeCabinClasses = ref<string[]>([])
const activeTravelBaggage = ref<string[]>([])
const activeDepTimes = ref<string[]>([])
const activeArrTimes = ref<string[]>([])
const activeArrivalAirports = ref<string[]>([])
const activeLayoverAirports = ref<string[]>([])

const maxPriceFilter = ref(99999)
const maxDurationFilter = ref(99999)

const activeFare = ref('cheapest')
const sortBy = ref('price')
const checkingAvailability = ref(false)
const showAllAirlines = ref(false)
const showAllLayovers = ref(false)

const searchQuery = ref({
  origin: '',
  destination: '',
  departureDate: '',
  returnDate: '',
  type: 'oneway',
  adults: 1,
  children: 0,
  infantsOnLap: 0,
  infantsInSeat: 0,
  cabinClass: 'economy',
  slices: [] as any[]
})

function loadFromQuery(r: any) {
  if (!r?.query) return
  if (r.query.origin) { searchQuery.value.origin = String(r.query.origin) }
  if (r.query.destination) { searchQuery.value.destination = String(r.query.destination) }
  if (r.query.departureDate) searchQuery.value.departureDate = String(r.query.departureDate)
  if (r.query.returnDate) searchQuery.value.returnDate = String(r.query.returnDate)
  if (r.query.type) searchQuery.value.type = String(r.query.type)
  if (r.query.slices) {
    try {
      searchQuery.value.slices = JSON.parse(String(r.query.slices))
    } catch (e) {
      console.error('Failed to parse slices', e)
    }
  }
  
  // Support both old 'passengers' and new granular props
  if (r.query.adults) searchQuery.value.adults = parseInt(String(r.query.adults)) || 1
  else if (r.query.passengers) searchQuery.value.adults = parseInt(String(r.query.passengers)) || 1
  
  if (r.query.children) searchQuery.value.children = parseInt(String(r.query.children)) || 0
  
  if (r.query.infantsOnLap) searchQuery.value.infantsOnLap = parseInt(String(r.query.infantsOnLap)) || 0
  if (r.query.infantsInSeat) searchQuery.value.infantsInSeat = parseInt(String(r.query.infantsInSeat)) || 0
  if (r.query.infants && !r.query.infantsOnLap && !r.query.infantsInSeat) {
    searchQuery.value.infantsOnLap = parseInt(String(r.query.infants)) || 0
  }
  
  if (r.query.cabinClass) searchQuery.value.cabinClass = String(r.query.cabinClass)
  else if (r.query.class) searchQuery.value.cabinClass = String(r.query.class)
}

// Initialize immediately so initial render has query data
loadFromQuery(route)

const cabinClasses = [
  { value: 'economy',         label: 'Economy' },
  { value: 'premium_economy', label: 'Premium Economy' },
  { value: 'business',        label: 'Business' },
  { value: 'first',           label: 'First' },
]

const summary = computed(() => {
  const t = searchQuery.value.adults + searchQuery.value.children + searchQuery.value.infantsOnLap + searchQuery.value.infantsInSeat
  const cabinLabel = cabinClasses.find(c => c.value === searchQuery.value.cabinClass)?.label || 'Economy'
  return `${t} Passenger${t > 1 ? 's' : ''}, ${cabinLabel}`
})

// All airports for search & city lookup (preserve dictionary)
const allAirports = [
  { city: 'Lagos', code: 'LOS' }, { city: 'Abuja', code: 'ABV' },
  { city: 'Dubai', code: 'DXB' }, { city: 'London', code: 'LHR' },
  { city: 'London Gatwick', code: 'LGW' }, { city: 'Accra', code: 'ACC' },
  { city: 'Nairobi', code: 'NBO' }, { city: 'New York JFK', code: 'JFK' },
  { city: 'New York Newark', code: 'EWR' }, { city: 'Paris CDG', code: 'CDG' },
  { city: 'Amsterdam', code: 'AMS' }, { city: 'Frankfurt', code: 'FRA' },
  { city: 'Istanbul', code: 'IST' }, { city: 'Cairo', code: 'CAI' },
  { city: 'Johannesburg', code: 'JNB' }, { city: 'Cape Town', code: 'CPT' },
  { city: 'Addis Ababa', code: 'ADD' }, { city: 'Doha', code: 'DOH' },
  { city: 'Toronto', code: 'YYZ' }, { city: 'Singapore', code: 'SIN' },
  { city: 'Hong Kong', code: 'HKG' }, { city: 'Mumbai', code: 'BOM' },
  { city: 'Kigali', code: 'KGL' }, { city: 'Dar es Salaam', code: 'DAR' },
  { city: 'Port Harcourt', code: 'PHC' }, { city: 'Enugu', code: 'ENU' },
]

const handleGlobalMousedown = (e: MouseEvent) => {
  if (activeField.value === 'date') {
    if (dateRef.value && !dateRef.value.contains(e.target as Node)) {
      activeField.value = null
    }
  }
  if (sortRef.value && !sortRef.value.contains(e.target as Node)) {
    sortOpen.value = false
  }
}

// ── Calendar ──────────────────────────────────────────────────────────
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

const calMonthLabel = computed(() =>
  `${MONTHS[calViewDate.value.getMonth()]} ${calViewDate.value.getFullYear()}`
)

const calCells = computed(() => {
  const y = calViewDate.value.getFullYear()
  const m = calViewDate.value.getMonth()
  const firstDay = new Date(y, m, 1).getDay()
  const days = new Date(y, m + 1, 0).getDate()
  const today = new Date(); today.setHours(0,0,0,0)
  const cells: any[] = []
  for (let i = 0; i < firstDay; i++) cells.push({ key: `b${i}`, date: null, day: '', past: false, selected: false, today: false })
  for (let d = 1; d <= days; d++) {
    const dt = new Date(y, m, d)
    const iso = dt.toISOString().split('T')[0]
    cells.push({ key: iso, date: iso, day: d, past: dt < today, selected: searchQuery.value.departureDate === iso, today: dt.getTime() === today.getTime() })
  }
  return cells
})

const prevMonth = () => { const d = new Date(calViewDate.value); d.setMonth(d.getMonth()-1); calViewDate.value = d }
const nextMonth = () => { const d = new Date(calViewDate.value); d.setMonth(d.getMonth()+1); calViewDate.value = d }
const pickDate = (iso: string) => {
  searchQuery.value.departureDate = iso
  activeField.value = null
  nextTick(() => { activeField.value = 'pax' })
}

function formatDate(iso: string) {
  const parts = iso.split('-').map(Number)
  if (parts.length < 3) return iso
  const y = parts[0]
  const m = parts[1]
  const d = parts[2]
  if (y === undefined || m === undefined || d === undefined) return iso
  const monthName = MONTHS[m - 1]
  const monthAbbr = monthName ? monthName.slice(0, 3) : ''
  return `${d} ${monthAbbr} ${y}`
}

// ── Flight data ───────────────────────────────────────────────────────
const displayedFlights = computed(() => {
  const src = flights.value?.length ? flights.value : (popularFlights.value || [])
  return Array.isArray(src) ? src.filter(Boolean) : []
})

const availableAirlines = computed(() =>
  [...new Set(displayedFlights.value.map((f: any) => f.airline).filter(Boolean))]
)

const minPrice = computed(() => {
  if (!displayedFlights.value.length) return 0
  return Math.floor(Math.min(...displayedFlights.value.map((f: any) => f.priceWithCommission || f.price || 0)))
})
const maxPrice = computed(() => {
  if (!displayedFlights.value.length) return 10000
  return Math.ceil(Math.max(...displayedFlights.value.map((f: any) => f.priceWithCommission || f.price || 0)))
})
watch(maxPrice, v => { maxPriceFilter.value = v }, { immediate: true })

const minDuration = computed(() => {
  if (!displayedFlights.value.length) return 0
  return Math.min(...displayedFlights.value.map((f: any) => f.duration || 0))
})
const maxDuration = computed(() => {
  if (!displayedFlights.value.length) return 38 * 60
  return Math.max(...displayedFlights.value.map((f: any) => f.duration || 0))
})
watch(maxDuration, v => { maxDurationFilter.value = v }, { immediate: true })

function getTimeOfDay(isoString: string) {
  if (!isoString) return 'unknown'
  let date: Date;
  try {
    date = new Date(isoString)
  } catch (e) {
    if (typeof isoString === 'string' && isoString.includes(':')) {
      const h = parseInt(isoString.split(':')[0])
      if (h >= 5 && h < 12) return 'morning'
      if (h >= 12 && h < 18) return 'afternoon'
      return 'evening'
    }
    return 'unknown'
  }
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'afternoon'
  return 'evening'
}

const filteredFlights = computed(() =>
  displayedFlights.value.filter((f: any) => {
    const price = f.priceWithCommission || f.price || 0
    if (price > maxPriceFilter.value) return false
    
    // Duration
    if ((f.duration || 0) > maxDurationFilter.value) return false
    
    // Stops
    if (activeStops.value.length) {
      const stops = f.stops ?? 0
      const ns = stops >= 2 ? 2 : stops
      if (!activeStops.value.includes(ns)) return false
    }
    
    // Airlines
    if (activeAirlines.value.length && !activeAirlines.value.includes(f.airline)) return false
    
    // Cabin Classes
    if (activeCabinClasses.value.length && !activeCabinClasses.value.includes(f.cabinClass || 'economy')) return false
    
    // Travel & Baggage
    if (activeTravelBaggage.value.length) {
      const variant = getFareVariantDetails(f)
      if (activeTravelBaggage.value.includes('seat') && variant.seatText.includes('for a fee')) return false
      if (activeTravelBaggage.value.includes('nocancel') && !f.conditions?.refundable) return false
      if (activeTravelBaggage.value.includes('changes') && !f.conditions?.changeable) return false
    }
    
    // Departure Times
    if (activeDepTimes.value.length) {
      if (!activeDepTimes.value.includes(getTimeOfDay(f.departureTime))) return false
    }
    
    // Arrival Times
    if (activeArrTimes.value.length) {
      if (!activeArrTimes.value.includes(getTimeOfDay(f.arrivalTime))) return false
    }
    
    // Arrival Airports
    if (activeArrivalAirports.value.length) {
      if (!activeArrivalAirports.value.includes(f.destination)) return false
    }
    
    // Layover Airports
    if (activeLayoverAirports.value.length) {
      if (!f.segments || f.segments.length <= 1) return false
      const layovers = f.segments.slice(0, -1).map((s: any) => s.destination)
      if (!layovers.some((l: string) => activeLayoverAirports.value.includes(l))) return false
    }
    
    return true
  })
)

// Computed metadata for filters (counts and min prices)
const filterMetadata = computed(() => {
  const meta = {
    stops: {} as Record<number, { count: number, minPrice: number }>,
    airlines: {} as Record<string, { count: number, minPrice: number }>,
    cabinClasses: {} as Record<string, { count: number, minPrice: number }>,
    arrivalAirports: {} as Record<string, { count: number, minPrice: number }>,
    layovers: {} as Record<string, { count: number, minPrice: number }>,
  }
  
  displayedFlights.value.forEach((f: any) => {
    const price = f.priceWithCommission || f.price || 0
    
    // Stops
    const stops = f.stops ?? 0
    const ns = stops >= 2 ? 2 : stops
    if (!meta.stops[ns]) meta.stops[ns] = { count: 0, minPrice: price }
    meta.stops[ns].count++
    meta.stops[ns].minPrice = Math.min(meta.stops[ns].minPrice, price)
    
    // Airlines
    if (f.airline) {
      if (!meta.airlines[f.airline]) meta.airlines[f.airline] = { count: 0, minPrice: price }
      meta.airlines[f.airline].count++
      meta.airlines[f.airline].minPrice = Math.min(meta.airlines[f.airline].minPrice, price)
    }
    
    // Cabin Class
    const cc = f.cabinClass || 'economy'
    if (!meta.cabinClasses[cc]) meta.cabinClasses[cc] = { count: 0, minPrice: price }
    meta.cabinClasses[cc].count++
    meta.cabinClasses[cc].minPrice = Math.min(meta.cabinClasses[cc].minPrice, price)
    
    // Arrival Airports
    if (f.destination) {
      if (!meta.arrivalAirports[f.destination]) meta.arrivalAirports[f.destination] = { count: 0, minPrice: price }
      meta.arrivalAirports[f.destination].count++
      meta.arrivalAirports[f.destination].minPrice = Math.min(meta.arrivalAirports[f.destination].minPrice, price)
    }
    
    // Layovers
    if (f.segments && f.segments.length > 1) {
      const layovers = f.segments.slice(0, -1).map((s: any) => s.destination)
      const uniqueLayovers = [...new Set(layovers)] as string[]
      uniqueLayovers.forEach((l) => {
        if (!meta.layovers[l]) meta.layovers[l] = { count: 0, minPrice: price }
        meta.layovers[l].count++
        meta.layovers[l].minPrice = Math.min(meta.layovers[l].minPrice, price)
      })
    }
  })
  
  // Sort dictionaries nicely
  const sortedMeta = {
    stops: meta.stops,
    airlines: Object.fromEntries(Object.entries(meta.airlines).sort((a,b) => b[1].count - a[1].count)),
    cabinClasses: meta.cabinClasses,
    arrivalAirports: Object.fromEntries(Object.entries(meta.arrivalAirports).sort((a,b) => b[1].count - a[1].count)),
    layovers: Object.fromEntries(Object.entries(meta.layovers).sort((a,b) => b[1].count - a[1].count)),
  }
  
  return sortedMeta
})

function formatFlightDate(isoString: string) {
  if (!isoString) return ''
  try {
    const d = new Date(isoString)
    if (isNaN(d.getTime())) return ''
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  } catch (e) {
    return ''
  }
}

function calcLayover(seg1: any, seg2: any) {
  if (!seg1?.arrivalTime || !seg2?.departureTime) return ''
  try {
    const t1 = new Date(seg1.arrivalTime).getTime()
    const t2 = new Date(seg2.departureTime).getTime()
    const diff = t2 - t1
    if (isNaN(diff) || diff <= 0) return ''
    const minutes = Math.round(diff / 60000)
    return formatDuration(minutes)
  } catch (e) {
    return ''
  }
}

function getScheduleKey(flight: any) {
  if (!flight) return ''
  const segments = flight.itineraries?.length
    ? flight.itineraries.flatMap((it: any) => it.segments || [])
    : (flight.segments || [])
  if (!segments.length) return flight.offerId || flight.id || ''
  return segments.map((s: any) => `${s.airline || ''}-${s.flightNumber || ''}-${s.origin || ''}-${s.destination || ''}-${s.departureTime || ''}`).join('|')
}

// Groups all filtered flights by schedule
const groupedSchedules = computed(() => {
  const groups: Record<string, any[]> = {}
  
  filteredFlights.value.forEach((flight: any) => {
    const key = getScheduleKey(flight)
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(flight)
  })
  
  return groups
})

const sortedFlights = computed(() => {
  const primaries = Object.keys(groupedSchedules.value).map(key => {
    const group = groupedSchedules.value[key] || []
    // Sort group variants by price (cheapest first) with deterministic tie-break
    const sortedGroup = [...group].sort((a: any, b: any) => {
      const priceA = a.priceWithCommission || a.price || 0
      const priceB = b.priceWithCommission || b.price || 0
      if (Math.abs(priceA - priceB) > 0.01) return priceA - priceB
      return (a.id || a.offerId || '').localeCompare(b.id || b.offerId || '')
    })
    // The first one is the representative cheapest offer
    return sortedGroup[0]
  })
  
  return primaries.sort((a: any, b: any) => {
    const priceA = a.priceWithCommission || a.price || 0
    const priceB = b.priceWithCommission || b.price || 0
    const durA = a.duration || 9999
    const durB = b.duration || 9999

    if (sortBy.value === 'price') {
      if (Math.abs(priceA - priceB) > 0.01) return priceA - priceB
      if (durA !== durB) return durA - durB
    } else if (sortBy.value === 'duration') {
      if (durA !== durB) return durA - durB
      if (Math.abs(priceA - priceB) > 0.01) return priceA - priceB
    } else {
      // Recommended: composite score
      const scoreA = priceA * 0.7 + durA * 0.3
      const scoreB = priceB * 0.7 + durB * 0.3
      if (Math.abs(scoreA - scoreB) > 0.01) return scoreA - scoreB
    }

    // Deterministic tie-breakers
    const stopsA = a.stops ?? 0
    const stopsB = b.stops ?? 0
    if (stopsA !== stopsB) return stopsA - stopsB

    const airlineA = a.airline || ''
    const airlineB = b.airline || ''
    if (airlineA !== airlineB) return airlineA.localeCompare(airlineB)

    return (a.departureTime || '').localeCompare(b.departureTime || '')
  })
})

const drawerItineraries = computed(() => {
  if (!selectedFlightSchedule.value) return []
  if (selectedFlightSchedule.value.itineraries && Array.isArray(selectedFlightSchedule.value.itineraries) && selectedFlightSchedule.value.itineraries.length > 0) {
    return selectedFlightSchedule.value.itineraries.map((itin: any, i: number) => ({
      ...itin,
      title: i === 0 ? 'Outbound Flight' : (i === 1 ? 'Return Flight' : `Leg ${i + 1}`),
      airline: itin.segments?.[0]?.airline || selectedFlightSchedule.value.airline,
      airlineLogo: itin.segments?.[0]?.airlineLogo || selectedFlightSchedule.value.airlineLogo,
      departureTime: itin.departureTime || itin.segments?.[0]?.departureTime,
      arrivalTime: itin.arrivalTime || itin.segments?.[itin.segments.length - 1]?.arrivalTime,
      duration: itin.duration,
      stops: itin.stops ?? (itin.segments ? itin.segments.length - 1 : 0),
      segments: itin.segments || []
    }))
  }
  // Single leg fallback
  return [{
    title: 'Flight Itinerary',
    airline: selectedFlightSchedule.value.airline,
    airlineLogo: selectedFlightSchedule.value.airlineLogo,
    departureTime: selectedFlightSchedule.value.departureTime,
    arrivalTime: selectedFlightSchedule.value.arrivalTime,
    duration: selectedFlightSchedule.value.duration,
    stops: selectedFlightSchedule.value.stops ?? (selectedFlightSchedule.value.segments ? selectedFlightSchedule.value.segments.length - 1 : 0),
    segments: selectedFlightSchedule.value.segments || []
  }]
})

const openVariantsDrawer = (flight: any) => {
  const key = getScheduleKey(flight)
  const variants = groupedSchedules.value[key] || [flight]
  
  // Sort by price first
  const sorted = [...variants].sort((a: any, b: any) => {
    const priceA = a.priceWithCommission || a.price || 0
    const priceB = b.priceWithCommission || b.price || 0
    return priceA - priceB
  })
  
  // Deduplicate: keep only the cheapest offer per unique fare brand + cabin + conditions
  const seen = new Map<string, any>()
  sorted.forEach((v: any) => {
    const details = getFareVariantDetails(v)
    const dedupeKey = [
      details.brandName,
      details.cabinLabel,
      v.conditions?.refundable ? 'R' : 'NR',
      v.conditions?.changeable ? 'C' : 'NC',
      details.checkedBags,
    ].join('|')
    if (!seen.has(dedupeKey)) {
      seen.set(dedupeKey, v)
    }
    // else skip — we already have a cheaper one
  })
  
  activeFlightVariants.value = Array.from(seen.values())
  selectedFlightSchedule.value = flight
  showDrawerFlightDetails.value = true
  showVariantsDrawer.value = true
}

const selectVariant = async (variant: any) => {
  showVariantsDrawer.value = false
  await selectFlight(variant)
}

function getFareVariantDetails(variant: any) {
  const cabin = variant.cabinClass || 'economy'
  const isDuffel = variant.provider === 'duffel'
  const rawOffer = variant.rawOffer
  
  // === BRAND NAME ===
  let brandName = ''
  if (variant.fareBrandName) {
    brandName = variant.fareBrandName
  } else if (rawOffer?.slices?.[0]?.fare_brand_name) {
    brandName = rawOffer.slices[0].fare_brand_name
  } else if (rawOffer?.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.brandedFare) {
    brandName = rawOffer.travelerPricings[0].fareDetailsBySegment[0].brandedFare
  } else if (rawOffer?.slices?.[0]?.segments?.[0]?.passengers?.[0]?.cabin_class_marketing_name) {
    brandName = rawOffer.slices[0].segments[0].passengers[0].cabin_class_marketing_name
  } else if (rawOffer?.slices?.[0]?.segments?.[0]?.passengers?.[0]?.fare_basis_code) {
    brandName = rawOffer.slices[0].segments[0].passengers[0].fare_basis_code
  }
  
  if (!brandName) {
    if (cabin === 'economy') {
      if (variant.conditions?.refundable) brandName = 'Flexible Economy'
      else if (variant.conditions?.changeable) brandName = 'Standard Economy'
      else brandName = 'Basic Economy'
    } else if (cabin === 'premium_economy') {
      brandName = 'Premium Economy'
    } else if (cabin === 'business') {
      brandName = 'Business'
    } else {
      brandName = 'First Class'
    }
  }
  
  brandName = brandName.split('_').join(' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')

  // === CABIN LABEL ===
  // Use airline's marketing name when available 
  let cabinLabel = ''
  if (isDuffel && rawOffer?.slices?.[0]?.segments?.[0]?.passengers?.[0]?.cabin_class_marketing_name) {
    cabinLabel = rawOffer.slices[0].segments[0].passengers[0].cabin_class_marketing_name
  } else {
    cabinLabel = cabin.split('_').join(' ').split(' ').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
  }

  // === BAGGAGE (read REAL data from Duffel's `baggages` array) ===
  let carryOn = 'Carry-on bag included'
  let checkedBags = '1st checked bag: for a fee'
  
  if (isDuffel) {
    // Duffel uses `baggages` array on each passenger within each segment
    const firstPax = rawOffer?.slices?.[0]?.segments?.[0]?.passengers?.[0]
    const baggages = firstPax?.baggages || []
    
    let carryOnCount = 0
    let checkedCount = 0
    
    baggages.forEach((bag: any) => {
      if (bag.type === 'carry_on') {
        carryOnCount += bag.quantity || 0
      } else if (bag.type === 'checked') {
        checkedCount += bag.quantity || 0
      }
    })
    
    // Carry-on
    if (carryOnCount > 0) {
      carryOn = `${carryOnCount} carry-on bag${carryOnCount > 1 ? 's' : ''} included`
    } else if (baggages.length > 0 && carryOnCount === 0) {
      // If baggages exist but no carry_on type, it's not included
      carryOn = 'Carry-on bag: for a fee'
    }
    
    // Checked bags
    if (checkedCount > 0) {
      checkedBags = `${checkedCount} checked bag${checkedCount > 1 ? 's' : ''} included`
    } else {
      checkedBags = '1st checked bag: for a fee'
    }
  } else {
    // Amadeus / other providers
    const baggage = variant.baggageIncluded || variant.rawOffer?.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.includedCheckedBags
    if (baggage) {
      const quantity = baggage.quantity !== undefined ? baggage.quantity : (typeof baggage === 'object' ? 1 : parseInt(String(baggage)))
      if (quantity > 0) {
        checkedBags = `${quantity} checked bag${quantity > 1 ? 's' : ''} included`
      }
    }
  }

  // === REFUND & CHANGE CONDITIONS (read REAL data from Duffel conditions) ===
  let refundText = 'Non-refundable'
  let changeText = 'Non-changeable'
  
  if (isDuffel && rawOffer?.conditions) {
    // Duffel conditions are at offer.conditions.refund_before_departure / change_before_departure
    const refundCond = rawOffer.conditions.refund_before_departure
    const changeCond = rawOffer.conditions.change_before_departure
    
    if (refundCond?.allowed === true) {
      if (refundCond.penalty_amount) {
        refundText = `Refundable (fee: ${formatPrice(parseFloat(refundCond.penalty_amount))})`
      } else {
        refundText = 'Fully refundable'
      }
    } else if (refundCond?.allowed === false) {
      refundText = 'Non-refundable'
    }
    
    if (changeCond?.allowed === true) {
      if (changeCond.penalty_amount) {
        changeText = `Changes for a fee (from ${formatPrice(parseFloat(changeCond.penalty_amount))})`
      } else {
        changeText = 'Changes included, only pay fare difference'
      }
    } else if (changeCond?.allowed === false) {
      changeText = 'Non-changeable'
    }
  } else if (variant.conditions) {
    // Fallback to mapped conditions
    if (variant.conditions.refundable) {
      const penalty = variant.conditions.refundPenalty
      refundText = penalty ? `Refundable (fee: ${formatPrice(Number(penalty))})` : 'Fully refundable'
    }
    if (variant.conditions.changeable) {
      const penalty = variant.conditions.changePenalty
      changeText = penalty ? `Changes for a fee (from ${formatPrice(Number(penalty))})` : 'Changes included, only pay fare difference'
    }
  }

  // === SEAT SELECTION ===
  let seatText = 'Seat choice for a fee'
  // Higher fare brands typically include seat selection
  const brandLower = brandName.toLowerCase()
  if (cabin === 'business' || cabin === 'first' ||
      brandLower.includes('flex') || brandLower.includes('plus') || 
      brandLower.includes('select') || brandLower.includes('elite') ||
      brandLower.includes('delight') || brandLower.includes('classic')) {
    seatText = 'Seat choice included'
  }

  return {
    brandName,
    cabinLabel,
    seatText,
    carryOn,
    checkedBags,
    refundText,
    changeText
  }
}

function formatTime(isoString: string) {
  if (!isoString) return '—'
  try {
    const date = new Date(isoString)
    const timeStr = date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
    return timeStr.replace(' ', '').toLowerCase()
  } catch (e) {
    if (typeof isoString === 'string' && isoString.includes(':')) {
      return isoString.split(':').slice(0, 2).join(':')
    }
    return isoString
  }
}

function formatDuration(val: any) {
  if (!val) return '—'
  if (typeof val === 'string' && val.startsWith('PT')) {
    const match = val.match(/PT(?:(\d+)H)?(?:(\d+)M)?/)
    if (match) {
      const h = match[1] ? `${match[1]}h` : ''
      const m = match[2] ? ` ${match[2]}m` : ''
      return (h + m).trim() || '—'
    }
  }
  const minutes = parseInt(val)
  if (!isNaN(minutes)) {
    const h = Math.floor(minutes / 60)
    const m = minutes % 60
    if (h === 0) return `${m}m`
    return `${h}h ${m}m`
  }
  return String(val)
}

const filteredGrouped = computed(() =>
  sortedFlights.value.reduce((acc: any, f: any) => {
    const k = f.airline || 'Other'
    if (!acc[k]) acc[k] = []
    acc[k].push(f)
    return acc
  }, {})
)

const airlineMeta = computed(() =>
  Object.keys(filteredGrouped.value).slice(0,5).map(name => ({
    name, logo: filteredGrouped.value[name][0]?.airlineLogo
  }))
)

const activeFilterCount = computed(() =>
  activeStops.value.length + activeAirlines.value.length + (maxPriceFilter.value < maxPrice.value ? 1 : 0)
)

// ── Fare matrix ───────────────────────────────────────────────────────
const stopLabels = ['Non-stop', '1 Stop', '1+ Stops']
const stopOptions = [{ label: 'Non-stop', value: 0 }, { label: '1 stop', value: 1 }, { label: '2+ stops', value: 2 }]
const fareTypes = [
  { key: 'cheapest', label: 'Cheapest fare', badge: 'Best price' },
  { key: 'fastest', label: 'Fastest route', badge: 'Quickest' },
  { key: 'recommended', label: 'Top pick', badge: 'Recommended' },
]
const sortOptions = [
  { value: 'price', label: 'Price — low to high' },
  { value: 'duration', label: 'Duration — shortest' },
  { value: 'recommended', label: 'Recommended' },
]
const currentSort = computed(() => sortOptions.find(o => o.value === sortBy.value)!)

const getMatrixPrice = (type: string) => {
  const fl = displayedFlights.value
  if (!fl.length) return '—'
  const prices = fl.map((f: any) => f.priceWithCommission || f.price || 0)
  if (type === 'cheapest') return Math.min(...prices)
  if (type === 'fastest') {
    const f = [...fl].sort((a: any, b: any) => (a.duration||9999)-(b.duration||9999))[0]
    return (f.priceWithCommission || f.price || 0)
  }
  return (fl[0].priceWithCommission || fl[0].price || 0)
}

const getMatrixPriceFor = (airline: string, sl: string) => {
  const sc = sl === 'Non-stop' ? 0 : sl === '1 Stop' ? 1 : 2
  const fl = filteredGrouped.value[airline] || []
  const f2 = fl.filter((f: any) => sc === 2 ? (f.stops||0) >= 2 : (f.stops||0) === sc)
  if (!f2.length) return null
  return Math.min(...f2.map((f: any) => f.priceWithCommission || f.price || 0))
}

const jumpTo = (airline: string) => {
  const el = document.getElementById(`group-${airline.replace(/\s+/g, '-')}`)
  if (el) window.scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' })
}

// ── Actions ───────────────────────────────────────────────────────────
const handleSearch = () => {
  if (searchQuery.value.type !== 'multicity') {
    if (!searchQuery.value.origin || !searchQuery.value.destination) {
      showToast({ title: 'Missing Route', message: 'Please select both origin and destination.', toastType: 'warning' })
      return
    }

    // Clear stale returnDate for one-way trips
    if (searchQuery.value.type === 'oneway') {
      searchQuery.value.returnDate = ''
    }

    // Validate dates are not in the past
    const today = new Date().toISOString().split('T')[0]
    if (searchQuery.value.departureDate && searchQuery.value.departureDate < today) {
      showToast({ title: 'Invalid Date', message: 'Departure date cannot be in the past. Please select a future date.', toastType: 'error' })
      return
    }
    if (searchQuery.value.type === 'roundtrip' && searchQuery.value.returnDate && searchQuery.value.returnDate < today) {
      showToast({ title: 'Invalid Date', message: 'Return date cannot be in the past. Please select a future date.', toastType: 'error' })
      searchQuery.value.returnDate = ''
      return
    }
  } else {
    if (!searchQuery.value.slices || searchQuery.value.slices.length === 0) {
      showToast({ title: 'Missing Flights', message: 'Please add at least one flight leg.', toastType: 'warning' })
      return
    }
  }
  
  activeField.value = null

  // Keep the browser URL updated so page refreshes and copied links are 100% consistent across tabs and browsers
  if (router && route) {
    const curQ = route.query || {}
    const newQ: any = {
      origin: searchQuery.value.origin,
      destination: searchQuery.value.destination,
      departureDate: searchQuery.value.departureDate,
      returnDate: searchQuery.value.returnDate || undefined,
      type: searchQuery.value.type,
      adults: searchQuery.value.adults,
      children: searchQuery.value.children || undefined,
      infantsOnLap: searchQuery.value.infantsOnLap || undefined,
      infantsInSeat: searchQuery.value.infantsInSeat || undefined,
      cabinClass: searchQuery.value.cabinClass,
      slices: searchQuery.value.slices && searchQuery.value.slices.length ? JSON.stringify(searchQuery.value.slices) : undefined
    }
    const hasChanged = Object.keys(newQ).some(k => String(newQ[k] || '') !== String(curQ[k] || ''))
    if (hasChanged) {
      router.replace({ query: newQ }).catch(() => {})
    }
  }

  searchFlights(searchQuery.value)?.catch?.((err: any) => console.warn('Flight search failed:', err))
  predictTripPurpose({ origin: searchQuery.value.origin, destination: searchQuery.value.destination, departureDate: searchQuery.value.departureDate })
}

const handleDateSelect = (dates: { departureDate: string, returnDate?: string }) => {
  if (dates.departureDate) searchQuery.value.departureDate = dates.departureDate
  if (dates.returnDate !== undefined) searchQuery.value.returnDate = dates.returnDate
  
  if (import.meta.client) {
    window.dispatchEvent(new CustomEvent('flybeth:update-flight-criteria', {
      detail: {
        departureDate: dates.departureDate,
        returnDate: dates.returnDate
      }
    }))
  }
  
  handleSearch()
}

const swapLocations = () => {
  const t = searchQuery.value.origin; searchQuery.value.origin = searchQuery.value.destination; searchQuery.value.destination = t
}

const handleAdjustDates = () => {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 120, behavior: 'smooth' })
  }
  activeField.value = 'date'
}

const handleRouteSelect = (route: { origin: string; destination: string }) => {
  searchQuery.value.origin = route.origin
  searchQuery.value.destination = route.destination
  handleSearch()
}

const handleTipAction = (type: 'dates' | 'airports' | 'filters') => {
  if (type === 'filters') {
    clearFilters()
  } else if (type === 'airports') {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 120, behavior: 'smooth' })
    }
    activeField.value = 'dest'
  } else {
    handleAdjustDates()
  }
}



const toggleStop = (v: number) => {
  const i = activeStops.value.indexOf(v)
  if (i >= 0) activeStops.value.splice(i, 1); else activeStops.value.push(v)
}
const toggleAirline = (al: string) => {
  const i = activeAirlines.value.indexOf(al)
  if (i >= 0) activeAirlines.value.splice(i, 1); else activeAirlines.value.push(al)
}
const toggleCabinClass = (val: string) => {
  const i = activeCabinClasses.value.indexOf(val)
  if (i >= 0) activeCabinClasses.value.splice(i, 1); else activeCabinClasses.value.push(val)
}
const toggleTravelBaggage = (val: string) => {
  const i = activeTravelBaggage.value.indexOf(val)
  if (i >= 0) activeTravelBaggage.value.splice(i, 1); else activeTravelBaggage.value.push(val)
}
const toggleDepTime = (val: string) => {
  const i = activeDepTimes.value.indexOf(val)
  if (i >= 0) activeDepTimes.value.splice(i, 1); else activeDepTimes.value.push(val)
}
const toggleArrTime = (val: string) => {
  const i = activeArrTimes.value.indexOf(val)
  if (i >= 0) activeArrTimes.value.splice(i, 1); else activeArrTimes.value.push(val)
}
const toggleArrivalAirport = (val: string) => {
  const i = activeArrivalAirports.value.indexOf(val)
  if (i >= 0) activeArrivalAirports.value.splice(i, 1); else activeArrivalAirports.value.push(val)
}
const toggleLayoverAirport = (val: string) => {
  const i = activeLayoverAirports.value.indexOf(val)
  if (i >= 0) activeLayoverAirports.value.splice(i, 1); else activeLayoverAirports.value.push(val)
}

const clearFilters = () => { 
  activeStops.value = []; 
  activeAirlines.value = []; 
  activeCabinClasses.value = [];
  activeTravelBaggage.value = [];
  activeDepTimes.value = [];
  activeArrTimes.value = [];
  activeArrivalAirports.value = [];
  activeLayoverAirports.value = [];
  maxPriceFilter.value = maxPrice.value;
  maxDurationFilter.value = maxDuration.value;
}

const selectFlight = async (flight: any) => {
  if (!flight) return
  
  // Show availability checking modal
  checkingAvailability.value = true
  
  try {
    // In a real flow, we might call an API here to re-validate the fare.
    // Simulated fare re-validation. Long enough for the promo carousel inside the
    // availability modal to rotate and be readable (2 slides).
    await new Promise(resolve => setTimeout(resolve, 4200))
    
    sessionStorage.setItem('selectedFlight', JSON.stringify(flight))
    const provider = flight.provider || 'duffel'
    
    if (import.meta.client) {
      sessionStorage.setItem('flybeth_checkout_payload', JSON.stringify({
        type: 'flight',
        id: String(flight.offerId||flight._id||flight.id||'unknown'),
        provider,
        // Carried so the summary renders immediately even if re-pricing is slow.
        name: flight.airline ? `${flight.airline} ${flight.flightNumbers?.[0] || ''}`.trim() : 'Selected flight',
        price: Number(flight.price || 0),
        priceWithCommission: Number(flight.priceWithCommission || flight.price || 0),
        currency: flight.currency || 'USD',
      }))
    }
    // `router.push` rather than `navigateTo`: we are past an `await`, and
    // `navigateTo` silently fails once the Nuxt instance is no longer active.
    await router.push('/checkout')
  } catch (error) {
    console.error('Fare validation failed', error)
  } finally {
    checkingAvailability.value = false
  }
}

function lookupCity(code: string) {
  const ap = allAirports.find(a => a.code === code)
  return ap ? `${ap.city} (${ap.code})` : code
}

const fetchFeaturedDeal = async () => {
  const id = route.query.deal
  if (!id) { featuredDeal.value = null; return }
  try {
    const res: any = await packagesApi.getById(String(id))
    featuredDeal.value = res?.data?.data ?? res?.data ?? null
  } catch { featuredDeal.value = null }
}
const dismissFeaturedDeal = () => { featuredDeal.value = null }

onMounted(async () => {
  // IMPORTANT: register the window listener and its cleanup synchronously,
  // BEFORE any `await`. Vue can only associate lifecycle hooks with the active
  // component instance during synchronous setup, so registering
  // `onBeforeUnmount` after an await silently never runs and leaks the listener.
  const handleFlightSearchEvent = (e: Event) => {
    const detail = (e as CustomEvent).detail
    if (!detail) return

    // Update searchQuery from the SearchWidget's state
    if (detail.origin) searchQuery.value.origin = detail.origin
    if (detail.destination) searchQuery.value.destination = detail.destination
    if (detail.departureDate) searchQuery.value.departureDate = detail.departureDate
    searchQuery.value.returnDate = detail.returnDate || ''
    if (detail.type) searchQuery.value.type = detail.type
    if (detail.adults) searchQuery.value.adults = detail.adults
    if (detail.children !== undefined) searchQuery.value.children = detail.children
    if (detail.infantsOnLap !== undefined) searchQuery.value.infantsOnLap = detail.infantsOnLap
    if (detail.infantsInSeat !== undefined) searchQuery.value.infantsInSeat = detail.infantsInSeat
    if (detail.cabinClass) searchQuery.value.cabinClass = detail.cabinClass
    if (detail.slices) {
      searchQuery.value.slices = typeof detail.slices === 'string' ? JSON.parse(detail.slices) : detail.slices
    }

    // Trigger the search immediately
    handleSearch()
  }
  window.addEventListener('flybeth:flight-search', handleFlightSearchEvent)
  onBeforeUnmount(() => {
    window.removeEventListener('flybeth:flight-search', handleFlightSearchEvent)
  })

  fetchFeaturedDeal()

  // Aggressively load parameters from URL first to prevent blank states
  loadFromQuery(route)

  let hasRestoredFromLocal = false
  if (!route.query.origin && !route.query.destination && import.meta.client) {
    try {
      const saved = localStorage.getItem('flybeth_last_flight_search')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.origin || parsed.destination) {
           searchQuery.value = { ...searchQuery.value, ...parsed }
           hasRestoredFromLocal = true
        }
      }
    } catch(e) {}
  }

  // Auto-set today's date if departureDate is empty
  if (!searchQuery.value.departureDate) {
    searchQuery.value.departureDate = new Date().toISOString().split('T')[0]
  }

  // Keep localStorage in sync for session restoration (NOT the URL)
  watch(searchQuery, (newVal) => {
    if (import.meta.client) {
      localStorage.setItem('flybeth_last_flight_search', JSON.stringify(newVal))
    }
  }, { deep: true })

  if (!route.query.origin && !hasRestoredFromLocal) {
    try {
      loading.value = true
      const ipRes = await fetch('https://ipapi.co/json/')
      const ipData = await ipRes.json()
      
      let autoOrigin = 'LHR' 
      
      if (ipData.country_code === 'NG') autoOrigin = 'LOS'
      else if (ipData.country_code === 'US') autoOrigin = 'JFK'
      else if (ipData.country_code === 'AE') autoOrigin = 'DXB'
      else if (ipData.country_code === 'GH') autoOrigin = 'ACC'
      else if (ipData.country_code === 'KE') autoOrigin = 'NBO'
      else if (ipData.country_code === 'FR') autoOrigin = 'CDG'
 
      searchQuery.value.origin = autoOrigin
      
      if (!searchQuery.value.departureDate) {
         searchQuery.value.departureDate = new Date(Date.now() + 14*86400000).toISOString().split('T')[0] || ''
      }
    } catch (e) {
      searchQuery.value.origin = 'LHR'
    } finally {
      loading.value = false
      if (searchQuery.value.destination) {
        handleSearch()
      }
    }
  } else {
    handleSearch()
  }
  fetchPopularFlights()

  // React to SearchWidget updating the route query
  watch(() => route.query.deal, () => { fetchFeaturedDeal() })
  watch(() => route.query, (newQuery, oldQuery) => {
    if (!newQuery || !oldQuery) return
    // Check if the query actually changed in a meaningful way
    const isDifferent = Object.keys(newQuery).some(k => newQuery[k] !== oldQuery[k])
    if (isDifferent) {
      loadFromQuery(route)
      handleSearch()
    }
  }, { deep: true })
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Onest:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@1,700&display=swap');

*, *::before, *::after { box-sizing: border-box; }

.fp-root {
  min-height: 100vh;
  background: #fff;
  font-family: 'Satoshi', sans-serif;
  color: #111;
  overflow-x: clip;
  max-width: 100vw;
}

.fp-wrap {
  max-width: 80rem; /* max-w-7xl matching navbar */
  margin: 0 auto;
  padding: 0 1.5rem; /* px-6 */
}

@media (min-width: 1024px) {
  .fp-wrap {
    padding: 0 2.5rem; /* lg:px-10 */
  }
}

/* ── Hero ──────────────────────────────────────────────────────────── */
.fp-hero {
  background: #0D1DAD;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding: 44px 0 56px;
  position: relative;
  overflow: visible;
}

.fp-hero--dest {
  background: #0D1DAD;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.fp-hero-bg { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }

/* Headline */
.fp-headline { margin-bottom: 20px; position: relative; z-index: 10; }
.fp-headline--dest { margin-bottom: 16px; }
.fp-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: rgba(255, 255, 255, 0.7); display: block; margin-bottom: 8px; }
.fp-h1 { font-family: 'Satoshi', sans-serif; font-size: clamp(26px, 4vw, 42px); font-weight: 800; line-height: 1.15; color: #ffffff; letter-spacing: -0.03em; }
.fp-h1 em, .fp-h1 span { font-style: normal; color: #FF8A00; }
.fp-h1--dest { color: #ffffff; font-size: clamp(24px, 3.8vw, 38px); }

/* ── Destination Features ──────────────────────────────────────────── */
.fp-dest-features {
  margin: 40px 0;
}
.fp-df-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}
.fp-df-item {
  background: #f8f9f7;
  padding: 32px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.fp-df-icon {
  margin-bottom: 20px;
  color: #0D1DAD;
}
.fp-df-h {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 8px;
}
.fp-df-p {
  font-size: 14px;
  color: #666;
  line-height: 1.5;
}
.fp-df-paylater {
  background: #F0F4FF;
  border-radius: 24px;
  padding: 40px;
  display: flex;
  align-items: center;
  gap: 40px;
}
.fp-df-pl-content {
  flex: 1;
}
.fp-df-pl-h2 {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 12px;
  color: #111;
}
.fp-df-pl-p {
  font-size: 16px;
  color: #444;
  margin-bottom: 24px;
  max-width: 500px;
  line-height: 1.5;
}
.fp-df-pl-badges {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.fp-pl-badge {
  padding: 8px 16px;
  border-radius: 100px;
  font-size: 14px;
  font-weight: 700;
  font-family: sans-serif;
}

/* ── Search bar ────────────────────────────────────────────────────── */
.fp-trip-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  position: relative;
  z-index: 10;
}
.fp-trip-tab {
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.25);
  padding: 8px 20px;
  border-radius: 100px;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: 'Satoshi', sans-serif;
}
.fp-trip-tab:hover {
  background: rgba(255, 255, 255, 0.25);
}
.fp-trip-tab--active {
  color: #111 !important;
  background: #fff !important;
  border-color: #fff !important;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.fp-hero:not(.fp-hero--dest) .fp-trip-tab {
  color: #111;
  background: rgba(0, 0, 0, 0.04);
  border-color: rgba(0, 0, 0, 0.08);
}
.fp-hero:not(.fp-hero--dest) .fp-trip-tab:hover {
  background: rgba(0, 0, 0, 0.08);
}
.fp-hero:not(.fp-hero--dest) .fp-trip-tab--active {
  color: #fff !important;
  background: #0D1DAD !important;
  border-color: #0D1DAD !important;
}

.fp-bar {
  background: #fff;
  border: 1.5px solid #e0e0d8;
  border-radius: 20px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.08);
  display: flex;
  align-items: stretch;
  position: relative;
  z-index: 50;
  overflow: visible;
  gap: 0;
  width: 100%;
  min-height: 76px;
}

/* Fields */
.fp-fld {
  position: relative;
  flex: 1;
  min-width: 0;
}

.fp-fld--from { flex: 1.4; }
.fp-fld--to { flex: 1.4; }
.fp-fld--date { flex: 1.1; }
.fp-fld--pax { flex: 0 0 auto; }

.fp-fld-inner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 24px;
  height: 100%;
  cursor: pointer;
  border-radius: 18px;
  transition: background 0.15s;
  min-width: 0;
}

.fp-fld-inner:hover { background: #f5f5f0; }
.fp-fld--active .fp-fld-inner { background: #f0f7f3; }

.fp-fld-ico { color: #aaa; flex-shrink: 0; }

.fp-fld-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  overflow: hidden;
}

.fp-fld-lbl {
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.14em;
  color: #bbb;
  white-space: nowrap;
}

.fp-fld-val {
  font-size: 14px;
  font-weight: 500;
  color: #bbb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fp-fld-val--set { color: #111; }

.fp-bar-sep {
  width: 1px;
  background: #D1D5DB;
  flex-shrink: 0;
  margin: 10px 0;
}

/* Swap button */
.fp-swap {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1.5px solid #e0e0d8;
  background: #fff;
  color: #888;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  align-self: center;
  margin: 0 4px;
  transition: all 0.2s;
  z-index: 10;
}

@media (max-width: 860px) {
  .fp-swap {
    position: absolute;
    right: 12px;
    top: 54px; /* Positioned between From and To field on mobile */
    margin: 0;
  }
}
@media (max-width: 580px) {
  .fp-swap {
    top: 66px; /* Slightly adjusted for mobile stack */
  }
}
.fp-swap:hover { background: #111; color: #fff; border-color: #111; transform: rotate(180deg); }

/* Search button — compact */
.fp-search-btn {
  flex-shrink: 0;
  background: #0D1DAD;
  border: none;
  border-radius: 100px;
  color: #fff;
  font-family: 'Satoshi', sans-serif;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  padding: 0 32px;
  margin: 8px 8px 8px 8px;
  height: 60px;
  min-width: 0;
  transition: all 0.2s;
  align-self: center;
}
.fp-search-btn:hover { background: #0a15a0; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(13,29,173,0.3); }
.fp-search-btn--busy { opacity: 0.75; cursor: wait; }
.fp-search-inner { display: flex; align-items: center; justify-content: center; gap: 6px; white-space: nowrap; }
.fp-spin { width: 13px; height: 13px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* ── Dropdowns — attached to parent field ──────────────────────────── */
.fp-drop {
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

/* Location dropdown */
.fp-drop--loc {
  width: max(280px, 100%);
  min-width: 280px;
  max-width: 360px;
}

.fp-drop-search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
  border-bottom: 1px solid #f0f0ea;
  background: #fafaf8;
  color: #aaa;
}

.fp-drop-input {
  flex: 1;
  border: none;
  background: transparent;
  font-family: 'Satoshi', sans-serif;
  font-size: 13px;
  font-weight: 400;
  color: #111;
  outline: none;
  min-width: 0;
}
.fp-drop-input::placeholder { color: #ccc; }

.fp-drop-clear {
  background: none;
  border: none;
  color: #bbb;
  cursor: pointer;
  padding: 2px;
  display: flex;
  align-items: center;
  transition: color 0.15s;
}
.fp-drop-clear:hover { color: #111; }

.fp-drop-section { padding: 14px; }
.fp-drop-sec-label { font-size: 14px; font-weight: 600; letter-spacing: 0.14em; color: #bbb; display: block; margin-bottom: 10px; }

.fp-drop-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.fp-pop-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  background: #f8f8f5;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: background 0.12s;
  text-align: left;
}
.fp-pop-item:hover { background: #edf5f1; }

.fp-pop-icon {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: #fff;
  border: 1px solid #e8e8e0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #888;
  flex-shrink: 0;
}

.fp-pop-name { font-size: 14px; font-weight: 600; color: #111; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fp-pop-code { font-size: 12px; font-weight: 600; color: #999; background: #f0f0ea; padding: 2px 6px; border-radius: 4px; }

.fp-drop-results { padding: 8px; }
.fp-loc-result {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-family: 'Satoshi', sans-serif;
  transition: background 0.12s;
  color: #555;
  text-align: left;
}
.fp-loc-result:hover { background: #f5f5f0; }
.fp-loc-city { font-size: 14px; font-weight: 500; color: #111; flex: 1; text-align: left; }
.fp-loc-code { font-size: 12px; font-weight: 700; color: #0D1DAD; background: #edf5f1; padding: 3px 7px; border-radius: 5px; }
.fp-drop-empty { padding: 16px; text-align: center; font-size: 12px; color: #bbb; }

/* Calendar dropdown */
.fp-drop--cal {
  width: 300px;
  padding: 16px;
}

.fp-cal-nav-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.fp-cal-title { font-size: 13px; font-weight: 600; color: #111; }

.fp-cal-arrow {
  width: 30px; height: 30px;
  border-radius: 8px;
  border: 1px solid #e8e8e0;
  background: #fff;
  color: #555;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.14s;
}
.fp-cal-arrow:hover { background: #111; color: #fff; border-color: #111; }

.fp-cal-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.fp-cal-dow { font-size: 12px; font-weight: 600; letter-spacing: 0.06em; color: #bbb; text-align: center; padding: 4px 0 8px; }

.fp-cal-cell {
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  border-radius: 7px;
  cursor: pointer;
  transition: all 0.1s;
}
.fp-cal-cell:not(.fp-cal-cell--blank):not(.fp-cal-cell--past):hover { background: #edf5f1; color: #0D1DAD; }
.fp-cal-cell--blank { pointer-events: none; }
.fp-cal-cell--past { color: #ddd; cursor: not-allowed; }
.fp-cal-cell--today { font-weight: 700; color: #0D1DAD; }
.fp-cal-cell--sel { background: #0D1DAD !important; color: #fff !important; font-weight: 700; }

/* Pax dropdown */
.fp-drop--pax {
  width: 320px;
  right: 0;
  left: auto;
  padding: 24px;
}

.fp-pax-rows { display: flex; flex-direction: column; gap: 20px; }
.fp-pax-item { display: flex; align-items: center; justify-content: space-between; }
.fp-pax-divider { height: 1.5px; background: #f4f4f0; margin: 24px 0; }
.fp-pax-class-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.fp-class-chip {
  padding: 10px;
  border-radius: 10px;
  border: 1.5px solid #e8e8e0;
  background: #f8f8f5;
  font-family: 'Satoshi', sans-serif;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #888;
  cursor: pointer;
  transition: all 0.15s;
}
.fp-class-chip:hover { border-color: #ccc; color: #555; background: #fff; }
.fp-class-chip--on { background: #fff; border-color: #0D1DAD; color: #0D1DAD; shadow: 0 4px 12px rgba(50, 180, 4, 0.1); }

.fp-pax-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.fp-pax-info { display: flex; flex-direction: column; gap: 2px; }
.fp-pax-type { font-size: 14px; font-weight: 600; color: #111; }
.fp-pax-sub { font-size: 13px; color: #aaa; }

.fp-pax-ctrl { display: flex; align-items: center; gap: 12px; }

.fp-pax-btn {
  width: 30px; height: 30px;
  border-radius: 50%;
  border: 1.5px solid #e0e0d8;
  background: #fff;
  color: #555;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.14s;
}
.fp-pax-btn:hover:not(:disabled) { border-color: #111; color: #111; }
.fp-pax-btn:disabled { opacity: 0.3; cursor: not-allowed; }

.fp-pax-num { font-size: 16px; font-weight: 700; color: #111; min-width: 20px; text-align: center; }

.fp-pax-done {
  width: 100%;
  margin-top: 28px;
  padding: 14px;
  background: #0D1DAD;
  border: none;
  border-radius: 12px;
  font-family: 'Satoshi', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #fff;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 12px rgba(13, 29, 173, 0.2);
}
.fp-pax-done:hover { background: #002a66; transform: translateY(-1px); box-shadow: 0 6px 16px rgba(13, 29, 173, 0.3); }

/* ── Main content ──────────────────────────────────────────────────── */
.fp-main { padding-top: 44px; padding-bottom: 72px; }

/* Purpose strip */
.fp-purpose {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 16px;
  background: #f5fbf7;
  border: 1px solid #cce8d8;
  border-radius: 10px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.fp-purpose-pip { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.pip--biz { background: #111; }
.pip--lei { background: #0D1DAD; }
.fp-purpose-copy { font-size: 12px; color: #555; flex: 1; }
.fp-purpose-copy strong { color: #111; }
.fp-purpose-cta { font-size: 12px; font-weight: 600; color: #0D1DAD; text-decoration: none; white-space: nowrap; }

/* Fare cards */
.fp-fares {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 14px;
  margin-bottom: 28px;
}

.fp-fare {
  background: #fff;
  border: 1.5px solid #eaeae3;
  border-radius: 16px;
  padding: 22px 24px;
  cursor: pointer;
  transition: all 0.18s;
}
.fp-fare:hover { border-color: #0D1DAD; }
.fp-fare--on { border-color: #0D1DAD; background: #f5fbf7; }

.fp-fare-tag {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.1em;
  padding: 4px 10px;
  border-radius: 6px;
  display: inline-block;
  margin-bottom: 10px;
}
.fp-fare-tag--cheapest { background: #e8f5ef; color: #0D1DAD; }
.fp-fare-tag--fastest { background: #fef3e8; color: #c06010; }
.fp-fare-tag--recommended { background: #eef0ff; color: #4050c0; }

.fp-fare-price {
  font-size: 24px;
  font-weight: 700;
  color: #111;
  letter-spacing: -0.03em;
  margin-bottom: 3px;
}
.fp-fare-label { font-size: 11px; color: #aaa; }

/* Matrix */
.fp-matrix { background: #fff; border: 1px solid #eaeae3; border-radius: 16px; overflow: hidden; margin-bottom: 32px; }
.fp-matrix-hd { display: flex; align-items: center; justify-content: space-between; padding: 16px 22px; border-bottom: 1px solid #f0f0ea; }
.fp-sec-label { font-size: 14px; font-weight: 700; letter-spacing: 0.1em; color: #111; }
.fp-sec-hint { font-size: 11px; color: #000; font-weight: 600; }
.fp-matrix-scroll { overflow-x: auto; }
.fp-mtable { width: 100%; border-collapse: collapse; }
.fp-mth { padding: 14px 16px; background: #fafaf8; text-align: center; border-bottom: 1px solid #f0f0ea; }
.fp-mth--first { min-width: 90px; text-align: left; }
.fp-al-box { width: 28px; height: 28px; border-radius: 7px; background: #fff; border: 1px solid #eaeae3; display: flex; align-items: center; justify-content: center; margin: 0 auto 3px; overflow: hidden; }
.fp-al-img { width: 20px; height: 20px; object-fit: contain; }
.fp-al-abbr { font-size: 12px; font-weight: 700; color: #000; }
.fp-al-nm { display: block; font-size: 12px; color: #000; font-weight: 700; max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fp-mstop { padding: 14px 18px; font-size: 11px; color: #000; border-bottom: 1px solid #f8f8f5; font-weight: 700; }
.fp-mcell { padding: 14px 18px; text-align: center; border-bottom: 1px solid #f8f8f5; cursor: pointer; transition: background 0.12s; }
.fp-mcell:hover { background: #f0f7f3; }
.fp-mprice { font-size: 12px; font-weight: 700; color: #000; }
.fp-mdash { font-size: 13px; color: #000; font-weight: 700; }

/* Body grid */
.fp-body { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 32px; align-items: start; }

/* Sidebar */
.fp-sidebar { position: sticky; top: 20px; }
.fp-sbar {
  background: #fff;
  border: 1px solid #eaeae3;
  border-radius: 16px;
  padding: 22px;
  max-height: calc(100vh - 100px);
  overflow-y: auto;
}

.fp-sbar-hd {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: #111;
  padding-bottom: 14px;
  border-bottom: 1px solid #f0f0ea;
  margin-bottom: 18px;
}
.fp-reset { margin-left: auto; font-size: 13px; font-weight: 600; color: #888; background: none; border: none; cursor: pointer; transition: color 0.15s; }
.fp-reset:hover { color: #0D1DAD; }

.fp-sb-block { margin-bottom: 24px; }
.fp-sb-label { font-size: 15px; font-weight: 700; color: #111; display: block; margin-bottom: 12px; }
.fp-sb-label strong { color: #111; font-size: 13px; }

.fp-chips { display: flex; flex-direction: column; gap: 5px; }
.fp-chip {
  padding: 8px 12px;
  background: #fafaf7;
  border: 1.5px solid transparent;
  border-radius: 8px;
  font-family: 'Satoshi', sans-serif;
  font-size: 12px;
  font-weight: 500;
  color: #555;
  cursor: pointer;
  text-align: left;
  transition: all 0.14s;
}
.fp-chip:hover { border-color: #cce8d8; color: #0D1DAD; }
.fp-chip--on { background: #edf5f1; border-color: #0D1DAD; color: #0D1DAD; font-weight: 600; }

.fp-chk-row { display: flex; align-items: center; gap: 9px; padding: 6px 0; cursor: pointer; }
.fp-chk { width: 15px; height: 15px; border-radius: 4px; border: 1.5px solid #d8d8d0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: #fff; transition: all 0.14s; cursor: pointer; }
.fp-chk--on { background: #0D1DAD; border-color: #0D1DAD; }
.fp-chk-label { font-size: 14px; font-weight: 600; color: #222; }

.fp-range-wrap { display: flex; flex-direction: column; gap: 7px; }
.fp-range { width: 100%; -webkit-appearance: none; height: 3px; background: #e8e8e0; border-radius: 2px; outline: none; cursor: pointer; accent-color: #0D1DAD; }
.fp-range::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; background: #fff; border: 2px solid #0D1DAD; border-radius: 50%; cursor: pointer; box-shadow: 0 1px 6px rgba(29,122,79,0.2); }
.fp-range-ends { display: flex; justify-content: space-between; font-size: 10px; color: #bbb; }

/* Toolbar */
.fp-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
.fp-rcount { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 700; color: #222; }
.fp-toolbar-r { display: flex; align-items: center; gap: 8px; }

.fp-sort-wrap { position: relative; }
.fp-sort-btn { display: flex; align-items: center; gap: 6px; padding: 7px 12px; background: #fff; border: 1px solid #e0e0d8; border-radius: 9px; font-family: 'Satoshi', sans-serif; font-size: 14px; font-weight: 500; color: #333; cursor: pointer; white-space: nowrap; transition: border-color 0.14s; }
.fp-sort-btn:hover { border-color: #aaa; }
.fp-chev { transition: transform 0.18s; color: #aaa; }
.fp-chev--up { transform: rotate(180deg); }

.fp-sort-panel { position: absolute; right: 0; top: calc(100% + 5px); background: #fff; border: 1px solid #e0e0d8; border-radius: 12px; padding: 5px; min-width: 210px; z-index: 100; box-shadow: 0 8px 28px rgba(0,0,0,0.08); }
.fp-sort-opt { display: flex; align-items: center; gap: 9px; width: 100%; padding: 9px 11px; border: none; border-radius: 7px; background: none; font-family: 'Satoshi', sans-serif; font-size: 14px; color: #333; cursor: pointer; text-align: left; transition: background 0.12s; }
.fp-sort-opt:hover { background: #f5f5f0; }
.fp-sort-opt--on { font-weight: 600; color: #0D1DAD; }
.fp-sort-dot { width: 5px; height: 5px; border-radius: 50%; background: #d8d8d0; flex-shrink: 0; }
.fp-sort-dot--on { background: #0D1DAD; }

.fp-filter-mob { display: none; align-items: center; gap: 6px; padding: 7px 12px; background: #0D1DAD; border: none; border-radius: 9px; font-family: 'Satoshi', sans-serif; font-size: 11px; font-weight: 600; color: #fff; cursor: pointer; position: relative; transition: background 0.15s; }
.fp-filter-mob:hover { background: #002a66; }
.fp-badge { position: absolute; top: -5px; right: -5px; width: 16px; height: 16px; background: #0D1DAD; border-radius: 50%; font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

/* Loading */
.fp-loading { display: flex; flex-direction: column; gap: 10px; }
.fp-skel-card { background: #fff; border: 1px solid #eaeae3; border-radius: 12px; padding: 18px; display: flex; align-items: center; gap: 14px; animation: pulse 1.5s ease-in-out infinite; }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.45; } }
.fp-sk { background: #f0f0ea; border-radius: 5px; }
.fp-sk--logo { width: 40px; height: 40px; border-radius: 9px; flex-shrink: 0; }
.fp-sk-grp { flex: 1; display: flex; flex-direction: column; gap: 7px; }
.fp-sk--lg { height: 13px; width: 65%; }
.fp-sk--sm { height: 11px; width: 38%; }
.fp-sk--price { width: 65px; height: 20px; }

/* Empty */
.fp-empty { display: flex; flex-direction: column; align-items: center; padding: 80px 32px; gap: 12px; text-align: center; background: #fff; border: 1px solid #eaeae3; border-radius: 16px; }
.fp-empty-ico { width: 56px; height: 56px; border-radius: 14px; background: #f5fbf7; display: flex; align-items: center; justify-content: center; color: #0D1DAD; margin-bottom: 4px; }
.fp-empty-h { font-size: 20px; font-weight: 700; color: #111; }
.fp-empty-p { font-size: 13px; color: #aaa; max-width: 300px; line-height: 1.6; }
.fp-empty-btn { margin-top: 6px; padding: 10px 22px; background: #0D1DAD; border: none; border-radius: 9px; font-family: 'Satoshi', sans-serif; font-size: 12px; font-weight: 600; color: #fff; cursor: pointer; transition: background 0.18s; }
.fp-empty-btn:hover { background: #002a66; }

.fp-groups { display: flex; flex-direction: column; gap: 16px; }

/* Overlay */
.fp-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.38); z-index: 150; backdrop-filter: blur(2px); }

/* ── Transitions ───────────────────────────────────────────────────── */
.fd-enter-active, .fd-leave-active { transition: opacity 0.16s ease, transform 0.16s ease; }
.fd-enter-from { opacity: 0; transform: translateY(-6px) scale(0.98); }
.fd-leave-to { opacity: 0; transform: translateY(-3px) scale(0.99); }

.fp-fade-enter-active, .fp-fade-leave-active { transition: opacity 0.28s ease; }
.fp-fade-enter-from, .fp-fade-leave-to { opacity: 0; }

.fp-ov-enter-active, .fp-ov-leave-active { transition: opacity 0.22s ease; }
.fp-ov-enter-from, .fp-ov-leave-to { opacity: 0; }

/* ── Responsive ────────────────────────────────────────────────────── */
@media (max-width: 1024px) {
  .fp-body { grid-template-columns: minmax(0, 1fr); }
  .fp-sidebar { position: static; }
  .fp-sbar { display: none; }
  .fp-sidebar--open .fp-sbar {
    display: block;
    position: fixed;
    bottom: 0; left: 0; right: 0;
    border-radius: 18px 18px 0 0;
    z-index: 200;
    max-height: 85vh;
    overflow-y: auto;
  }
  .fp-filter-mob { display: flex; }
}

@media (max-width: 860px) {
  /* Compact bar on tablet — wrap fields into 2 rows */
  .fp-bar {
    flex-wrap: wrap;
    border-radius: 14px;
    padding: 6px;
    gap: 0;
  }
  .fp-fld--from, .fp-fld--to {
    flex: 1 0 calc(50% - 20px);
    min-width: 0;
  }
  .fp-bar { position: relative; }
  .fp-bar-sep:first-of-type { display: none; }
  .fp-bar-sep { height: 1px; width: 100%; margin: 0; background: #D1D5DB; }
  .fp-fld--date { flex: 1 0 50%; }
  .fp-fld--pax { flex: 1 0 40%; }
  .fp-search-btn { flex: 1 0 100%; margin: 4px 0 0; border-radius: 100px; height: 42px; }
  .fp-fares { grid-template-columns: 1fr 1fr; }
  .fp-fares > :last-child { grid-column: 1 / -1; }
}

@media (max-width: 580px) {
  .fp-wrap { padding: 0 14px; }
  .fp-hero { padding: 28px 0 44px; }
  .fp-fld--from, .fp-fld--to, .fp-fld--date { flex: 1 0 100%; border-bottom: 1px solid #D1D5DB; }
  .fp-fld--pax { flex: 1 0 100%; border-bottom: none; }
  /* Removed order based swap positioning */
  .fp-bar-sep { display: none; }
  /* Keep dropdowns inside viewport on mobile */
  .fp-drop--loc { max-width: calc(100vw - 28px); left: 0; }
  .fp-drop--cal { width: calc(100vw - 28px); left: 0; }
  .fp-drop--pax { left: 0; right: auto; width: calc(100vw - 28px); }
  .fp-fares { grid-template-columns: 1fr; }
  .fp-df-paylater {
    flex-direction: column;
    padding: 24px;
    gap: 20px;
    text-align: center;
  }
  .fp-df-pl-badges {
    justify-content: center;
  }
}

/* --- Premium Flight Variant Side Drawer Custom Styles --- */
.fd-drawer-content {
  padding: 16px 20px 24px 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.fd-flight-summary-card {
  background: #f9fafb;
  border: 1px solid #f3f4f6;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.fd-variant-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-bottom: 24px;
}
</style>