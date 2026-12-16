<template>
  <div class="min-h-screen bg-[#F4F7FB] py-8">
    <div class="mx-auto max-w-6xl px-4">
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

        <div v-else class="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <!-- ══ Main column ══ -->
          <div class="min-w-0 space-y-4">
            <div class="rounded-2xl border border-[#DBE2EA] bg-white p-5 sm:p-6">
              <p v-if="stepError" class="mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{{ stepError }}</p>

              <!-- ── Step: Review ─────────────────────────────────── -->
              <div v-if="step === 'Review'" class="space-y-6">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Review your trip</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">Check the deal, choose your price option and add who is travelling.</p>
                </div>

                <!-- Trip & price option -->
                <div class="rounded-xl border border-[#E4E9F1] p-3.5">
                  <div class="flex items-start gap-3">
                    <img v-if="deal.images?.[0]" :src="deal.images[0]" :alt="deal.name" class="h-20 w-28 shrink-0 rounded-lg object-cover" />
                    <div class="min-w-0 flex-1">
                      <p class="text-[10px] font-bold uppercase tracking-wider text-[#0450A0]">{{ typeLabel }}</p>
                      <p class="text-sm font-bold text-[#0B1B33]">{{ deal.name }}</p>
                      <p class="text-xs text-[#5F7185]">{{ deal.destination }}<span v-if="deal.duration"> · {{ deal.duration }} nights</span></p>
                      <div class="mt-2 grid grid-cols-2 gap-2">
                        <div>
                          <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Price option</label>
                          <select v-model="form.tier" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2 text-xs">
                            <option v-for="t in tiers" :key="t.key" :value="t.key">{{ t.label }} — {{ money(t.price) }}</option>
                          </select>
                        </div>
                        <div>
                          <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Travel date</label>
                          <input v-model="form.travelDate" type="date" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2 text-xs" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Who's travelling -->
                <div>
                  <div class="mb-2 flex items-center justify-between">
                    <h3 class="text-sm font-black text-[#0B1B33]">Who's travelling?</h3>
                    <div class="flex items-center gap-2">
                      <label class="text-[11px] font-semibold text-gray-500">Adults</label>
                      <input v-model.number="form.adults" type="number" min="1" max="20" class="w-16 rounded-lg border border-gray-200 bg-gray-50/50 p-1.5 text-xs" />
                      <button v-if="!isFamilyTier" type="button" class="rounded-lg bg-[#0450A0]/10 px-2.5 py-1.5 text-[11px] font-bold text-[#0450A0]" @click="addChild">+ Child</button>
                    </div>
                  </div>

                  <div class="space-y-3">
                    <div v-for="(person, idx) in form.travellers" :key="`tv-${idx}`" class="rounded-xl border border-[#E4E9F1] p-3.5">
                      <p class="mb-2 text-[11px] font-bold text-[#0450A0]">Traveller {{ idx + 1 }} · Adult</p>
                      <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                        <input v-model="person.firstName" placeholder="First name *" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        <input v-model="person.middleName" placeholder="Middle name" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        <input v-model="person.lastName" placeholder="Last name *" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        <div v-if="reqDob">
                          <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Date of birth *</label>
                          <input v-model="person.dob" type="date" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        </div>
                        <div v-if="reqGender">
                          <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Gender *</label>
                          <select v-model="person.gender" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm">
                            <option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div v-for="(child, idx) in form.children" :key="`ch-${idx}`" class="rounded-xl border border-[#E4E9F1] p-3.5">
                      <div class="mb-2 flex items-center justify-between">
                        <p class="text-[11px] font-bold text-[#0450A0]">Traveller {{ form.travellers.length + idx + 1 }} · Child</p>
                        <button type="button" class="text-xs text-gray-400 hover:text-red-600" @click="form.children.splice(idx, 1)">Remove</button>
                      </div>
                      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <input v-model="child.firstName" placeholder="First name *" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        <input v-model="child.lastName" placeholder="Last name" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        <input v-model.number="child.age" type="number" min="0" max="17" placeholder="Age" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                        <p class="flex items-center text-[11px] font-semibold text-[#0F7B52]">{{ childHint(child.age) }}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Baggage -->
                <div v-if="baggage.checked || baggage.cabin">
                  <h3 class="mb-2 text-sm font-black text-[#0B1B33]">Baggage</h3>
                  <div class="rounded-xl border border-[#E4E9F1] p-3.5">
                    <div class="grid gap-2 text-[12px] text-[#5F7185] sm:grid-cols-2">
                      <p>✓ {{ baggage.cabin || 'Cabin baggage included' }}</p>
                      <p>✓ {{ baggage.checked || 'Checked baggage included' }}</p>
                    </div>
                    <div v-if="Number(baggage.extraBagPrice) > 0 && Number(baggage.maxExtraBags) > 0" class="mt-3 flex items-center justify-between gap-3 border-t border-[#EEF0F4] pt-3">
                      <div>
                        <p class="text-sm font-bold text-[#0B1B33]">Add extra checked bag</p>
                        <p class="text-[11px] text-[#5F7185]">{{ money(baggage.extraBagPrice) }} per bag, per traveller</p>
                      </div>
                      <select v-model.number="form.extraBags" class="rounded-lg border border-gray-200 bg-gray-50/50 p-2 text-sm">
                        <option v-for="n in maxExtraBags + 1" :key="n" :value="n - 1">{{ n - 1 }} bag{{ n - 1 === 1 ? '' : 's' }}</option>
                      </select>
                    </div>
                  </div>
                </div>

                <!-- Travel protection -->
                <div v-if="protectOptions.length">
                  <div class="mb-2 flex items-center justify-between">
                    <h3 class="text-sm font-black text-[#0B1B33]">Travel protection</h3>
                    <span class="text-[11px] font-bold text-[#5F7185]">per person</span>
                  </div>
                  <div class="rounded-xl border border-[#E4E9F1] p-3.5">
                    <label class="flex cursor-pointer items-start gap-2.5">
                      <input type="checkbox" class="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#0450A0]" :checked="!!protectChoice" @change="toggleProtection" />
                      <span class="text-sm font-bold text-[#0B1B33]">Yes, I want travel protection for my trip</span>
                    </label>
                    <div v-if="protectChoice" class="mt-3 space-y-2">
                      <label v-for="option in protectOptions" :key="option._id"
                        class="flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3"
                        :class="protectChoice === option._id ? 'border-[#0450A0] bg-[#0450A0]/5' : 'border-gray-200'">
                        <div class="flex items-start gap-2.5">
                          <input type="radio" name="protect-option" class="mt-1" :checked="protectChoice === option._id" @change="setProtect(option._id)" />
                          <div>
                            <p class="text-xs font-bold text-[#0B1B33]">{{ option.label }}</p>
                            <p class="text-[11px] text-[#5F7185]">{{ option.description }}</p>
                          </div>
                        </div>
                        <span class="shrink-0 text-xs font-black text-[#0B1B33]">{{ money(optionAmount(option)) }}</span>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- Optional add-ons -->
                <div v-if="customiseOptions.length">
                  <h3 class="mb-2 text-sm font-black text-[#0B1B33]">Optional flight add-ons</h3>
                  <div class="space-y-2">
                    <label v-for="option in customiseOptions" :key="option._id"
                      class="flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition"
                      :class="selectedOptionIds.includes(option._id) ? 'border-[#0450A0] bg-[#0450A0]/5' : 'border-[#E4E9F1] hover:border-[#0450A0]/40'">
                      <div class="flex items-start gap-3">
                        <input type="checkbox" class="mt-1 h-4 w-4 rounded border-gray-300 text-[#0450A0]" :checked="selectedOptionIds.includes(option._id)" @change="toggleOption(option._id)" />
                        <div>
                          <p class="text-sm font-bold text-[#0B1B33]">{{ option.label }}</p>
                          <p class="text-[11px] text-[#5F7185]">{{ option.description }} · {{ option.per === 'person' ? 'per traveller' : 'per booking' }}</p>
                        </div>
                      </div>
                      <span class="shrink-0 text-sm font-black text-[#0B1B33]">{{ money(optionAmount(option)) }}</span>
                    </label>
                  </div>
                </div>
              </div>

              <!-- ── Step: Seats ──────────────────────────────────── -->
              <div v-else-if="step === 'Seats'" class="space-y-5">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Select seats</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">
                    Choose a seat for up to {{ peopleCount }} traveller{{ peopleCount > 1 ? 's' : '' }} — {{ money(seatPrice) }} per seat.
                    <span v-if="form.seats.length"> Selected: {{ form.seats.join(', ') }}.</span>
                  </p>
                </div>

                <div class="overflow-x-auto rounded-xl border border-[#E4E9F1] p-4">
                  <div class="mx-auto w-fit space-y-2">
                    <div class="mb-2 grid grid-cols-[28px_repeat(6,36px)] items-center gap-1.5 text-center text-[10px] font-bold text-[#8A97A8]">
                      <span></span>
                      <span v-for="letter in ['A','B','C','D','E','F']" :key="letter">{{ letter }}</span>
                    </div>
                    <div v-for="row in seatRows" :key="row" class="grid grid-cols-[28px_repeat(6,36px)] items-center gap-1.5">
                      <span class="text-[10px] font-bold text-[#8A97A8]">{{ row }}</span>
                      <button
                        v-for="seat in seatsForRow(row)"
                        :key="seat"
                        type="button"
                        class="h-8 w-9 rounded-md text-[10px] font-bold transition"
                        :class="form.seats.includes(seat)
                          ? 'bg-[#0F7B52] text-white'
                          : 'bg-[#EEF4FF] text-[#0450A0] hover:bg-[#DCE8FF]'"
                        @click="toggleSeat(seat)"
                      >{{ seat }}</button>
                    </div>
                    <p class="mt-3 flex flex-wrap gap-3 text-[10px] text-[#5F7185]">
                      <span><span class="mr-1 inline-block h-3 w-3 rounded bg-[#EEF4FF] align-middle"></span>Available</span>
                      <span><span class="mr-1 inline-block h-3 w-3 rounded bg-[#0F7B52] align-middle"></span>Selected</span>
                    </p>
                  </div>
                </div>

                <button type="button" class="text-xs font-bold text-[#0450A0]" @click="form.seats = []; currentStep = Math.min(lastStep, currentStep + 1)">Skip seat selection</button>
              </div>

              <!-- ── Step: Payment ────────────────────────────────── -->
              <div v-else class="space-y-5">
                <div>
                  <h2 class="text-lg font-black text-[#0B1B33]">Payment options</h2>
                  <p class="mt-0.5 text-xs text-[#5F7185]">Choose how you would like to pay. Your information is encrypted and secure.</p>
                </div>

                <div class="overflow-hidden rounded-xl border border-[#E4E9F1]">
                  <p class="border-b border-[#EEF0F4] px-3.5 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-500">Payment options</p>
                  <div class="divide-y divide-[#EEF0F4]">
                    <!-- Card -->
                    <div>
                      <label class="flex cursor-pointer items-center justify-between gap-3 p-3.5">
                        <span class="flex items-center gap-3">
                          <input v-model="paymentMethod" type="radio" name="paymentMethod" value="card" class="h-4 w-4" />
                          <span class="text-sm font-bold text-[#0B1B33]">Credit / Debit Card</span>
                        </span>
                        <span class="flex items-center gap-1.5 text-[9px] font-bold text-gray-400">
                          <span class="rounded border border-gray-200 px-1.5 py-0.5">VISA</span>
                          <span class="rounded border border-gray-200 px-1.5 py-0.5">Mastercard</span>
                          <span class="rounded border border-gray-200 px-1.5 py-0.5">Verve</span>
                        </span>
                      </label>
                      <div v-show="paymentMethod === 'card'" class="border-t border-[#EEF0F4] bg-gray-50/50 p-3.5">
                        <p v-if="isNgn" class="text-xs text-[#5F7185]">You'll complete payment securely on Paystack — card, bank transfer or USSD.</p>
                        <template v-else>
                          <div id="deal-card-element" class="rounded-lg border border-gray-200 bg-white p-3"></div>
                          <p v-if="cardError" class="mt-1.5 text-[11px] font-semibold text-red-600">{{ cardError }}</p>
                          <p v-else class="mt-1.5 text-[10px] text-gray-400">Secured by Stripe — 3D Secure handled automatically.</p>
                        </template>
                      </div>
                    </div>

                    <!-- Google Pay -->
                    <div v-if="!isNgn">
                      <label class="flex cursor-pointer items-center justify-between gap-3 p-3.5">
                        <span class="flex items-center gap-3">
                          <input v-model="paymentMethod" type="radio" name="paymentMethod" value="googlepay" class="h-4 w-4" />
                          <span class="text-sm font-bold text-[#0B1B33]">Google Pay</span>
                        </span>
                        <span class="rounded border border-gray-200 px-1.5 py-0.5 text-[9px] font-bold text-gray-500">G Pay</span>
                      </label>
                      <div v-show="paymentMethod === 'googlepay'" class="border-t border-[#EEF0F4] bg-gray-50/50 p-3.5">
                        <div id="deal-googlepay-button" class="min-h-[44px] max-w-xs"></div>
                        <p v-if="!googlePayAvailable" class="text-[11px] text-[#5F7185]">Google Pay isn't available in this browser — use the card form instead.</p>
                      </div>
                    </div>

                    <!-- PayPal -->
                    <div v-if="!isNgn && paypalAvailable">
                      <label class="flex cursor-pointer items-center justify-between gap-3 p-3.5">
                        <span class="flex items-center gap-3">
                          <input v-model="paymentMethod" type="radio" name="paymentMethod" value="paypal" class="h-4 w-4" />
                          <span class="text-sm font-bold text-[#0B1B33]">PayPal</span>
                        </span>
                        <span class="text-[11px] font-black italic tracking-tight text-[#003087]">Pay<span class="text-[#009cde]">Pal</span></span>
                      </label>
                      <div v-show="paymentMethod === 'paypal'" class="border-t border-[#EEF0F4] bg-gray-50/50 p-3.5">
                        <p class="text-xs text-[#5F7185]">You'll be redirected to PayPal to approve the payment, then returned to confirm your booking.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="rounded-xl border border-[#E4E9F1] p-3.5">
                  <p class="mb-3 text-[11px] font-bold uppercase tracking-wider text-gray-500">Billing &amp; contact information</p>
                  <div class="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Country *</label>
                      <select v-model="billing.country" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm">
                        <option v-for="c in countryList" :key="c" :value="c">{{ c }}</option>
                      </select>
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Address *</label>
                      <input v-model="billing.address" placeholder="Street address" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">City *</label>
                      <input v-model="billing.city" placeholder="City" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">State / Region</label>
                      <input v-model="billing.state" placeholder="State" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">ZIP / Postal code</label>
                      <input v-model="billing.zip" placeholder="Postal code" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Phone</label>
                      <input v-model="form.phone" placeholder="+234…" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Email address *</label>
                      <input v-model="form.email" type="email" placeholder="you@example.com" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                    <div>
                      <label class="mb-1 block text-[10px] font-bold uppercase tracking-wider text-gray-500">Confirm email address *</label>
                      <input v-model="billing.confirmEmail" type="email" placeholder="Repeat your email" class="w-full rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm" />
                    </div>
                  </div>
                </div>

                <div v-if="upsellOptions.length">
                  <h3 class="mb-1 text-sm font-black text-[#0B1B33]">Extras for your trip</h3>
                  <p class="mb-2 text-[11px] text-[#5F7185]">Bundle a great rate with your booking.</p>
                  <div class="grid gap-3 sm:grid-cols-2">
                    <div v-for="u in upsellOptions" :key="u._id" class="overflow-hidden rounded-xl border" :class="selectedUpsellIds.includes(String(u._id)) ? 'border-[#0450A0]' : 'border-[#E4E9F1]'">
                      <img v-if="u.images?.[0]" :src="u.images[0]" :alt="u.name" class="h-28 w-full object-cover" />
                      <div class="p-3">
                        <p class="text-[10px] font-bold uppercase tracking-wider text-[#0450A0]">{{ u.dealType === 'hotel' ? 'Hotel' : 'Car rental' }}</p>
                        <p class="truncate text-xs font-bold text-[#0B1B33]">{{ u.name }}</p>
                        <p class="text-[11px] text-[#5F7185]">{{ u.destination }}</p>
                        <div class="mt-2 flex items-center justify-between">
                          <span class="text-sm font-black text-[#0B1B33]">{{ money(upsellAmountInDeal(u)) }}</span>
                          <button type="button" class="rounded-lg px-3 py-1.5 text-[11px] font-bold" :class="selectedUpsellIds.includes(String(u._id)) ? 'bg-[#0F7B52] text-white' : 'bg-[#0450A0] text-white'" @click="toggleUpsell(String(u._id))">
                            {{ selectedUpsellIds.includes(String(u._id)) ? 'Added ✓' : 'Add to trip' }}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="rounded-xl border border-[#E4E9F1] p-3.5">
                  <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">Promo code</p>
                  <div class="flex gap-2">
                    <input v-model="promoInput" placeholder="Enter promo code" class="min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50/50 p-2.5 text-sm uppercase" @keyup.enter="applyPromo" />
                    <button type="button" :disabled="promoLoading" class="rounded-lg bg-[#0450A0] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60" @click="applyPromo">
                      {{ promoLoading ? 'Checking…' : 'Apply' }}
                    </button>
                  </div>
                  <p v-if="promoError" class="mt-2 text-[11px] font-semibold text-red-600">{{ promoError }}</p>
                  <p v-if="promo" class="mt-2 text-[11px] font-semibold text-emerald-700">Code {{ promo.code }} applied — saving {{ money(promoDiscountInDeal) }}</p>
                </div>

                <div class="rounded-xl border border-[#E4E9F1] p-3.5">
                  <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-500">Policies</p>
                  <p class="text-[12px] leading-relaxed text-[#5F7185]">{{ deal.cancellationPolicy || 'Free cancellation up to 72 hours before travel' }}</p>
                  <label class="mt-3 flex cursor-pointer items-start gap-2.5">
                    <input v-model="form.policiesAccepted" type="checkbox" class="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#0450A0]" />
                    <span class="text-[12px] text-[#5F7185]">I have read and agree to the policies, terms and conditions and privacy policy.</span>
                  </label>
                </div>

                <button v-if="paymentMethod !== 'googlepay'" type="button" :disabled="submitting" class="w-full rounded-xl bg-[#0F7B52] px-4 py-3.5 text-sm font-bold text-white disabled:opacity-60" @click="submit">
                  {{ submitting ? 'Please wait…' : 'Confirm & Book' }}
                </button>
                <p v-else class="text-center text-[11px] text-[#5F7185]">Use the Google Pay button above to pay and confirm your booking.</p>
              </div>

              <!-- Navigation -->
              <div class="mt-5 flex items-center justify-between border-t border-[#EEF0F4] pt-4">
                <button v-if="currentStep > 0" type="button" class="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-600" @click="currentStep--">Back</button>
                <span v-else />
                <button v-if="step !== 'Payment'" type="button" class="rounded-xl bg-[#0450A0] px-6 py-2.5 text-sm font-bold text-white" @click="next">
                  {{ step === 'Review' && seatEnabled ? 'Continue to seats' : 'Continue to payment' }}
                </button>
              </div>
            </div>
          </div>

          <!-- ══ Price sidebar ══ -->
          <aside class="lg:sticky lg:top-24 lg:h-fit">
            <div class="rounded-2xl border border-[#DBE2EA] bg-white p-4">
              <h3 class="mb-3 text-sm font-black text-[#0B1B33]">Price details ({{ payCurrencyCode }})</h3>
              <div class="space-y-1.5">
                <div v-for="(line, idx) in breakdown" :key="idx" class="flex justify-between gap-2 text-[12px]">
                  <span class="min-w-0 text-[#5F7185]">{{ line.label }}</span>
                  <span class="shrink-0 font-semibold text-[#0B1B33]">{{ money(line.amount) }}</span>
                </div>
                <div class="flex justify-between gap-2 border-t border-[#EEF0F4] pt-2 text-sm">
                  <span class="font-bold text-[#0B1B33]">Total price</span>
                  <span class="font-black text-[#0B1B33]">{{ money(estimate) }}</span>
                </div>
              </div>
              <p class="mt-3 text-[11px] text-[#8A97A8]">Prices in {{ payCurrencyCode }}. Taxes and fees included where applicable.</p>
              <NuxtLink to="/help" class="mt-2 inline-block text-[11px] font-bold text-[#0450A0]">Need help? Contact support</NuxtLink>
            </div>
          </aside>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { packagesApi } from '@/api_factory/modules/packages';
