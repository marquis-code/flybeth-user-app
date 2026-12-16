import { ref } from 'vue';
import { flightsApi } from '@/api_factory/modules/flights';

export interface FeaturedDeal {
  origin: string;
  destination: string;
  city: string;
  price: number;
  currency: string;
  airline: string;
  airlineLogo?: string;
  departureDate: string;
  returnDate?: string;
  provider: string;
  offerId: string;
  lastFoundAt: string;
}

/**
 * Landing-page deal rail data.
 *
 * Every card is a real supplier offer: the API searches the routes server-side,
 * keeps the cheapest result per route, caches for 3h and resolves city names from
 * our airport reference data. Nothing here is mocked.
 */
const CITY_NAMES: Record<string, string> = {
  LOS: 'Lagos', ABV: 'Abuja', PHC: 'Port Harcourt', KAN: 'Kano', ENU: 'Enugu',
  LHR: 'London', LGW: 'London', STN: 'London', MAN: 'Manchester', DUB: 'Dublin',
  CDG: 'Paris', ORY: 'Paris', AMS: 'Amsterdam', FRA: 'Frankfurt', MUC: 'Munich',
  MAD: 'Madrid', BCN: 'Barcelona', FCO: 'Rome', MXP: 'Milan', LIS: 'Lisbon',
  ZRH: 'Zurich', VIE: 'Vienna', BRU: 'Brussels', IST: 'Istanbul', SVO: 'Moscow',
  DXB: 'Dubai', DWC: 'Dubai', AUH: 'Abu Dhabi', DOH: 'Doha', RUH: 'Riyadh',
  JED: 'Jeddah', AMM: 'Amman', TLV: 'Tel Aviv', CAI: 'Cairo', CMN: 'Casablanca',
  ADD: 'Addis Ababa', NBO: 'Nairobi', MBA: 'Mombasa', DAR: 'Dar es Salaam',
  EBB: 'Entebbe', KGL: 'Kigali', ACK: 'Accra', ABJ: 'Abidjan', DKR: 'Dakar',
  JNB: 'Johannesburg', CPT: 'Cape Town', DUR: 'Durban', MRU: 'Mauritius',
  SEZ: 'Seychelles', ZNZ: 'Zanzibar', HRE: 'Harare', LUN: 'Lusaka', GBE: 'Gaborone',
  JFK: 'New York', EWR: 'New York', NYC: 'New York', BOS: 'Boston', IAD: 'Washington',
  ORD: 'Chicago', ATL: 'Atlanta', MIA: 'Miami', DFW: 'Dallas', IAH: 'Houston',
  LAX: 'Los Angeles', SFO: 'San Francisco', SEA: 'Seattle', DEN: 'Denver',
  YYZ: 'Toronto', YUL: 'Montreal', YVR: 'Vancouver', MEX: 'Mexico City',
  GRU: 'São Paulo', EZE: 'Buenos Aires', BOG: 'Bogotá', LIM: 'Lima', SCL: 'Santiago',
  DEL: 'Delhi', BOM: 'Mumbai', BLR: 'Bengaluru', MAA: 'Chennai', KHI: 'Karachi',
  LHE: 'Lahore', ISB: 'Islamabad', DAC: 'Dhaka', CMB: 'Colombo', KTM: 'Kathmandu',
  SIN: 'Singapore', KUL: 'Kuala Lumpur', BKK: 'Bangkok', DPS: 'Bali', HAN: 'Hanoi',
  SGN: 'Ho Chi Minh City', MNL: 'Manila', CGK: 'Jakarta', HKG: 'Hong Kong',
  PVG: 'Shanghai', PEK: 'Beijing', ICN: 'Seoul', HND: 'Tokyo', NRT: 'Tokyo',
  SYD: 'Sydney', MEL: 'Melbourne', BNE: 'Brisbane', PER: 'Perth', AKL: 'Auckland',
};

export const useFeaturedDeals = () => {
  const deals = ref<FeaturedDeal[]>([]);
  const loading = ref(false);
  const error = ref('');
  const lastFoundAt = ref<string | null>(null);

  const fetchFeaturedDeals = async (
    origin = 'LOS',
    tripType: 'all' | 'round-trip' | 'one-way' = 'all',
    limit = 8,
  ) => {
    loading.value = true;
    error.value = '';
    try {
      // Real supplier offers (Duffel) for the visitor's home airport. The old
      // featured endpoint returned hardcoded baseline fares, which is not
      // something we want on the landing page.
      const apiTripType = tripType === 'all' ? 'round-trip' : tripType;
      const res: any = await flightsApi.getLiveDeals(origin, apiTripType);
      const payload = res?.data?.data ?? res?.data ?? [];
      const list = Array.isArray(payload) ? payload : [];
      deals.value = list.map((offer: any) => {
        const departing = offer.departureTime || offer.itineraries?.[0]?.departureTime || offer.departureDate || '';
        const returning = offer.itineraries?.[1]?.departureTime || offer.returnDate || '';
        return {
          origin: offer.origin,
          destination: offer.destination,
          city: CITY_NAMES[String(offer.destination || '').toUpperCase()] || offer.destination,
          price: Number(offer.priceWithCommission ?? offer.price ?? 0),
          currency: offer.currency || 'USD',
          airline: offer.airline || 'Airline',
          airlineLogo: offer.airlineLogo,
          departureDate: String(departing).slice(0, 10),
          returnDate: returning ? String(returning).slice(0, 10) : undefined,
          provider: offer.provider || 'duffel',
          offerId: offer.offerId,
          lastFoundAt: new Date().toISOString(),
        };
      }).filter((d: any) => d.destination && Number(d.price) > 0);
      lastFoundAt.value = new Date().toISOString();
      return deals.value;
    } catch (e: any) {
      error.value = e?.data?.message || e?.message || 'Could not load deals';
      deals.value = [];
      return [];
    } finally {
      loading.value = false;
    }
  };

  return { deals, loading, error, lastFoundAt, fetchFeaturedDeals };
};
