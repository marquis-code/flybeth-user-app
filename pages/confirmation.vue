<template>
  <div class="min-h-screen bg-[#F8FAFC] flex flex-col font-sans relative overflow-hidden">
    
    <!-- Ambient Background Elements -->
    <div class="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-400/15 rounded-full blur-[100px] pointer-events-none"></div>
    <div class="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>

    <!-- Header with Official Logo -->
    <header class="w-full py-4 sm:py-6 px-4 sm:px-8 flex items-center justify-between z-10 relative max-w-5xl mx-auto">
      <img 
        src="https://res.cloudinary.com/dlnjbkoju/image/upload/v1794986834/logo_qeatej.png" 
        alt="Flybeth" 
        class="h-8 sm:h-9 cursor-pointer object-contain" 
        @click="goHome" 
      />
      <div class="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 bg-white/80 border border-slate-200/80 px-3 py-1.5 rounded-full shadow-sm">
        <ShieldCheck class="w-3.5 h-3.5 text-emerald-600" />
        <span>Secure Checkout</span>
      </div>
    </header>

    <main class="flex-1 flex items-center justify-center px-3 sm:px-6 py-4 sm:py-8 z-10 relative">
      
      <!-- ─── AUTHORIZING STATE ─── -->
      <div v-if="isAuthorizing" class="bg-white/90 backdrop-blur-xl border border-white p-8 sm:p-12 rounded-3xl shadow-xl w-full max-w-lg text-center">
        <div class="relative w-20 h-20 mx-auto mb-6">
          <div class="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
          <div class="absolute inset-0 border-4 border-[#0D1DAD] border-t-transparent rounded-full animate-spin"></div>
          <div class="absolute inset-0 flex items-center justify-center">
             <Clock class="h-7 w-7 text-[#0D1DAD] animate-pulse" />
          </div>
        </div>
        <h1 class="text-xl sm:text-2xl font-black text-gray-900 mb-2 tracking-tight">Verifying Payment...</h1>
        <p class="text-xs sm:text-sm text-gray-500 font-medium">Please hold on while we confirm your reservation with the global travel exchange.</p>
      </div>

      <!-- ─── SUCCESS STATE (BOOKING CONFIRMED & TICKETED) ─── -->
      <div v-else-if="paymentStatus === 'success'" class="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 w-full max-w-xl shadow-xl text-center">
        
        <!-- Animated Success Badge -->
        <div class="relative mx-auto w-16 h-16 sm:w-20 sm:h-20 mb-5 flex items-center justify-center">
          <div class="absolute inset-0 rounded-full bg-emerald-100/80 animate-ping opacity-30"></div>
          <div class="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-600/20 text-white">
            <Check class="w-8 h-8 sm:w-9 sm:h-9 stroke-[3]" />
          </div>
        </div>

        <h1 class="text-xl sm:text-2xl font-black text-gray-950 tracking-tight mb-1.5">Booking Confirmed!</h1>
        <p class="text-xs sm:text-sm text-gray-500 font-medium mb-6">Your transaction has been approved and your e-ticket is issued.</p>

        <!-- Reference & Status Pill -->
        <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 mb-5 flex items-center justify-between">
          <div class="text-left">
            <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider block">Booking Reference (PNR)</span>
            <span class="font-mono text-lg font-black text-[#0D1DAD] tracking-wide">{{ bookingRef }}</span>
          </div>
          <div class="text-right">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
              Confirmed & Ticketed
            </span>
          </div>
        </div>

        <!-- Confirmed Flight Summary -->
        <div v-if="confirmedFlightSummary" class="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 mb-6 text-left flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-white border border-gray-100 p-1 flex items-center justify-center shrink-0">
              <img v-if="confirmedFlightSummary.airlineLogo" :src="confirmedFlightSummary.airlineLogo" class="h-full w-full object-contain" />
              <Plane v-else class="w-5 h-5 text-blue-600" />
            </div>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-bold text-gray-900 truncate">{{ confirmedFlightSummary.route }}</p>
              <p class="text-[11px] text-gray-500 font-medium truncate">{{ confirmedFlightSummary.airline }}</p>
            </div>
          </div>
          <div class="text-right shrink-0">
            <span class="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">Travel Date</span>
            <span class="text-xs font-bold text-gray-900">{{ confirmedFlightSummary.dates }}</span>
          </div>
        </div>

        <!-- What's Next List -->
        <div class="text-left bg-slate-50/90 rounded-2xl p-4 sm:p-5 border border-slate-200/80 mb-6 space-y-2.5">
          <h4 class="text-xs font-extrabold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <CheckCircle2 class="w-4 h-4 text-emerald-600" />
            <span>Next Steps</span>
          </h4>
          <p class="text-xs text-slate-600 leading-relaxed">• We have delivered your e-ticket receipt and confirmation to your email.</p>
          <p class="text-xs text-slate-600 leading-relaxed">• Use reference <strong class="font-mono text-slate-900">{{ bookingRef }}</strong> to check in online or manage your seats.</p>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col sm:flex-row gap-3">
          <button 
            type="button" 
            @click="goToManageBookings" 
            class="w-full sm:flex-1 py-3 px-6 bg-[#0D1DAD] hover:bg-[#002a66] text-white rounded-full font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all"
          >
            Manage Booking
          </button>
          <button 
            type="button" 
            @click="goHome" 
            class="w-full sm:flex-1 py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full font-bold text-xs sm:text-sm transition-all"
          >
            Back to Home
          </button>
        </div>
      </div>

      <!-- ─── PAYMENT RECEIVED, TICKET BEING FINALISED ─── -->
      <div v-else-if="paymentStatus === 'ticketing'" class="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 w-full max-w-xl shadow-xl text-center">
        <div class="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-5 border border-amber-100">
          <Clock class="w-8 h-8 animate-pulse" />
        </div>
        <h1 class="text-xl sm:text-2xl font-black text-gray-950 tracking-tight mb-2">Payment received</h1>
        <p class="text-xs sm:text-sm text-gray-500 font-medium leading-relaxed max-w-md mx-auto">
          We have received your payment. We are finalising your ticket with the airline now — you will receive your e-ticket by email as soon as it is issued.
        </p>
        <p class="text-[11px] text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mt-5 font-semibold leading-relaxed">
          No ticket has been issued yet. Please do not make another booking. Our ticketing team has been alerted and is monitoring this booking.
        </p>
        <div class="pt-5 flex flex-col sm:flex-row gap-3">
          <button type="button" @click="refreshStatus"
            class="w-full sm:flex-1 py-3.5 px-6 bg-[#0D1DAD] hover:bg-[#002a66] text-white rounded-full font-bold text-xs sm:text-sm shadow-md transition-all">
            Refresh status
          </button>
          <button type="button" @click="goHome"
            class="w-full sm:flex-1 py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-xs sm:text-sm transition-all">
            Back to Home
          </button>
        </div>
      </div>

      <!-- ─── PAYMENT NOT COMPLETED / BOOKING NOT CONFIRMED ─── -->
      <div v-else class="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-10 w-full max-w-xl shadow-xl text-center">
        <div class="w-16 h-16 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-5 border border-slate-200">
          <ShieldCheck class="w-8 h-8" />
        </div>
        <h1 class="text-xl sm:text-2xl font-black text-gray-950 tracking-tight mb-2">Payment not completed</h1>
        <p class="text-xs sm:text-sm text-gray-500 font-medium leading-relaxed max-w-md mx-auto">
          This booking is not confirmed and no ticket has been issued. We only issue a booking reference and ticket after your payment is confirmed.
        </p>
        <p class="text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mt-5 font-semibold leading-relaxed">
          If money left your account, please contact our 24/7 support with your payment receipt — do not book again.
        </p>
        <div class="pt-5 flex flex-col sm:flex-row gap-3">
          <button type="button" @click="goToManageBookings"
            class="w-full sm:flex-1 py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full font-bold text-xs sm:text-sm transition-all">
            Find my booking
          </button>
          <button type="button" @click="goHome"
            class="w-full sm:flex-1 py-3.5 px-6 bg-[#0D1DAD] hover:bg-[#002a66] text-white rounded-full font-bold text-xs sm:text-sm shadow-md transition-all">
            Back to Home
          </button>
        </div>
      </div>

    </main>

    <!-- Slide-out Drawer for PNR Details -->
    <BookingDetailsDrawer 
      :visible="showDrawer" 
      :pnr="bookingRef" 
      @close="showDrawer = false" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTracking } from '@/composables/core/useTracking'