import { dealBookingsApi } from '@/api_factory/modules/dealBookings';
import { dealOptionsApi } from '@/api_factory/modules/dealOptions';
import { paymentsApi } from '@/api_factory/modules/payments';
import CheckoutStepper from '~/components/checkout/CheckoutStepper.vue';

const route = useRoute();
const { currentCurrency } = useSettings();
const { convertBetween, formatFrom } = useCurrencyConvert();

const deal = ref<any>(null);
const loading = ref(true);
const error = ref('');
const submitting = ref(false);
const stepError = ref('');
const confirmation = ref<any>(null);

const TIER_LABELS: Record<string, string> = {
  single: 'Per person (single)', sharing: 'Per person sharing (double)',
  family3: 'Family of 3', family4: 'Family of 4', family5: 'Family of 5',
  family6: 'Family of 6', family8: 'Family of 8',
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

const payCurrencyCode = computed(() => String(currentCurrency.value.code || deal.value?.currency || 'USD').toUpperCase());
const money = (value: any) => formatFrom(value, deal.value?.currency || 'USD');

const formatDate = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const seatEnabled = computed(() => deal.value?.seatSelection?.enabled === true);
const seatPrice = computed(() => Number(deal.value?.seatSelection?.price) || 0);
const steps = computed<string[]>(() => (seatEnabled.value ? ['Review', 'Seats', 'Payment'] : ['Review', 'Payment']));
const lastStep = computed(() => steps.value.length - 1);
const currentStep = ref(0);
const step = computed(() => steps.value[currentStep.value] || 'Review');

const reqDob = computed(() => deal.value?.travellerRequirements?.dob !== false);
const reqGender = computed(() => deal.value?.travellerRequirements?.gender === true);
const baggage = computed(() => deal.value?.baggage || {});
const maxExtraBags = computed(() => Math.min(5, Math.max(0, Number(baggage.value.maxExtraBags) || 0)));

const form = reactive({
  tier: '', adults: 1, travelDate: '', email: '', phone: '', notes: '',
  children: [] as Array<{ age: number; firstName: string; lastName: string }>,
  travellers: [] as Array<{ firstName: string; middleName: string; lastName: string; dob: string; gender: string }>,
  extraBags: 0,
  seats: [] as string[],
  policiesAccepted: false,
});

const addChild = () => form.children.push({ age: 8, firstName: '', lastName: '' });

const bands = computed(() => (Array.isArray(deal.value?.childPricing) ? deal.value.childPricing : []));
const isFamilyTier = computed(() => form.tier.startsWith('family'));
const bandFor = (age: number) => bands.value.find((b: any) => age >= b.minAge && age <= b.maxAge);
const childHint = (age: number) => {
  const band = bandFor(Number(age));
  return band ? `${band.label}: ${band.percent}% of adult fare` : 'No age band: full adult fare';
};

const peopleCount = computed(() => (form.adults || 1) + form.children.length);

// keep traveller detail rows equal to adult count
watch(() => form.adults, (count) => {
  const n = Math.max(1, Math.min(20, Number(count) || 1));
  while (form.travellers.length < n) form.travellers.push({ firstName: '', middleName: '', lastName: '', dob: '', gender: '' });
  while (form.travellers.length > n) form.travellers.pop();
}, { immediate: true });

/* ── Options ── */
const options = ref<any[]>([]);
const selectedOptionIds = ref<string[]>([]);
const customiseOptions = computed(() => options.value.filter((o) => o.group === 'customise'));
const protectOptions = computed(() => options.value.filter((o) => o.group === 'protect'));

const optionAmount = (option: any) => Number(option.price || 0) * (option.per === 'person' ? peopleCount.value : 1);

const toggleOption = (id: string) => {
  const i = selectedOptionIds.value.indexOf(id);
  if (i >= 0) selectedOptionIds.value.splice(i, 1);
  else selectedOptionIds.value.push(id);
};

const protectChoice = computed(() =>
  selectedOptionIds.value.find((id) => protectOptions.value.some((o) => o._id === id)) || '');
const setProtect = (id: string) => {
  selectedOptionIds.value = selectedOptionIds.value.filter((x) => !protectOptions.value.some((o) => o._id === x));
  if (id) selectedOptionIds.value.push(id);
};
const toggleProtection = () => {
  if (protectChoice.value) {
    selectedOptionIds.value = selectedOptionIds.value.filter((x) => !protectOptions.value.some((o) => o._id === x));
  } else if (protectOptions.value[0]) {
    setProtect(protectOptions.value[0]._id);
  }
};

const selectedOptionsDetails = computed(() =>
  [...customiseOptions.value, ...protectOptions.value].filter((o) => selectedOptionIds.value.includes(o._id)));

/* ── Seat map ── */
/* ── Upsells (hotel / car) ── */
const upsellPool = ref<any[]>([]);
const selectedUpsellIds = ref<string[]>([]);

const upsellPrice = (u: any) => {
  const tiers = Object.values(u?.priceTiers || {}).map((v: any) => Number(v) || 0).filter((v) => v > 0);
  return Number(u?.fromPrice) || (tiers.length ? Math.min(...tiers) : 0) || Number(u?.totalPrice) || 0;
};
const upsellOptions = computed(() =>
  upsellPool.value.filter((u) => String(u._id) !== String(deal.value?._id) && u.dealType !== deal.value?.dealType));
const upsellAmountInDeal = (u: any) =>
  convertBetween(upsellPrice(u), u?.currency || 'USD', deal.value?.currency || 'USD');

/* ── Promo code ── */
const promoInput = ref('');
const promoLoading = ref(false);
const promoError = ref('');
const promo = ref<null | { code: string; discount: number; discountCurrency: string; baseAmount: number }>(null);

/* ── Payment methods ── */
const isNgn = computed(() => payCurrencyCode.value === 'NGN');
const paymentMethod = ref<'card' | 'paypal' | 'googlepay'>('card');
const countryList = ['Nigeria', 'United States', 'United Kingdom', 'Canada', 'Ghana', 'South Africa', 'Kenya', 'United Arab Emirates', 'France', 'Germany', 'Netherlands', 'Other'];
const countryCodes: Record<string, string> = {
  Nigeria: 'NG', 'United States': 'US', 'United Kingdom': 'GB', Canada: 'CA', Ghana: 'GH',
  'South Africa': 'ZA', Kenya: 'KE', 'United Arab Emirates': 'AE', France: 'FR', Germany: 'DE', Netherlands: 'NL',
};
const billing = reactive({ country: 'United States', address: '', city: '', state: '', zip: '', confirmEmail: '' });
const payConfig = ref<any>({});
const stripeJs = ref<any>(null);
let elementsInstance: any = null;
let cardElement: any = null;
let googlePayRequest: any = null;
let googlePayButton: any = null;
const cardComplete = ref(false);
const cardError = ref('');
const googlePayAvailable = ref(false);
const paypalAvailable = computed(() => payConfig.value?.paypalAvailable !== false);

const loadStripeJs = () =>
  new Promise<any>((resolve, reject) => {
    const w = window as any;
    if (w.Stripe) return resolve(w.Stripe);
    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.onload = () => resolve((window as any).Stripe);
    script.onerror = () => reject(new Error('Stripe.js failed to load'));
    document.head.appendChild(script);
  });

const initStripe = async () => {
  if (isNgn.value || stripeJs.value || !payConfig.value?.stripePublishableKey) return;
  try {
    const Stripe = await loadStripeJs();
    stripeJs.value = Stripe(payConfig.value.stripePublishableKey);
    elementsInstance = stripeJs.value.elements();
    cardElement = elementsInstance.create('card', {
      hidePostalCode: true,
      style: { base: { fontSize: '14px', color: '#0B1B33', '::placeholder': { color: '#9AA7B5' } } },
    });
    cardElement.on('change', (event: any) => {
      cardComplete.value = event.complete;
      cardError.value = event.error?.message || '';
    });
  } catch {
    stripeJs.value = null;
  }
};

const mountCard = async () => {
  await nextTick();
  if (!cardElement || cardElement._mounted) return;
  const host = document.querySelector('#deal-card-element');
  if (!host) return;
  cardElement.mount(host);
  cardElement._mounted = true;
};

const setupGooglePay = async () => {
  await nextTick();
  if (!stripeJs.value || googlePayRequest || !document.querySelector('#deal-googlepay-button')) return;
  try {
    const pr = stripeJs.value.paymentRequest({
      country: 'US',
      currency: payCurrencyCode.value.toLowerCase(),
      total: { label: 'Flybeth booking', amount: Math.max(1, Math.round(estimate.value)) },
      requestPayerName: true,
      requestPayerEmail: true,
      requestPayerPhone: true,
    });
    const canPay = await pr.canMakePayment();
    if (!canPay) { googlePayAvailable.value = false; return; }
    googlePayAvailable.value = true;
    googlePayRequest = pr;
    const container = document.querySelector('#deal-googlepay-button');
    googlePayButton = elementsInstance.create('paymentRequestButton', { paymentRequest: pr });
    googlePayButton.mount(container);
    pr.on('paymentmethod', async (ev: any) => {
      try {
        const payload = await createBooking('googlepay');
        if (!payload?.clientSecret) { ev.complete('fail'); return; }
        const { error, paymentIntent } = await stripeJs.value.confirmCardPayment(
          payload.clientSecret,
          { payment_method: ev.paymentMethod.id },
          { handleActions: false },
        );
        if (error) { ev.complete('fail'); stepError.value = error.message || 'Google Pay payment failed'; return; }
        ev.complete('success');
        if (paymentIntent?.status === 'requires_action') {
          const { error: actionError } = await stripeJs.value.confirmCardPayment(payload.clientSecret);
          if (actionError) { stepError.value = actionError.message || 'Payment could not be completed'; return; }
        }
        await finishPayment(payload);
      } catch (e: any) {
        ev.complete('fail');
        stepError.value = e?.response?.data?.message || e?.message || 'Google Pay payment failed';
      }
    });
  } catch {
    googlePayAvailable.value = false;
  }
};

const seatRows = [1, 2, 3, 4, 5, 6];
const seatsForRow = (row: number) => ['A', 'B', 'C', 'D', 'E', 'F'].map((l) => `${row}${l}`);
const toggleSeat = (seat: string) => {
  const i = form.seats.indexOf(seat);
  if (i >= 0) { form.seats.splice(i, 1); return; }
  if (form.seats.length >= peopleCount.value) {
    stepError.value = `You can select up to ${peopleCount.value} seat${peopleCount.value > 1 ? 's' : ''}`;
    return;
  }
  stepError.value = '';
  form.seats.push(seat);
};

/* ── Pricing ── */
const baseLines = computed(() => {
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
      lines.push({ label: `${band?.label || 'Child'}, age ${child.age} (${percent}%)`, amount: (t.price * percent) / 100 });
    });
  }

  if (form.extraBags > 0 && Number(baggage.value.extraBagPrice) > 0) {
    const price = Number(baggage.value.extraBagPrice);
    lines.push({ label: `Extra bag${form.extraBags > 1 ? 's' : ''} × ${form.extraBags} · ${people} travellers`, amount: price * form.extraBags * people });
  }

  if (form.seats.length && seatPrice.value > 0) {
    lines.push({ label: `Seats (${form.seats.join(', ')})`, amount: seatPrice.value * form.seats.length });
  }

  for (const option of selectedOptionsDetails.value) {
    lines.push({ label: option.label, amount: optionAmount(option) });
  }

  for (const id of selectedUpsellIds.value) {
    const upsell = upsellPool.value.find((u) => String(u._id) === String(id));
    if (upsell) {
      lines.push({
        label: `Add ${upsell.dealType === 'hotel' ? 'hotel' : 'car'}: ${upsell.name}`,
        amount: upsellAmountInDeal(upsell),
      });
    }
  }
  return lines;
});

