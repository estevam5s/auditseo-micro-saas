import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { SettingsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("status, plan_slug").eq("user_id", user!.id).order("updated_at", { ascending: false }).maybeSingle();
  const plan = resolveAccess(profile, sub).plan;
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Conta</h1>
      <p className="mb-6 text-sm text-mut">Dados da conta e personalização de relatórios.</p>
      <div className="glass mb-5 rounded-2xl p-5 text-sm">
        <div className="flex justify-between border-b border-bd py-2"><span className="text-mut">E-mail</span><span>{user!.email}</span></div>
        <div className="flex justify-between border-b border-bd py-2"><span className="text-mut">Nome</span><span>{profile?.full_name || "—"}</span></div>
        <div className="flex justify-between py-2"><span className="text-mut">Plano</span><span className="font-semibold text-acc">{plan.name}</span></div>
      </div>
      <SettingsClient
        whiteLabel={plan.limits.whiteLabel}
        wlLogo={profile?.wl_logo_url || ""}
        wlColor={profile?.wl_color || "#22d3ee"}
      />
    </div>
  );
}