import { paymentsApi } from '@/api_factory/modules/payments'
import { bookingsApi } from '@/api_factory/modules/bookings'
import BookingDetailsDrawer from '@/components/checkout/BookingDetailsDrawer.vue'
import { 
  Check, 
  Copy, 
  Clock, 
  Plane, 
  Mail, 
  Building2, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft 
} from 'lucide-vue-next'

definePageMeta({ layout: false })

const route = useRoute()
const router = useRouter()
const { trackAction } = useTracking()

const queryPnr = computed(() => (route.query.pnr as string) || '')
const bookingRef = ref('')
const orderId = computed(() => (route.query.orderId as string) || '')
// Never trust a status in the URL — the booking is fetched from the server and
// the reference is only shown once payment is confirmed and the ticket issued.
const paymentStatus = ref('pending_payment')
const checkoutToken = computed(() => (route.query.checkout_token as string) || (route.query.token as string) || (route.query.reference as string) || '')
const provider = computed(() => (route.query.provider as string) || '')
const isAuthorizing = ref(false)

// Stepped flow state
const currentStep = ref(1)

// Bank accounts state
const bankAccounts = ref<any[]>([])
const selectedBankIdx = ref(0)
const loadingBankAccounts = ref(false)
const copiedAccount = ref(false)
const copiedRef = ref(false)