const estimateBase = computed(() => baseLines.value.reduce((sum, l) => sum + l.amount, 0));

const promoDiscountInDeal = computed(() => {
  if (!promo.value) return 0;
  const converted = convertBetween(promo.value.discount, promo.value.discountCurrency, deal.value?.currency || 'USD');
  return Math.min(estimateBase.value, Math.max(0, converted));
});

const breakdown = computed(() => {
  const lines = [...baseLines.value];
  if (promo.value) lines.push({ label: `Promo code ${promo.value.code}`, amount: -promoDiscountInDeal.value });
  return lines;
});

const estimate = computed(() => breakdown.value.reduce((sum, l) => sum + l.amount, 0));

// A promo discount is tied to a total; drop it if the basket changes.
watch(estimateBase, (total) => {
  if (promo.value && Math.abs(total - promo.value.baseAmount) > 0.01) {
    promo.value = null;
    promoError.value = 'Your basket changed — re-apply the promo code.';
  }
});

const toggleUpsell = (id: string) => {
  const i = selectedUpsellIds.value.indexOf(id);
  if (i >= 0) selectedUpsellIds.value.splice(i, 1);
  else selectedUpsellIds.value.push(id);
};

const applyPromo = async () => {
  promoError.value = '';
  const code = promoInput.value.trim();
  if (!code) { promoError.value = 'Enter a promo code'; return; }
  promoLoading.value = true;
  try {
    const res: any = await dealBookingsApi.applyPromo({
      code,
      dealId: deal.value._id,
      amount: estimateBase.value,
      currency: deal.value?.currency || 'USD',
    });
    const payload = res?.data?.data ?? res?.data;
    if (!payload?.valid) {
      promo.value = null;
      promoError.value = payload?.reason || 'That promo code is not valid';
      return;
    }
    promo.value = {
      code: payload.code,
      discount: Number(payload.discount) || 0,
      discountCurrency: payload.discountCurrency || payload.coupon?.currency || 'USD',
      baseAmount: estimateBase.value,
    };
  } catch (e: any) {
    const msg = e?.response?.data?.message || e?.message || 'Could not check that code';
    promoError.value = Array.isArray(msg) ? msg.join(' · ') : msg;
  } finally {
    promoLoading.value = false;
  }
};

