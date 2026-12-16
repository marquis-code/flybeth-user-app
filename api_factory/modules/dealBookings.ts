import { GATEWAY_ENDPOINT } from "../axios.config";

export const dealBookingsApi = {
  create(payload: any) {
    return GATEWAY_ENDPOINT.post("/deal-bookings", payload);
  },
  applyPromo(payload: any) {
    return GATEWAY_ENDPOINT.post("/deal-bookings/promo", payload);
  },
  verify(reference: string) {
    return GATEWAY_ENDPOINT.post("/deal-bookings/verify", { reference });
  },
  status(reference: string) {
    return GATEWAY_ENDPOINT.get(`/deal-bookings/status/${reference}`);
  },
};
