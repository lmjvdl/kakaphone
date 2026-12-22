import "server-only";

import { apiGet } from "@/lib/api/server";
import { paymentGatewaysSchema, type PaymentGatewayOption } from "@/features/checkout/schemas";

/** Gateways customers can pick; only decorates the footer, so a failure must never break the page. */
export const getPaymentGateways = (): Promise<PaymentGatewayOption[]> => apiGet("/payments/gateways/", paymentGatewaysSchema).catch(() => []);
