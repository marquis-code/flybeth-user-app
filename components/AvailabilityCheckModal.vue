<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="visible" class="fixed inset-0 z-[1000000] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="avail-title">
        <!-- Backdrop -->
        <div class="absolute inset-0 bg-[#060B1F]/70 backdrop-blur-sm"></div>

        <!-- Modal Card -->
        <div class="relative z-10 flex w-full max-w-[600px] flex-col rounded-[26px] bg-white p-5 pb-5 shadow-2xl sm:rounded-[32px] sm:p-8 sm:pb-6 scale-transition">
          <!-- Header -->
          <div class="text-center">
            <span class="inline-flex items-center gap-1.5 rounded-full bg-[#0D1DAD]/5 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#0D1DAD]">
              <span class="relative flex h-1.5 w-1.5">
                <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#0D1DAD] opacity-60"></span>
                <span class="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#0D1DAD]"></span>
              </span>
              Confirming live fares
            </span>
            <h2 id="avail-title" class="mt-3 font-sans text-xl font-black tracking-tight text-[#0B1B33] sm:text-[26px]">
              We're checking availability
            </h2>
            <p class="mt-1.5 text-sm font-medium text-[#5F7185]">This might take us a minute — thanks for your patience.</p>
          </div>

          <!-- Promotional Carousel -->
          <div
            class="group relative mt-6 mb-4 h-[210px] w-full overflow-hidden rounded-[22px] bg-gradient-to-br from-[#0D1DAD] via-[#1630D8] to-[#0450A0] shadow-inner sm:mb-5 sm:h-[255px]"
            @mouseenter="pauseCarousel"
            @mouseleave="resumeCarousel"
          >
            <!-- Brand texture -->
            <div
              class="pointer-events-none absolute inset-0 opacity-[0.18]"
              style="background-image: radial-gradient(rgba(255,255,255,0.55) 1.4px, transparent 1.4px); background-size: 20px 20px;"
            ></div>
            <div class="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-[#EB4405]/30 blur-3xl"></div>
            <div class="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-[#3B82F6]/35 blur-3xl"></div>

            <!-- Slides track -->
            <div
              class="flex h-full w-full transition-transform duration-700 ease-in-out"
              :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
            >
              <div
                v-for="(slide, index) in slides"
                :key="index"
                class="relative flex h-full w-full flex-shrink-0 flex-col justify-between p-5 sm:p-7"
              >
                <!-- Icon -->
                <div class="relative z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 backdrop-blur-sm sm:h-10 sm:w-10">
                  <component :is="slide.icon" class="h-4 w-4 text-white sm:h-5 sm:w-5" />
                </div>

                <!-- Copy -->
                <div class="relative z-20 mt-auto w-[66%] sm:w-[58%]">
                  <h3 class="mb-1 text-base font-bold text-white sm:mb-1.5 sm:text-[18px]">{{ slide.title }}</h3>
                  <p class="text-xs leading-snug text-white/90 sm:text-[13.5px] sm:leading-relaxed">{{ slide.description }}</p>
                </div>

                <!-- Illustration -->
                <div class="pointer-events-none absolute bottom-0 right-0 top-0 z-10 flex w-[55%] items-center justify-end overflow-hidden">
                  <div class="relative flex h-full w-full items-center justify-center">
                    <!-- Baggage -->
                    <svg v-if="index === 0" class="absolute inset-0 h-full w-full" viewBox="0 0 200 260" fill="none">
                      <path d="M-40,150 C 10,160 50,210 70,160 C 90,110 30,100 50,160 C 70,220 120,180 130,170" stroke="white" stroke-width="1.5" fill="none" />
                      <path d="M-40,150 L-25,145 L-35,160 Z" stroke="white" stroke-width="1.5" fill="white" stroke-linejoin="round" />
                      <g transform="translate(90, 40)">
                        <rect x="20" y="30" width="70" height="130" rx="10" stroke="white" stroke-width="2" />
                        <path d="M40 30 V 15 C 40 10 45 8 55 8 C 65 8 70 10 70 15 V 30" stroke="white" stroke-width="2" />
                        <path d="M45 15 H 65" stroke="white" stroke-width="2" />
                        <path d="M30 60 L 45 120 L 55 80 L 65 120 L 80 60" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                        <circle cx="35" cy="165" r="4" stroke="white" stroke-width="2" fill="rgba(255,255,255,0.18)" />
                        <circle cx="75" cy="165" r="4" stroke="white" stroke-width="2" fill="rgba(255,255,255,0.18)" />
                      </g>
                    </svg>

                    <!-- Support -->
                    <svg v-if="index === 1" class="absolute inset-0 h-full w-full" viewBox="0 0 200 260" fill="none">
                      <path d="M 20 200 Q 80 150 140 220" stroke="white" stroke-width="1.5" stroke-dasharray="4 4" class="opacity-40" fill="none" />
                      <g transform="translate(60, 50)">
                        <path d="M 20 60 C 20 10, 80 10, 80 60" stroke="white" stroke-width="2.5" fill="none" stroke-linecap="round" />
                        <rect x="15" y="60" width="10" height="25" rx="5" fill="rgba(255,255,255,0.18)" stroke="white" stroke-width="2" />
                        <rect x="75" y="60" width="10" height="25" rx="5" fill="rgba(255,255,255,0.18)" stroke="white" stroke-width="2" />
                        <path d="M 20 75 Q 40 95 50 85" stroke="white" stroke-width="2" fill="none" stroke-linecap="round" />
                        <path d="M 70 20 Q 90 0 110 20 Q 130 40 110 60 Q 90 80 70 60 Z" stroke="white" stroke-width="1.5" fill="none" class="opacity-70" />
                        <circle cx="90" cy="40" r="3" fill="white" />
                        <circle cx="100" cy="40" r="3" fill="white" />
                      </g>
                    </svg>

                    <!-- Secure booking -->
                    <svg v-if="index === 2" class="absolute inset-0 h-full w-full" viewBox="0 0 200 260" fill="none">
                      <path d="M 120 200 C 80 220, 40 200, 20 160" stroke="white" stroke-width="1.5" fill="none" class="opacity-50" />
                      <g transform="translate(60, 30)">
                        <rect x="10" y="40" width="80" height="50" rx="6" stroke="white" stroke-width="2" fill="rgba(255,255,255,0.14)" transform="rotate(-15)" />
                        <line x1="8" y1="58" x2="84" y2="58" stroke="white" stroke-width="6" transform="rotate(-15)" />
                        <path d="M 60 80 L 60 110 C 60 130, 80 145, 95 155 C 110 145, 130 130, 130 110 L 130 80 L 95 65 Z" fill="rgba(255,255,255,0.14)" stroke="white" stroke-width="2" />
                        <path d="M 85 110 L 92 117 L 105 100" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
                      </g>
                    </svg>

                    <!-- Price match -->
                    <svg v-if="index === 3" class="absolute inset-0 h-full w-full" viewBox="0 0 200 260" fill="none">
                      <circle cx="130" cy="120" r="60" stroke="white" stroke-width="1.5" stroke-dasharray="2 4" class="opacity-40" fill="none" />
                      <g transform="translate(70, 40)">
                        <path d="M 20 60 L 50 15 L 90 15 L 90 55 L 60 100 Z" stroke="white" stroke-width="2" fill="rgba(255,255,255,0.14)" />
                        <circle cx="75" cy="30" r="4" stroke="white" stroke-width="2" fill="rgba(255,255,255,0.18)" />
                        <path d="M 75 26 Q 80 10 100 0" stroke="white" stroke-width="1.5" fill="none" />
                        <path d="M 10 30 L 15 40 L 25 45 L 15 50 L 10 60 L 5 50 L -5 45 L 5 40 Z" fill="white" class="opacity-80" />
                        <path d="M 95 80 L 98 86 L 104 89 L 98 92 L 95 98 L 92 92 L 86 89 L 92 86 Z" fill="white" class="opacity-60" />
                      </g>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <!-- Slide counter -->
            <span class="absolute right-3 top-3 z-30 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-white/90 ring-1 ring-white/20 backdrop-blur-sm sm:right-4 sm:top-4">
              {{ currentIndex + 1 }} / {{ slides.length }}
            </span>

            <!-- Progress bar -->
            <div class="absolute inset-x-0 bottom-0 z-30 h-1 bg-white/15">
              <div
                :key="`progress-${progressKey}`"
                class="slide-progress h-full bg-white/85"
                :style="{ animationDuration: `${AUTOPLAY_MS}ms`, animationPlayState: autoplay ? 'running' : 'paused' }"
              ></div>
            </div>
          </div>

          <!-- Carousel controls -->
          <div class="relative z-20 flex items-center justify-center gap-3">
            <button
              type="button"
              class="flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E9F1] bg-white text-[#0B1B33] transition hover:border-[#0D1DAD]/40 hover:text-[#0D1DAD]"
              aria-label="Previous slide"
              @click="prevSlide"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
            </button>
            <div class="flex items-center gap-2">
              <button
                v-for="(_, index) in slides"
                :key="index"
                type="button"
                class="h-1.5 rounded-full transition-all duration-300"
                :class="index === currentIndex ? 'w-7 bg-[#0D1DAD]' : 'w-1.5 bg-gray-300 hover:bg-[#0D1DAD]/40'"
                :aria-label="`Go to slide ${index + 1}`"
                :aria-current="index === currentIndex ? 'true' : undefined"
                @click="goToSlide(index)"
              ></button>
            </div>
            <button
              type="button"
              class="flex h-8 w-8 items-center justify-center rounded-full border border-[#E4E9F1] bg-white text-[#0B1B33] transition hover:border-[#0D1DAD]/40 hover:text-[#0D1DAD]"
              aria-label="Next slide"
              @click="nextSlide"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
            </button>
          </div>

          <p class="mt-4 text-center text-[11px] font-medium text-[#8A97A8]">
            Live fares are confirmed with the airline before you pay.
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { ShieldCheck, Headset, HeartHandshake } from 'lucide-vue-next'

