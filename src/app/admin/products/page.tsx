import { createAdminClient } from "@/lib/supabase/server";
import { money } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  const admin = createAdminClient();
  const { data: plans } = await admin.from("plans").select("*").order("sort_order");
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Produtos (planos)</h1>
      <p className="mb-6 text-sm text-mut">Planos e price IDs do Stripe semeados no banco.</p>
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-bd text-left text-xs uppercase text-mut"><th className="px-4 py-3">Plano</th><th className="px-4 py-3">Mensal</th><th className="px-4 py-3">Anual</th><th className="px-4 py-3">Vitalício</th><th className="px-4 py-3">Price mensal</th></tr></thead>
          <tbody className="divide-y divide-bd">
            {(plans || []).map((p: any) => (
              <tr key={p.slug}>
                <td className="px-4 py-3 font-medium">{p.name}{p.highlight && <span className="ml-2 rounded bg-acc/15 px-1.5 py-0.5 text-[10px] text-acc">destaque</span>}</td>
                <td className="px-4 py-3">{money(Number(p.monthly_price))}</td>
                <td className="px-4 py-3">{money(Number(p.yearly_price))}</td>
                <td className="px-4 py-3">{Number(p.lifetime_price) ? money(Number(p.lifetime_price)) : "—"}</td>
                <td className="px-4 py-3 font-mono text-xs text-mut">{p.stripe_price_monthly?.slice(0, 20) || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
