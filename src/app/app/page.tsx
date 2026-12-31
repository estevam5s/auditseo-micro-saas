import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { ScoreRing } from "@/components/ui";
import { scoreColor } from "@/lib/format";
import { Radar, Globe, Gauge, ArrowRight, TrendingUp } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function Overview() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("plan_slug, full_name, role, trial_ends_at").eq("id", user!.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("status, plan_slug").eq("user_id", user!.id).order("updated_at", { ascending: false }).maybeSingle();
  const access = resolveAccess(profile, sub);
  const plan = access.plan;

  const period = new Date().toISOString().slice(0, 7);
  const { data: usage } = await supabase.from("usage_counters").select("audits").eq("user_id", user!.id).eq("period", period).maybeSingle();
  const { data: audits } = await supabase.from("audits").select("id, target_url, overall_score, grade, status, created_at").eq("user_id", user!.id).order("created_at", { ascending: false }).limit(6);
  const { count: domainCount } = await supabase.from("domains").select("*", { count: "exact", head: true }).eq("user_id", user!.id);

  const auditsUsed = usage?.audits || 0;
  const limit = plan.limits.auditsPerMonth;
  const avg = audits && audits.length ? Math.round(audits.filter((a) => a.overall_score != null).reduce((s, a) => s + (a.overall_score || 0), 0) / Math.max(1, audits.filter((a) => a.overall_score != null).length)) : 0;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Olá, {profile?.full_name?.split(" ")[0] || "auditor"} 👋</h1>
          <p className="text-sm text-mut">Sua central de auditoria SEO.</p>
        </div>
        <Link href="/app/audit" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2.5 text-sm font-semibold text-bg">
          <Radar className="h-4 w-4" /> Nova auditoria
        </Link>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-4">
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 text-mut"><Gauge className="h-4 w-4" /><span className="text-xs">SEO Score médio</span></div>
          <p className="mt-1 text-2xl font-bold" style={{ color: scoreColor(avg) }}>{avg || "—"}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 text-mut"><TrendingUp className="h-4 w-4" /><span className="text-xs">Auditorias no mês</span></div>
          <p className="mt-1 text-2xl font-bold">{auditsUsed}{limit !== -1 && <span className="text-base font-normal text-mut"> / {limit}</span>}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 text-mut"><Globe className="h-4 w-4" /><span className="text-xs">Domínios</span></div>
          <p className="mt-1 text-2xl font-bold">{domainCount || 0}{plan.limits.domains !== -1 && <span className="text-base font-normal text-mut"> / {plan.limits.domains}</span>}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-2 text-mut"><span className="text-xs">Plano atual</span></div>
          <p className="mt-1 text-2xl font-bold text-acc">{plan.name}</p>
        </div>
      </div>

      <div className="glass rounded-2xl">
        <div className="flex items-center justify-between border-b border-bd px-5 py-3">
          <h2 className="font-semibold">Auditorias recentes</h2>
          <Link href="/app/domains" className="text-xs text-acc hover:underline">Gerenciar domínios →</Link>
        </div>
        {audits && audits.length ? (
          <div className="divide-y divide-bd">
            {audits.map((a) => (
              <Link key={a.id} href={`/app/audit/${a.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-card">
                <div className="min-w-0">
                  <p className="truncate font-medium">{a.target_url}</p>
                  <p className="text-xs text-mut">{new Date(a.created_at).toLocaleString("pt-BR")} · {a.status}</p>
                </div>
                <div className="flex items-center gap-4">
                  {a.overall_score != null && (
                    <span className="grid h-9 w-9 place-items-center rounded-lg text-sm font-bold" style={{ background: scoreColor(a.overall_score) + "22", color: scoreColor(a.overall_score) }}>{a.overall_score}</span>
                  )}
                  <ArrowRight className="h-4 w-4 text-mut" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <Radar className="mx-auto mb-3 h-8 w-8 text-mut" />
            <p className="text-mut">Nenhuma auditoria ainda.</p>
            <Link href="/app/audit" className="mt-3 inline-block rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2 text-sm font-semibold text-bg">Rodar minha primeira auditoria</Link>
          </div>
        )}
      </div>
    </div>
  );
}
