import { GATEWAY_ENDPOINT } from "../axios.config";

export const dealOptionsApi = {
  getPublic(group?: string) {
    return GATEWAY_ENDPOINT.get("/deal-options", { params: group ? { group } : {} });
  },
};
