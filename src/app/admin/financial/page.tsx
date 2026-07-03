import { getMetrics, money } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/server";
import { FinancialClient } from "./client";

export const dynamic = "force-dynamic";

export default async function AdminFinancial() {
  const m = await getMetrics();
  const admin = createAdminClient();
  const { data: expenses } = await admin.from("expenses").select("*").order("created_at", { ascending: false });
  const totalExp = (expenses || []).reduce((a: number, e: any) => a + Number(e.amount || 0), 0);
  const profit = m.mrr - totalExp;
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Financeiro</h1>
      <p className="mb-6 text-sm text-mut">Receita, despesas e lucro estimado.</p>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="glass rounded-2xl p-4"><p className="text-xs text-mut">MRR</p><p className="mt-1 text-2xl font-bold text-good">{money(m.mrr)}</p></div>
        <div className="glass rounded-2xl p-4"><p className="text-xs text-mut">Despesas/mês</p><p className="mt-1 text-2xl font-bold text-bad">{money(totalExp)}</p></div>
        <div className="glass rounded-2xl p-4"><p className="text-xs text-mut">Lucro estimado</p><p className="mt-1 text-2xl font-bold" style={{ color: profit >= 0 ? "#34d399" : "#f87171" }}>{money(profit)}</p></div>
      </div>
      <FinancialClient expenses={expenses || []} />
    </div>
  );
}
