import { computed, ref } from 'vue'

export interface UserOrigin {
  code: string
  city: string
}

/**
 * Best-effort home airport for the visitor, used to prefill "From" and to show
 * live fares departing from where they actually are.
 *
 * Resolution order: a previously remembered origin → the browser time zone
 * (no permission prompt) → IP geolocation as a last resort. Falls back to
 * Lagos, Nigeria when nothing can be determined.
 */
const TIMEZONE_AIRPORTS: Record<string, UserOrigin> = {
  'Africa/Lagos': { code: 'LOS', city: 'Lagos' },
  'Africa/Accra': { code: 'ACC', city: 'Accra' },
  'Africa/Abidjan': { code: 'ABJ', city: 'Abidjan' },
  'Africa/Nairobi': { code: 'NBO', city: 'Nairobi' },
  'Africa/Johannesburg': { code: 'JNB', city: 'Johannesburg' },
  'Africa/Cape_Town': { code: 'CPT', city: 'Cape Town' },
  'Africa/Cairo': { code: 'CAI', city: 'Cairo' },
  'Africa/Addis_Ababa': { code: 'ADD', city: 'Addis Ababa' },
  'Africa/Casablanca': { code: 'CMN', city: 'Casablanca' },
  'Africa/Dar_es_Salaam': { code: 'DAR', city: 'Dar es Salaam' },
  'Africa/Kampala': { code: 'EBB', city: 'Entebbe' },
  'Africa/Kigali': { code: 'KGL', city: 'Kigali' },
  'Africa/Dakar': { code: 'DSS', city: 'Dakar' },
  'Africa/Khartoum': { code: 'KRT', city: 'Khartoum' },
  'Europe/London': { code: 'LHR', city: 'London' },
  'Europe/Dublin': { code: 'DUB', city: 'Dublin' },
  'Europe/Paris': { code: 'CDG', city: 'Paris' },
  'Europe/Berlin': { code: 'FRA', city: 'Frankfurt' },
  'Europe/Amsterdam': { code: 'AMS', city: 'Amsterdam' },
  'Europe/Madrid': { code: 'MAD', city: 'Madrid' },
  'Europe/Rome': { code: 'FCO', city: 'Rome' },
  'Europe/Lisbon': { code: 'LIS', city: 'Lisbon' },
  'Europe/Zurich': { code: 'ZRH', city: 'Zurich' },
  'Europe/Istanbul': { code: 'IST', city: 'Istanbul' },
  'Europe/Moscow': { code: 'SVO', city: 'Moscow' },
  'Europe/Brussels': { code: 'BRU', city: 'Brussels' },
  'America/New_York': { code: 'JFK', city: 'New York' },
  'America/Chicago': { code: 'ORD', city: 'Chicago' },
  'America/Denver': { code: 'DEN', city: 'Denver' },
  'America/Los_Angeles': { code: 'LAX', city: 'Los Angeles' },
  'America/Toronto': { code: 'YYZ', city: 'Toronto' },
  'America/Vancouver': { code: 'YVR', city: 'Vancouver' },
  'America/Mexico_City': { code: 'MEX', city: 'Mexico City' },
  'America/Sao_Paulo': { code: 'GRU', city: 'São Paulo' },
  'America/Bogota': { code: 'BOG', city: 'Bogotá' },
  'Asia/Dubai': { code: 'DXB', city: 'Dubai' },
  'Asia/Qatar': { code: 'DOH', city: 'Doha' },
  'Asia/Riyadh': { code: 'RUH', city: 'Riyadh' },
  'Asia/Kolkata': { code: 'DEL', city: 'Delhi' },
  'Asia/Karachi': { code: 'KHI', city: 'Karachi' },
  'Asia/Singapore': { code: 'SIN', city: 'Singapore' },
  'Asia/Kuala_Lumpur': { code: 'KUL', city: 'Kuala Lumpur' },
  'Asia/Bangkok': { code: 'BKK', city: 'Bangkok' },
  'Asia/Hong_Kong': { code: 'HKG', city: 'Hong Kong' },
  'Asia/Shanghai': { code: 'PVG', city: 'Shanghai' },
  'Asia/Tokyo': { code: 'HND', city: 'Tokyo' },
  'Asia/Seoul': { code: 'ICN', city: 'Seoul' },
  'Australia/Sydney': { code: 'SYD', city: 'Sydney' },
  'Australia/Melbourne': { code: 'MEL', city: 'Melbourne' },
  'Pacific/Auckland': { code: 'AKL', city: 'Auckland' },
}

