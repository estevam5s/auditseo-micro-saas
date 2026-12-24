import Stripe from "stripe";

// Cliente lazy via Proxy — evita instanciar no build do Vercel (sem env em build time).
let _stripe: Stripe | null = null;
function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2025-01-27.acacia" as any });
  }
  return _stripe;
}

export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_t, prop) {
    const s = getStripe();
    // @ts-expect-error dynamic
    const v = s[prop];
    return typeof v === "function" ? v.bind(s) : v;
  },
});
