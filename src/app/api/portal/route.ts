import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://seo-micro-saas.vercel.app";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const admin = createAdminClient();
  const { data: sub } = await admin.from("subscriptions").select("stripe_customer_id").eq("user_id", user.id).order("updated_at", { ascending: false }).maybeSingle();
  if (!sub?.stripe_customer_id) return NextResponse.json({ error: "sem assinatura ativa" }, { status: 400 });

  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    return_url: `${SITE}/app/billing`,
  });
  return NextResponse.json({ url: session.url });
}