const props = defineProps({
  visible: { type: Boolean, default: false }
})

const AUTOPLAY_MS = 2000

const slides = [
  {
    icon: ShieldCheck,
    title: 'Baggage protection',
    description: 'Receive compensation for any lost baggage'
  },
  {
    icon: Headset,
    title: '24/7 Expert Support',
    description: 'Our travel advisors are always here to help if your plans change or you need assistance.'
  },
  {
    icon: ShieldCheck,
    title: 'Secure Booking',
    description: 'Your payment and personal information are protected by industry-leading encryption.'
  },
  {
    icon: HeartHandshake,
    title: 'Price Match Promise',
    description: 'We monitor prices constantly to ensure you get the most competitive rates available.'
  }
]

const currentIndex = ref(0)
const progressKey = ref(0)
const autoplay = ref(true)
let timer: any = null

const startCarousel = () => {
  stopCarousel()
  autoplay.value = true
  timer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % slides.length
    progressKey.value += 1
  }, AUTOPLAY_MS)
}

const stopCarousel = () => {
  if (timer) {
    clearInterval(timer)
    timer = null
  }
}

const pauseCarousel = () => {
  autoplay.value = false
  stopCarousel()
}

const resumeCarousel = () => {
  if (!props.visible) return
  progressKey.value += 1
  startCarousel()
}