const COUNTRY_AIRPORTS: Record<string, UserOrigin> = {
  NG: { code: 'LOS', city: 'Lagos' },
  GH: { code: 'ACC', city: 'Accra' },
  KE: { code: 'NBO', city: 'Nairobi' },
  ZA: { code: 'JNB', city: 'Johannesburg' },
  EG: { code: 'CAI', city: 'Cairo' },
  ET: { code: 'ADD', city: 'Addis Ababa' },
  GB: { code: 'LHR', city: 'London' },
  IE: { code: 'DUB', city: 'Dublin' },
  FR: { code: 'CDG', city: 'Paris' },
  DE: { code: 'FRA', city: 'Frankfurt' },
  NL: { code: 'AMS', city: 'Amsterdam' },
  ES: { code: 'MAD', city: 'Madrid' },
  IT: { code: 'FCO', city: 'Rome' },
  TR: { code: 'IST', city: 'Istanbul' },
  US: { code: 'JFK', city: 'New York' },
  CA: { code: 'YYZ', city: 'Toronto' },
  AE: { code: 'DXB', city: 'Dubai' },
  QA: { code: 'DOH', city: 'Doha' },
  SA: { code: 'RUH', city: 'Riyadh' },
  IN: { code: 'DEL', city: 'Delhi' },
  SG: { code: 'SIN', city: 'Singapore' },
  MY: { code: 'KUL', city: 'Kuala Lumpur' },
  TH: { code: 'BKK', city: 'Bangkok' },
  JP: { code: 'HND', city: 'Tokyo' },
  AU: { code: 'SYD', city: 'Sydney' },
  BR: { code: 'GRU', city: 'São Paulo' },
}

const FALLBACK: UserOrigin = { code: 'LOS', city: 'Lagos' }
const STORAGE_KEY = 'flybeth_origin'

// Module-scoped so every component shares one resolution (and one request).
const origin = ref<UserOrigin>({ ...FALLBACK })
let resolved = false
let pending: Promise<UserOrigin> | null = null

const readSaved = (): UserOrigin | null => {
  if (typeof window === 'undefined') return null
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (saved?.code && String(saved.code).length === 3) {
      return { code: String(saved.code).toUpperCase(), city: saved.city || String(saved.code).toUpperCase() }
    }
  } catch {}
  return null
}

export const useDefaultOrigin = () => {
  const resolveOrigin = async (): Promise<UserOrigin> => {
    if (typeof window === 'undefined') return origin.value
    if (resolved) return origin.value
    if (pending) return pending

    pending = (async () => {
      const saved = readSaved()
      if (saved) {
        origin.value = saved
        resolved = true
        return origin.value
      }

      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''
      let match: UserOrigin | undefined = TIMEZONE_AIRPORTS[tz]
      if (!match) {
        const key = Object.keys(TIMEZONE_AIRPORTS).find((k) => tz.startsWith(k))
        if (key) match = TIMEZONE_AIRPORTS[key]
      }

      if (!match) {
        try {
          const geo = await useMapboxGeolocation().detectViaIP()
          const country = String(geo?.countryCode || '').toUpperCase()
          if (country && COUNTRY_AIRPORTS[country]) match = COUNTRY_AIRPORTS[country]
        } catch {}
      }

      if (match) {
        origin.value = match
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(match)) } catch {}
      }
      resolved = true
      return origin.value
    })()

    return pending
  }

  const originCode = computed(() => String(origin.value.code || FALLBACK.code).toUpperCase())
  const originCity = computed(() => origin.value.city || FALLBACK.city)

  return { origin, originCode, originCity, resolveOrigin }
}
