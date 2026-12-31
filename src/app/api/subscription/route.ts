import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Gestão de assinatura: cancelar/reativar/cancelar conta (feedback)/reembolso ≤7d.
export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { action, reason, comment } = await req.json().catch(() => ({}));
  const admin = createAdminClient();
  const { data: sub } = await admin.from("subscriptions").select("*").eq("user_id", user.id).order("updated_at", { ascending: false }).maybeSingle();

  try {
    switch (action) {
      case "cancel": {
        if (!sub?.stripe_subscription_id) return NextResponse.json({ error: "sem assinatura" }, { status: 400 });
        await stripe.subscriptions.update(sub.stripe_subscription_id, { cancel_at_period_end: true });
        await admin.from("subscriptions").update({ cancel_at_period_end: true }).eq("id", sub.id);
        return NextResponse.json({ ok: true });
      }
      case "reactivate": {
        if (!sub?.stripe_subscription_id) return NextResponse.json({ error: "sem assinatura" }, { status: 400 });
        await stripe.subscriptions.update(sub.stripe_subscription_id, { cancel_at_period_end: false });
        await admin.from("subscriptions").update({ cancel_at_period_end: false }).eq("id", sub.id);
        return NextResponse.json({ ok: true });
      }
      case "refund": {
        // reembolso em até 7 dias da última cobrança
        if (!sub?.stripe_customer_id) return NextResponse.json({ error: "sem cobrança" }, { status: 400 });
        const charges = await stripe.charges.list({ customer: sub.stripe_customer_id, limit: 1 });
        const charge = charges.data[0];
        if (!charge) return NextResponse.json({ error: "sem cobrança encontrada" }, { status: 400 });
        const days = (Date.now() - charge.created * 1000) / 86400000;
        if (days > 7) return NextResponse.json({ error: "Prazo de reembolso (7 dias) expirado." }, { status: 400 });
        await stripe.refunds.create({ charge: charge.id });
        if (sub.stripe_subscription_id && !sub.stripe_subscription_id.startsWith("lifetime_"))
          await stripe.subscriptions.cancel(sub.stripe_subscription_id).catch(() => {});
        await admin.from("profiles").update({ plan_slug: "inicial" }).eq("id", user.id);
        await admin.from("subscriptions").update({ status: "canceled" }).eq("id", sub.id);
        return NextResponse.json({ ok: true, refunded: charge.amount / 100 });
      }
      case "cancel_account": {
        // grava feedback e cancela
        await admin.from("cancellation_feedback").insert({ user_id: user.id, reason, comment }).select().maybeSingle();
        if (sub?.stripe_subscription_id && !sub.stripe_subscription_id.startsWith("lifetime_"))
          await stripe.subscriptions.update(sub.stripe_subscription_id, { cancel_at_period_end: true }).catch(() => {});
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json({ error: "ação inválida" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "erro" }, { status: 500 });
  }
}