const goToSlide = (index: number) => {
  currentIndex.value = index
  progressKey.value += 1
  startCarousel()
}

const nextSlide = () => {
  currentIndex.value = (currentIndex.value + 1) % slides.length
  progressKey.value += 1
  startCarousel()
}

const prevSlide = () => {
  currentIndex.value = (currentIndex.value - 1 + slides.length) % slides.length
  progressKey.value += 1
  startCarousel()
}

watch(() => props.visible, (newVal) => {
  if (newVal) {
    currentIndex.value = 0
    progressKey.value += 1
    startCarousel()
  } else {
    stopCarousel()
  }
}, { immediate: true })

onMounted(() => {
  if (props.visible) startCarousel()
})

onUnmounted(() => {
  stopCarousel()
})
</script>

<style scoped>
.modal-fade-enter-active, .modal-fade-leave-active {
  transition: opacity 0.3s ease;
}
.modal-fade-enter-from, .modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-active .scale-transition {
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.modal-fade-leave-active .scale-transition {
  transition: transform 0.2s ease-in;
}
.modal-fade-enter-from .scale-transition {
  transform: scale(0.92);
}
.modal-fade-leave-to .scale-transition {
  transform: scale(0.96);
}

@keyframes slideProgress {
  from { width: 0%; }
  to { width: 100%; }
}
.slide-progress {
  animation-name: slideProgress;
  animation-timing-function: linear;
  animation-fill-mode: forwards;
}
</style>
