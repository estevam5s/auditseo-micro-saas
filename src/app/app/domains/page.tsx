import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { DomainsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function DomainsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("plan_slug, role, trial_ends_at").eq("id", user!.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("status, plan_slug").eq("user_id", user!.id).order("updated_at", { ascending: false }).maybeSingle();
  const plan = resolveAccess(profile, sub).plan;
  const { data: domains } = await supabase.from("domains").select("*").eq("user_id", user!.id).order("created_at", { ascending: false });
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Domínios monitorados</h1>
      <p className="mb-6 text-sm text-mut">
        {plan.limits.domains === -1 ? "Domínios ilimitados" : `${(domains || []).length} / ${plan.limits.domains} domínios`} no plano {plan.name}.
        {plan.limits.scheduled && " Agende auditorias automáticas (crawling programado)."}
      </p>
      <DomainsClient domains={domains || []} canSchedule={plan.limits.scheduled} />
    </div>
  );
}
