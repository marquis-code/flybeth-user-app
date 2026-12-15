import { GATEWAY_ENDPOINT } from "../axios.config";

export const promotionsApi = {
  getPublic(placement?: string) {
    return GATEWAY_ENDPOINT.get("/promotions", { params: placement ? { placement } : {} });
  },
};
