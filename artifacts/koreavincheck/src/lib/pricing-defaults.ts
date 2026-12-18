/** Mirrors server defaults — used for loading fallbacks before `/api/payments/current-pricing` responds. */
export const DEFAULT_PRICING = {
  basePrice: 24.99,
  discountPrice: 13.99,
  currency: "EUR" as const,
  discountEnabled: true,
};
