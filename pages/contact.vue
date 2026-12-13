<template>
  <div class="min-h-screen bg-white">
    <!-- Premium White Hero -->
    <section class="relative pt-24 pb-20 lg:pt-32 lg:pb-32 overflow-hidden border-b border-gray-200">
      <!-- Minimalist Background Accents -->
      <div class="absolute top-0 right-0 w-1/2 h-full bg-white -skew-x-12 translate-x-1/4"></div>
      <div class="absolute -top-24 -left-24 w-96 h-96 bg-brand-blue/5 rounded-full blur-3xl"></div>
      
      <div class="max-w-7xl mx-auto px-6 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <div>
            <span class="inline-block mb-4 px-4 py-1.5 bg-brand-blue/5 rounded-full text-sm font-bold uppercase  text-brand-blue">{{ content('contact.eyebrow', 'Contact Support') }}</span>
            <h1 class="text-5xl lg:text-7xl  text-black er leading-[1.05] mb-8">
              {{ content('contact.heading', "We're here") }} <br><span class="text-brand-blue italic">{{ content('contact.headingAccent', 'for you.') }}</span>
            </h1>
            <p class="text-lg text-black font-medium max-w-xl leading-relaxed mb-12">
              {{ content('contact.intro', 'Have a question about a booking or want to partner with us? Reach out and our team of travel experts will assist you.') }}
            </p>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div class="p-8 rounded-3xl bg-white border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-500 group">
                <div class="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-black group-hover:bg-brand-blue group-hover:text-white transition-all mb-6">
                  <Mail class="h-6 w-6" />
                </div>
                <p class="text-sm font-bold uppercase  text-black mb-1">Email Support</p>
                <a :href="`mailto:${content('contact.email', 'hello@flybeth.com')}`" class="text-black hover:text-brand-blue">{{ content('contact.email', 'hello@flybeth.com') }}</a>
              </div>
              <div class="p-8 rounded-3xl bg-white border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-500 group">
                <div class="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-black group-hover:bg-emerald-500 group-hover:text-white transition-all mb-6">
                  <Phone class="h-6 w-6" />
                </div>
                <p class="text-sm font-bold uppercase  text-black mb-1">Call Concierge</p>
                <a :href="`tel:${content('contact.phoneHref', '+18003592384')}`" class="text-black hover:text-brand-blue">{{ content('contact.phone', '+1 (800) FLY-BETH') }}</a>
              </div>
            </div>
          </div>

          <!-- Professional Form -->
          <div class="relative my-2 lg:m-6">
            <div class="bg-white p-8 rounded-[3rem] border border-gray-200 shadow-2xl shadow-gray-200/50">
              <form @submit.prevent="handleSubmit" class="space-y-8">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div class="space-y-3">
                    <label class="text-sm  uppercase  text-black ml-1">Full Name</label>
                    <input v-model="form.name" required type="text" placeholder="John Doe" class="contact-field" />
                  </div>
                  <div class="space-y-3">
                    <label class="text-sm  uppercase  text-black ml-1">Email Address</label>
                    <input v-model="form.email" required type="email" placeholder="john@example.com" class="contact-field" />
                  </div>
                </div>
                
                <!-- Custom Dropdown -->
                <div class="space-y-3 relative">
                  <label class="text-sm  uppercase  text-black ml-1">Subject</label>
                  <div @click="showDropdown = !showDropdown" 
                       class="contact-field cursor-pointer flex items-center justify-between group"
                       :class="{ 'border-brand-blue ring-4 ring-brand-blue/5': showDropdown }">
                    <span :class="form.subject ? 'text-black' : 'text-black'">
                      {{ form.subject || 'Select a topic' }}
                    </span>
                    <ChevronDown class="h-4 w-4 text-black transition-transform duration-300" :class="{ 'rotate-180': showDropdown }" />
                  </div>
                  
                  <transition name="fade-slide">
                    <div v-if="showDropdown" class="absolute z-50 left-0 right-0 mt-2 bg-white rounded-2xl border border-gray-200 shadow-2xl py-2 overflow-hidden">
                      <div v-for="option in subjects" :key="option"
                           @click="selectSubject(option)"
                           class="px-6 py-3.5 text-sm font-bold text-black hover:bg-white hover:text-brand-blue cursor-pointer transition-all flex items-center justify-between group">
                        {{ option }}
                        <CheckIcon v-if="form.subject === option" class="h-4 w-4" />
                      </div>
                    </div>
                  </transition>
                </div>

                <div class="space-y-3">
                  <label class="text-sm  uppercase  text-black ml-1">Message</label>
                  <textarea v-model="form.message" required rows="4" placeholder="How can we help you today?" class="contact-field resize-none"></textarea>
                </div>

                <button :disabled="loading" type="submit" class="w-full h-12 rounded-xl bg-[#0D1DAD] hover:bg-[#002a66] text-white text-xs uppercase font-bold tracking-wider transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2.5 shadow-lg shadow-[#0D1DAD]/20">
                  <template v-if="!loading">
                    <Send class="h-4 w-4" />
                    Send Message
                  </template>
                  <div v-else class="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Global Offices -->
    <section class="py-24 bg-white/50">
      <div class="max-w-7xl mx-auto px-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div class="p-8 rounded-3xl bg-white border border-gray-200">
            <h3 class="text-sm  text-black uppercase  mb-6 border-b border-gray-200 pb-4">Corporate Office</h3>
            <p class="text-black font-bold leading-relaxed whitespace-pre-line">{{ content('contact.address', '1500 S Dairy Ashford Road\nSuite 207 # 703\nHouston, TX 77077') }}</p>
          </div>
          <div class="p-8 rounded-3xl bg-white border border-gray-200">
            <h3 class="text-sm  text-black uppercase  mb-6 border-b border-gray-200 pb-4">Support Hours</h3>
            <p class="text-black font-bold leading-relaxed whitespace-pre-line">{{ content('contact.hours', 'Mon - Fri: 9:00 AM - 6:00 PM (GMT)\nSat: 10:00 AM - 2:00 PM (GMT)') }}</p>
          </div>
          <div class="p-8 rounded-3xl bg-white border border-gray-200">
            <h3 class="text-sm  text-black uppercase  mb-6 border-b border-gray-200 pb-4">Connect</h3>
            <div class="flex items-center justify-center md:justify-start gap-4">
              <a :href="content('social.instagram', 'https://instagram.com/flybeth')" target="_blank" rel="noopener" class="h-10 w-10 flex items-center justify-center rounded-xl bg-white text-black hover:bg-brand-blue hover:text-white transition-all">
                <Instagram class="h-5 w-5" />
              </a>
              <a :href="content('social.x', 'https://x.com/flybeth')" target="_blank" rel="noopener" class="h-10 w-10 flex items-center justify-center rounded-xl bg-white text-black hover:bg-brand-blue hover:text-white transition-all">
                <Twitter class="h-5 w-5" />
              </a>
              <a :href="content('social.linkedin', 'https://linkedin.com/company/flybeth')" target="_blank" rel="noopener" class="h-10 w-10 flex items-center justify-center rounded-xl bg-white text-black hover:bg-brand-blue hover:text-white transition-all">
                <Linkedin class="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const { content } = useSiteContent()
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { Mail, Phone, Send, Instagram, Twitter, Linkedin, ChevronDown, CheckIcon } from 'lucide-vue-next'
import { useSupport } from '@/composables/modules/support/useSupport'