// Email sending state
const customerEmail = ref('')
const isSendingEmail = ref(false)
const emailSent = ref(false)

const activeBank = computed(() => {
  if (!bankAccounts.value.length) return null
  return bankAccounts.value[selectedBankIdx.value] || bankAccounts.value[0]
})

const fetchBankAccounts = async () => {
  loadingBankAccounts.value = true
  try {
    const { data } = await paymentsApi.getBankAccounts()
    const list = data?.data || data || []
    bankAccounts.value = Array.isArray(list) ? list : []
  } catch (e) {
    console.warn('Failed to load bank accounts on confirmation:', e)
  } finally {
    loadingBankAccounts.value = false
  }
}

const copyAccount = (accNum: string) => {
  if (!accNum) return
  navigator.clipboard?.writeText(accNum)
  copiedAccount.value = true
  const { $toast } = useNuxtApp() as any
  $toast?.success?.('Account number copied!')
  setTimeout(() => { copiedAccount.value = false }, 2000)
}

const copyReference = () => {
  if (!bookingRef.value) return
  navigator.clipboard?.writeText(bookingRef.value)
  copiedRef.value = true
  const { $toast } = useNuxtApp() as any
  $toast?.success?.('Booking Reference copied!')
  setTimeout(() => { copiedRef.value = false }, 2000)
}

const sendBankDetailsToEmail = async () => {
  if (!customerEmail.value || isSendingEmail.value) return
  isSendingEmail.value = true
  emailSent.value = false
  const { $toast } = useNuxtApp() as any
  try {
    await paymentsApi.sendBankDetailsEmail({
      email: customerEmail.value,
      currency: activeBank.value?.currency,
      bookingRef: bookingRef.value,
    })
    emailSent.value = true
    $toast?.success?.('Bank credentials sent to your email!')
  } catch (err: any) {
    $toast?.error?.(err?.response?.data?.message || 'Failed to send bank details email')
  } finally {
    isSendingEmail.value = false
  }
}

const showDrawer = ref(false)
const confirmedFlight = ref<any>(null)

