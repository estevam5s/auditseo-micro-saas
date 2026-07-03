import { PLANS } from "@/lib/plans";
import { Check, X } from "lucide-react";

export const dynamic = "force-dynamic";

const ROWS: [string, (p: (typeof PLANS)[number]) => any][] = [
  ["Domínios", (p) => p.limits.domains === -1 ? "∞" : p.limits.domains],
  ["Páginas/auditoria", (p) => p.limits.pagesPerAudit],
  ["Auditorias/mês", (p) => p.limits.auditsPerMonth === -1 ? "∞" : p.limits.auditsPerMonth],
  ["Relatório PDF", (p) => p.limits.pdf],
  ["White-label", (p) => p.limits.whiteLabel],
  ["Agendamento", (p) => p.limits.scheduled],
  ["API/webhooks", (p) => p.limits.apiAccess],
  ["Histórico (dias)", (p) => p.limits.historyDays === -1 ? "∞" : p.limits.historyDays],
  ["Suporte", (p) => p.limits.support],
];

export default function AdminPermissions() {
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Permissões por plano</h1>
      <p className="mb-6 text-sm text-mut">Matriz de recursos liberados por plano (gating).</p>
      <div className="glass overflow-x-auto rounded-2xl">
        <table className="w-full text-sm">
          <thead><tr className="border-b border-bd text-left text-xs uppercase text-mut">
            <th className="px-4 py-3">Recurso</th>
            {PLANS.map((p) => <th key={p.slug} className="px-4 py-3 text-center">{p.name}</th>)}
          </tr></thead>
          <tbody className="divide-y divide-bd">
            {ROWS.map(([label, fn]) => (
              <tr key={label}>
                <td className="px-4 py-3 text-mut">{label}</td>
                {PLANS.map((p) => {
                  const v = fn(p);
                  return <td key={p.slug} className="px-4 py-3 text-center">
                    {typeof v === "boolean" ? (v ? <Check className="mx-auto h-4 w-4 text-good" /> : <X className="mx-auto h-4 w-4 text-mut/40" />) : <span className="font-medium">{v}</span>}
                  </td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
