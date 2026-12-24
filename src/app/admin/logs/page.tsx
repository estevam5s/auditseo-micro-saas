import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminLogs() {
  const admin = createAdminClient();
  const { data: logs } = await admin.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(200);
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Logs & auditoria</h1>
      <p className="mb-6 text-sm text-mut">Ações administrativas registradas.</p>
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-bd text-left text-xs uppercase text-mut"><th className="px-4 py-3">Quando</th><th className="px-4 py-3">Ação</th><th className="px-4 py-3">Alvo</th><th className="px-4 py-3">Detalhe</th></tr></thead>
          <tbody className="divide-y divide-bd">
            {(logs || []).map((l: any) => (
              <tr key={l.id}><td className="px-4 py-3 text-mut">{new Date(l.created_at).toLocaleString("pt-BR")}</td><td className="px-4 py-3 font-medium">{l.action}</td><td className="px-4 py-3 text-mut">{String(l.target || "").slice(0, 12)}</td><td className="px-4 py-3 font-mono text-xs text-mut">{JSON.stringify(l.detail || {})}</td></tr>
            ))}
            {!logs?.length && <tr><td colSpan={4} className="px-4 py-10 text-center text-mut">Nenhum log ainda.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