const confirmedFlightSummary = computed(() => {
  if (!confirmedFlight.value) return null
  const f = confirmedFlight.value

  let departureIso = f.departureTime || f.departureDate
  let returnIso = f.returnTime || f.returnDate

  if (f.slices && f.slices.length > 0) {
    departureIso = departureIso || f.slices[0]?.segments?.[0]?.departing_at
    if (f.slices.length > 1) {
      returnIso = returnIso || f.slices[1]?.segments?.[0]?.departing_at
    }
  }

  if (f.itineraries && f.itineraries.length > 0) {
    departureIso = departureIso || f.itineraries[0]?.departureTime || f.itineraries[0]?.segments?.[0]?.departureTime
    if (f.itineraries.length > 1) {
      returnIso = returnIso || f.itineraries[1]?.departureTime || f.itineraries[1]?.segments?.[0]?.departureTime
    }
  }

  const formatFull = (iso?: string) => {
    if (!iso) return ''
    const d = new Date(iso)
    if (isNaN(d.getTime())) return String(iso)
    return d.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const depFmt = formatFull(departureIso)
  const retFmt = formatFull(returnIso)

  return {
    route: `${f.origin || 'Origin'} ➔ ${f.destination || 'Destination'}`,
    airline: f.airline || 'Flight',
    airlineLogo: f.airlineLogo,
    dates: retFmt ? `${depFmt} – ${retFmt}` : depFmt
  }
})

const loadBookingState = async () => {
  try {
    let bkg: any = null
    if (orderId.value) {
      const { data } = await bookingsApi.getByOrder(orderId.value)
      bkg = data?.data || data
    } else if (queryPnr.value) {
      const { data } = await bookingsApi.getByPnr(queryPnr.value)
      bkg = data?.data || data
    }

    // Unpaid bookings only return a minimal status from the server.
    if (!bkg || bkg.referencePending || !bkg.pnr) {
      paymentStatus.value = 'pending_payment'
      bookingRef.value = ''
      return
    }

    if (bkg.flights?.[0]) confirmedFlight.value = bkg.flights[0]
    if (bkg.contactDetails?.email && !customerEmail.value) {
      customerEmail.value = bkg.contactDetails.email
    }

    const paymentOk = bkg.payment?.status === 'success' || ['ticketed', 'confirmed'].includes(bkg.status)
    if (bkg.status === 'ticketed') {
      paymentStatus.value = 'success'
      bookingRef.value = bkg.pnr || ''
    } else if (paymentOk) {
      paymentStatus.value = 'ticketing'
      bookingRef.value = ''
    } else {
      paymentStatus.value = 'pending_payment'
      bookingRef.value = ''
    }
  } catch (error) {
    console.error('Could not load booking:', error)
    if (paymentStatus.value !== 'success') paymentStatus.value = 'pending_payment'
  }
}

const refreshStatus = async () => {
  isAuthorizing.value = true
  await loadBookingState()
  isAuthorizing.value = false
}

onMounted(async () => {
  if (import.meta.client) {
    try {
      const saved = sessionStorage.getItem('selectedFlight')
      if (saved) confirmedFlight.value = JSON.parse(saved)

      const savedEmail = sessionStorage.getItem('customerEmail') || sessionStorage.getItem('checkoutEmail')
      if (savedEmail) customerEmail.value = savedEmail
    } catch {
      // ignore
    }
  }

  isAuthorizing.value = true
  try {
    // Verify with the gateway only when we actually have a verification token.
    if (paymentStatus.value !== 'success' && checkoutToken.value && provider.value && orderId.value) {
      try {
        await paymentsApi.verifyPayment({
          bookingId: orderId.value,
          provider: provider.value,
          checkoutToken: checkoutToken.value,
        })
      } catch (error) {
        console.error('Failed to verify payment:', error)
      }
    }
    // The server is the source of truth for paid/ticketed state.
    await loadBookingState()
  } finally {
    isAuthorizing.value = false
  }

  trackAction('booking_completed', {
    pnr: bookingRef.value,
    orderId: orderId.value,
    status: paymentStatus.value,
  })
})

const goHome = () => {
  router.push('/')
}

const goToManageBookings = () => {
  router.push({ path: '/bookings', query: { pnr: bookingRef.value } })
}
</script>
