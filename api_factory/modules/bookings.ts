import { GATEWAY_ENDPOINT, GATEWAY_ENDPOINT_WITH_AUTH } from "../axios.config";

export const bookingsApi = {
    create(data: any) {
        return GATEWAY_ENDPOINT_WITH_AUTH.post("/bookings", data);
    },
    getMyBookings(params: any) {
        return GATEWAY_ENDPOINT_WITH_AUTH.get("/bookings", { params });
    },
    getByPnr(pnr: string) {
        return GATEWAY_ENDPOINT.get(`/bookings/reference/${pnr}`);
    },
    getByOrder(orderId: string) {
        return GATEWAY_ENDPOINT.get(`/bookings/order/${orderId}`);
    },
    downloadReceipt(pnr: string) {
        return GATEWAY_ENDPOINT.get(`/bookings/reference/${pnr}/receipt`, { responseType: 'blob' });
    },
    getReceiptHtmlUrl(pnr: string) {
        return `/api/v1/bookings/reference/${pnr}/receipt/html`;
    },
    getById(id: string) {
        return GATEWAY_ENDPOINT_WITH_AUTH.get(`/bookings/${id}`);
    },
    cancel(id: string, data: { reason: string }) {
        return GATEWAY_ENDPOINT_WITH_AUTH.patch(`/bookings/${id}/cancel`, data);
    },
    getStats(tenantId?: string) {
        return GATEWAY_ENDPOINT_WITH_AUTH.get("/bookings/stats", { params: { tenantId } });
    },
    emailCapture(data: { email: string; firstName: string; destination: string; checkoutUrl: string; tenantId?: string }) {
        return GATEWAY_ENDPOINT_WITH_AUTH.post("/bookings/email-capture", data);
    },
    manageBooking(data: { pnr: string; email: string }) {
        return GATEWAY_ENDPOINT_WITH_AUTH.post("/bookings/manage", data);
    }
};