/* ── Navigation ── */
const next = () => {
  stepError.value = '';
  if (step.value === 'Review') {
    if (!form.tier) { stepError.value = 'Choose a price option'; return; }
    for (let i = 0; i < form.travellers.length; i++) {
      const p = form.travellers[i];
      if (!p.firstName.trim() || !p.lastName.trim()) { stepError.value = `Enter first and last name for traveller ${i + 1}`; return; }
      if (reqDob.value && !p.dob) { stepError.value = `Enter date of birth for traveller ${i + 1}`; return; }
      if (reqGender.value && !p.gender) { stepError.value = `Select gender for traveller ${i + 1}`; return; }
    }
    for (let i = 0; i < form.children.length; i++) {
      const c = form.children[i];
      if (!c.firstName.trim()) { stepError.value = `Enter a first name for child ${i + 1}`; return; }
      if (c.age === null || c.age === undefined || c.age < 0 || c.age > 17) { stepError.value = `Enter an age between 0 and 17 for child ${i + 1}`; return; }
    }
  }
  if (step.value === 'Payment') {
    submit();
    return;
  }
  currentStep.value = Math.min(lastStep.value, currentStep.value + 1);
};

onMounted(async () => {
  try {
    try {
      const cfg: any = await paymentsApi.publicConfig();
      payConfig.value = cfg?.data?.data ?? cfg?.data ?? {};
    } catch { payConfig.value = {}; }
    billing.country = isNgn.value ? 'Nigeria' : 'United States';
    if (!isNgn.value) await initStripe();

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

    try {
      const [hotelsRes, carsRes]: any[] = await Promise.all([
        packagesApi.getAll({ type: 'hotel' }),
        packagesApi.getAll({ type: 'car' }),
      ]);
      const hotels = hotelsRes?.data?.data ?? hotelsRes?.data ?? [];
      const cars = carsRes?.data?.data ?? carsRes?.data ?? [];
      upsellPool.value = [...(Array.isArray(hotels) ? hotels.slice(0, 2) : []), ...(Array.isArray(cars) ? cars.slice(0, 2) : [])];
    } catch { upsellPool.value = []; }
  } catch (e: any) {
    error.value = e?.message || 'Deal not available';
  } finally {
    loading.value = false;
  }
});

