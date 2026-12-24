import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";
import { notifyWelcome, notifyCancellation, notifyDunning } from "@/lib/notify-email";

export const dynamic = "force-dynamic";

async function emailForUser(admin: any, uid?: string | null): Promise<string | null> {
  if (!uid) return null;
  try { const { data: u } = await admin.auth.admin.getUserById(uid); return u?.user?.email ?? null; } catch { return null; }
}
async function emailForSub(admin: any, subId?: string | null): Promise<string | null> {
  if (!subId) return null;
  const { data } = await admin.from("subscriptions").select("user_id").eq("stripe_subscription_id", subId).maybeSingle();
  return emailForUser(admin, data?.user_id);
}
export const runtime = "nodejs";

const WHSEC = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature") || "";
  let event: any;
  try {
    event = stripe.webhooks.constructEvent(body, sig, WHSEC);
  } catch (e) {
    return NextResponse.json({ error: "assinatura inválida" }, { status: 400 });
  }

  const admin = createAdminClient();

  // idempotência
  const { data: seen } = await admin.from("payment_events").select("id").eq("id", event.id).maybeSingle();
  if (seen) return NextResponse.json({ received: true, dup: true });
  await admin.from("payment_events").insert({ id: event.id, type: event.type, payload: event.data?.object ?? {} }).select().maybeSingle();

  async function setPlan(userId: string, slug: string, status: string, extra: Record<string, any> = {}) {
    await admin.from("profiles").update({ plan_slug: slug }).eq("id", userId);
    await admin.from("subscriptions").upsert(
      { user_id: userId, plan_slug: slug, status, updated_at: new Date().toISOString(), ...extra },
      { onConflict: "stripe_subscription_id" }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object;
        const userId = s.metadata?.user_id;
        const slug = s.metadata?.plan_slug;
        if (userId && slug) {
          if (s.mode === "payment") {
            // vitalício / crédito
            await admin.from("profiles").update({ plan_slug: slug }).eq("id", userId);
            await admin.from("subscriptions").upsert(
              { user_id: userId, plan_slug: slug, status: "active", stripe_subscription_id: `lifetime_${userId}`, updated_at: new Date().toISOString() },
              { onConflict: "stripe_subscription_id" }
            );
          } else if (s.subscription) {
            await setPlan(userId, slug, "trialing", { stripe_subscription_id: s.subscription, stripe_customer_id: s.customer });
          }
          const to = await emailForUser(admin, userId); if (to) void notifyWelcome(to);
        }
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object;
        if (inv.subscription) { await admin.from("subscriptions").update({ status: "past_due" }).eq("stripe_subscription_id", inv.subscription); const to = await emailForSub(admin, inv.subscription); if (to) void notifyDunning(to); }
        break;
      }
      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const sub = event.data.object;
        const userId = sub.metadata?.user_id;
        const slug = sub.metadata?.plan_slug || (await admin.from("subscriptions").select("plan_slug").eq("stripe_subscription_id", sub.id).maybeSingle()).data?.plan_slug;
        if (userId && slug) {
          await setPlan(userId, slug, sub.status, {
            stripe_subscription_id: sub.id, stripe_customer_id: sub.customer,
            current_period_end: sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null,
            cancel_at_period_end: sub.cancel_at_period_end,
            trial_end: sub.trial_end ? new Date(sub.trial_end * 1000).toISOString() : null,
          });
        }
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const row = await admin.from("subscriptions").select("user_id").eq("stripe_subscription_id", sub.id).maybeSingle();
        if (row.data?.user_id) {
          await admin.from("profiles").update({ plan_slug: "inicial" }).eq("id", row.data.user_id);
          await admin.from("subscriptions").update({ status: "canceled" }).eq("stripe_subscription_id", sub.id);
          const to = await emailForUser(admin, row.data.user_id); if (to) void notifyCancellation(to);
        }
        break;
      }
      case "charge.refunded": {
        // reembolso: rebaixa para inicial
        const ch = event.data.object;
        const cust = ch.customer;
        if (cust) {
          const row = await admin.from("subscriptions").select("user_id").eq("stripe_customer_id", cust).maybeSingle();
          if (row.data?.user_id) await admin.from("profiles").update({ plan_slug: "inicial" }).eq("id", row.data.user_id);
        }
        break;
      }
    }
  } catch (e) {
    return NextResponse.json({ error: "erro ao processar" }, { status: 400 });
  }

  return NextResponse.json({ received: true });
}
