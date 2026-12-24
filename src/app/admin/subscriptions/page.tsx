import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminSubs() {
  const admin = createAdminClient();
  const { data: subs } = await admin.from("subscriptions").select("*, profiles(email)").order("updated_at", { ascending: false }).limit(200);
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Assinaturas</h1>
      <p className="mb-6 text-sm text-mut">Todas as assinaturas do sistema.</p>
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-bd text-left text-xs uppercase text-mut"><th className="px-4 py-3">Usuário</th><th className="px-4 py-3">Plano</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Renova</th></tr></thead>
          <tbody className="divide-y divide-bd">
            {(subs || []).map((s: any) => (
              <tr key={s.id}><td className="px-4 py-3">{s.profiles?.email || s.user_id?.slice(0, 8)}</td><td className="px-4 py-3 capitalize">{s.plan_slug}</td><td className="px-4 py-3"><span className="rounded-full bg-card px-2 py-0.5 text-xs">{s.status}</span></td><td className="px-4 py-3 text-mut">{s.current_period_end ? new Date(s.current_period_end).toLocaleDateString("pt-BR") : "—"}</td></tr>
            ))}
            {!subs?.length && <tr><td colSpan={4} className="px-4 py-10 text-center text-mut">Nenhuma assinatura.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