const buildPayload = (method: string) => {
  const lead = form.travellers[0];
  return {
    dealId: deal.value._id,
    tier: form.tier,
    adults: form.adults,
    children: form.children.map((c) => Number(c.age)),
    travellerDetails: [
      ...form.travellers.map((p) => ({ ...p, type: 'adult' })),
      ...form.children.map((c) => ({ firstName: c.firstName, lastName: c.lastName, dob: '', gender: '', type: 'child', age: Number(c.age) })),
    ],
    extraBags: form.extraBags,
    seats: form.seats,
    options: selectedOptionIds.value,
    upsellDealIds: selectedUpsellIds.value,
    couponCode: promo.value?.code,
    paymentCurrency: currentCurrency.value.code,
    paymentMethod: method,
    billing: {
      country: billing.country,
      address: billing.address,
      city: billing.city,
      state: billing.state,
      zip: billing.zip,
      confirmEmail: billing.confirmEmail,
    },
    travelDate: form.travelDate || undefined,
    name: `${lead?.firstName || ''} ${lead?.lastName || ''}`.trim() || 'Guest',
    email: form.email,
    phone: form.phone,
    notes: form.notes,
  };
};

const createBooking = async (method: string) => {
  const res: any = await dealBookingsApi.create(buildPayload(method));
  return res?.data?.data ?? res?.data;
};