definePageMeta({ title: 'Contact Us | Flybeth' })

const { loading, submitInquiry } = useSupport()
const showDropdown = ref(false)

const subjects = [
  'Booking Inquiry',
  'Cancellation / Refund',
  'Technical Support',
  'Partnership',
  'Other'
]

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: ''
})

const selectSubject = (subject: string) => {
  form.subject = subject
  showDropdown.value = false
}

const handleSubmit = async () => {
  const success = await submitInquiry({ ...form })
  if (success) {
    form.name = ''
    form.email = ''
    form.subject = ''
    form.message = ''
  }
}

// Close dropdown on outside click
const closeDropdown = (e: MouseEvent) => {
  if (showDropdown.value && !(e.target as HTMLElement).closest('.relative')) {
    showDropdown.value = false
  }
}

onMounted(() => window.addEventListener('click', closeDropdown))
onUnmounted(() => window.removeEventListener('click', closeDropdown))
</script>

<style scoped>
.contact-field {
  @apply w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 text-sm font-bold text-black focus:bg-white focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/5 transition-all outline-none placeholder:text-black;
}

.fade-slide-enter-active, .fade-slide-leave-active {
  @apply transition-all duration-300;
}
.fade-slide-enter-from, .fade-slide-leave-to {
  @apply opacity-0 -translate-y-4 scale-95;
}
</style>
