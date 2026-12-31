import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { AVISO_PAGAMENTO, registrarAceite } from "@/lib/aceite-servidor";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://seo-micro-saas.vercel.app";
const TRIAL_DAYS = Number(process.env.TRIAL_DAYS || 7);

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { plan_slug, cycle, aceite } = await req.json().catch(() => ({}));
  if (aceite !== true) return NextResponse.json({ error: "Aceite os termos para continuar." }, { status: 400 });
  if (!plan_slug) return NextResponse.json({ error: "plan_slug obrigatório" }, { status: 400 });

  const admin = createAdminClient();
  const { data: plan } = await admin.from("plans").select("*").eq("slug", plan_slug).maybeSingle();
  if (!plan) return NextResponse.json({ error: "plano inválido" }, { status: 400 });

  const isLifetime = plan.billing_type === "lifetime";
  const priceId = isLifetime
    ? plan.stripe_price_lifetime
    : cycle === "yearly" ? plan.stripe_price_yearly : plan.stripe_price_monthly;
  if (!priceId) return NextResponse.json({ error: "preço não configurado" }, { status: 400 });

  const mode = isLifetime ? "payment" : "subscription";
  await registrarAceite(admin, user, `assinatura:${plan_slug}`);
  const session = await stripe.checkout.sessions.create({
    custom_text: { submit: { message: isLifetime ? AVISO_PAGAMENTO.unico : AVISO_PAGAMENTO.assinatura } },
    mode,
    line_items: [{ price: priceId, quantity: 1 }],
    customer_email: user.email || undefined,
    success_url: `${SITE}/app/billing?ok=1`,
    cancel_url: `${SITE}/app/billing?canceled=1`,
    metadata: { app: "auditseo", user_id: user.id, plan_slug },
    subscription_data: mode === "subscription"
      ? { trial_period_days: TRIAL_DAYS, metadata: { user_id: user.id, plan_slug, app: "auditseo" } }
      : undefined,
  });

  return NextResponse.json({ url: session.url });
}