const finishPayment = async (payload: any) => {
  try {
    const reference = payload?.booking?.reference || payload?.reference;
    if (reference) await dealBookingsApi.verify(reference);
  } catch {}
  confirmation.value = payload?.booking || payload || { reference: '—' };
};

const submit = async () => {
  stepError.value = '';
  // validations
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) { stepError.value = 'Enter a valid email address'; return; }
  if (billing.confirmEmail && billing.confirmEmail.toLowerCase() !== form.email.toLowerCase()) {
    stepError.value = 'The email addresses do not match'; return;
  }
  if (!billing.country || !billing.address.trim() || !billing.city.trim()) {
    stepError.value = 'Enter your country, address and city'; return;
  }
  if (!form.policiesAccepted) { stepError.value = 'Please accept the policies to continue'; return; }
  if (!isNgn.value && paymentMethod.value === 'card' && !cardComplete.value) {
    stepError.value = 'Enter your card details to continue'; return;
  }

  submitting.value = true;
  try {
    const payload = await createBooking(paymentMethod.value);
    if (!payload) throw new Error('Could not create booking');

    // Hosted checkout (Paystack in NGN, Stripe Checkout fallback).
    if (payload.paymentUrl) { window.location.href = payload.paymentUrl; return; }

    // Embedded card payment (Stripe Payment Element).
    if (!isNgn.value && paymentMethod.value === 'card' && payload.clientSecret) {
      if (!stripeJs.value || !cardElement) throw new Error('Card payments are unavailable right now');
      const lead = form.travellers[0];
      const { error, paymentIntent } = await stripeJs.value.confirmCardPayment(payload.clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: `${lead?.firstName || ''} ${lead?.lastName || ''}`.trim() || 'Guest',
            email: form.email,
            phone: form.phone,
            address: {
              line1: billing.address,
              city: billing.city,
              state: billing.state,
              postal_code: billing.zip,
              country: countryCodes[billing.country] || 'US',
            },
          },
        },
        receipt_email: form.email,
      });
      if (error) { stepError.value = error.message || 'Card payment failed'; return; }
      if (paymentIntent?.status === 'succeeded') { await finishPayment(payload); return; }
      // Any other state (e.g. processing) falls through to confirmation.
    }

    if (payload.clientSecret && !isNgn.value && paymentMethod.value !== 'card') {
      stepError.value = 'Complete the payment using the selected method';
      return;
    }

    confirmation.value = payload.booking || payload || { reference: '—' };
  } catch (e: any) {
    const msg = e?.response?.data?.message || e?.message || 'Could not create booking';
    stepError.value = Array.isArray(msg) ? msg.join(' · ') : msg;
  } finally {
    submitting.value = false;
  }
};

watch(step, async (value) => {
  if (value !== 'Payment') return;
  await nextTick();
  if (!stripeJs.value) await initStripe();
  if (!isNgn.value) {
    await mountCard();
    if (paymentMethod.value === 'googlepay') await setupGooglePay();
  }
});

watch(paymentMethod, async (method) => {
  if (step.value !== 'Payment') return;
  await nextTick();
  if (method === 'card') { await initStripe(); await mountCard(); }
  if (method === 'googlepay') { await initStripe(); await setupGooglePay(); }
});

watch(paypalAvailable, (ok) => {
  if (!ok && paymentMethod.value === 'paypal') paymentMethod.value = 'card';
});

watch(estimate, (value) => {
  googlePayRequest?.update?.({ total: { label: 'Flybeth booking', amount: Math.max(1, Math.round(value)) } });
});
</script>
