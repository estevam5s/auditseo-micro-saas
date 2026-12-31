import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { BillingClient } from "./client";

export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("plan_slug, role, trial_ends_at, credits").eq("id", user!.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("*").eq("user_id", user!.id).order("updated_at", { ascending: false }).maybeSingle();
  const access = resolveAccess(profile, sub);
  return (
    <BillingClient
      currentSlug={profile?.plan_slug || "inicial"}
      credits={profile?.credits || 0}
      access={{ active: access.active, trialing: access.trialing, trialEndsAt: access.trialEndsAt ?? null, reason: access.reason ?? null }}
      sub={sub ? { status: sub.status, current_period_end: sub.current_period_end, cancel_at_period_end: sub.cancel_at_period_end } : null}
    />
  );
}
