import { getMetrics, money } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/server";
import { PLANS } from "@/lib/plans";
import { DollarSign, TrendingUp, Users, Zap, Globe, RefreshCw } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const m = await getMetrics();
  const admin = createAdminClient();
  const { data: recent } = await admin.from("audits").select("target_url, overall_score, created_at").order("created_at", { ascending: false }).limit(6);
  const maxPlan = Math.max(1, ...Object.values(m.byPlan));

  const kpis = [
    { label: "MRR", value: money(m.mrr), sub: "receita recorrente/mês", icon: DollarSign, accent: true },
    { label: "ARR", value: money(m.arr), sub: "receita anualizada", icon: TrendingUp },
    { label: "ARPU", value: money(m.arpu), sub: "receita média/assinante", icon: TrendingUp },
    { label: "LTV", value: money(m.ltv), sub: "valor do tempo de vida", icon: TrendingUp },
  ];
  const kpis2 = [
    { label: "Usuários", value: m.users, sub: `${m.trialing} em trial`, icon: Users },
    { label: "Assinantes ativos", value: m.activeSubs, sub: `${m.canceled} cancelados`, icon: Zap },
    { label: "Domínios", value: m.domains, sub: "monitorados", icon: Globe },
    { label: "Auditorias", value: m.audits, sub: `churn ${m.churn.toFixed(1)}%`, icon: RefreshCw },
  ];

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Dashboard</h1>
      <p className="mb-6 text-sm text-mut">Indicadores estratégicos do AuditSEO.</p>

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="glass rounded-2xl p-4">
            <div className="flex items-center gap-2 text-mut"><k.icon className="h-4 w-4" /><span className="text-xs">{k.label}</span></div>
            <p className={`mt-1 text-2xl font-bold ${k.accent ? "text-good" : ""}`}>{k.value}</p>
            <p className="text-xs text-mut">{k.sub}</p>
          </div>
        ))}
      </div>
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis2.map((k) => (
          <div key={k.label} className="glass rounded-2xl p-4">
            <div className="flex items-center gap-2 text-mut"><k.icon className="h-4 w-4" /><span className="text-xs">{k.label}</span></div>
            <p className="mt-1 text-2xl font-bold">{k.value}</p>
            <p className="text-xs text-mut">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h2 className="mb-4 font-semibold">Distribuição por plano</h2>
          <div className="space-y-3">
            {PLANS.map((p) => (
              <div key={p.slug} className="flex items-center gap-3 text-sm">
                <span className="w-24 text-mut">{p.name}</span>
                <div className="h-2 flex-1 rounded-full bg-card"><div className="h-full rounded-full bg-gradient-to-r from-acc to-acc2" style={{ width: ((m.byPlan[p.slug] || 0) / maxPlan) * 100 + "%" }} /></div>
                <span className="w-8 text-right font-semibold">{m.byPlan[p.slug] || 0}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="glass rounded-2xl p-5">
          <h2 className="mb-4 font-semibold">Auditorias recentes (global)</h2>
          {recent && recent.length ? (
            <div className="space-y-2 text-sm">
              {recent.map((r: any, i: number) => (
                <div key={i} className="flex items-center justify-between border-b border-bd py-1.5">
                  <span className="truncate text-mut">{r.target_url}</span>
                  <span className="font-semibold">{r.overall_score ?? "—"}</span>
                </div>
              ))}
            </div>
          ) : <p className="py-8 text-center text-mut">Nenhuma auditoria.</p>}
        </div>
      </div>
    </div>
  );
}
