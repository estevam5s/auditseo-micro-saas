"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Plus, Trash2, Radar, Clock } from "lucide-react";
import { scoreColor } from "@/lib/format";

export function DomainsClient({ domains, canSchedule }: { domains: any[]; canSchedule: boolean }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function act(action: string, payload: any) {
    setBusy(true); setError("");
    const r = await fetch("/api/domains", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(j.error || "erro"); return false; }
    router.refresh();
    return true;
  }

  async function auditNow(d: any) {
    setBusy(true);
    const r = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: d.url, domainId: d.id }) });
    const j = await r.json(); setBusy(false);
    if (r.ok) router.push(`/app/audit/${j.auditId}`); else setError(j.error || "erro");
  }

  return (
    <div>
      <form onSubmit={async (e) => { e.preventDefault(); if (await act("create", { url, label })) { setUrl(""); setLabel(""); } }}
        className="glass mb-5 flex flex-wrap items-end gap-2 rounded-2xl p-4">
        <div className="flex-1">
          <label className="mb-1 block text-xs text-mut">URL do domínio</label>
          <input value={url} onChange={(e) => setUrl(e.target.value)} required placeholder="https://seusite.com.br" className="w-full rounded-xl border border-bd bg-bg2/60 px-4 py-2.5 text-sm outline-none focus:border-acc" />
        </div>
        <div className="w-40">
          <label className="mb-1 block text-xs text-mut">Rótulo (opcional)</label>
          <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Cliente X" className="w-full rounded-xl border border-bd bg-bg2/60 px-4 py-2.5 text-sm outline-none focus:border-acc" />
        </div>
        <button disabled={busy} className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2.5 text-sm font-semibold text-bg"><Plus className="h-4 w-4" /> Adicionar</button>
      </form>
      {error && <div className="mb-4 rounded-xl border border-bad/30 bg-bad/10 p-3 text-sm text-bad">{error}</div>}

      <div className="grid gap-3 sm:grid-cols-2">
        {domains.map((d) => (
          <div key={d.id} className="glass rounded-2xl p-4">
            <div className="flex items-start justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-acc" /><p className="truncate font-medium">{d.label || d.url}</p></div>
                <p className="truncate text-xs text-mut">{d.url}</p>
              </div>
              {d.last_score != null && <span className="grid h-9 w-9 place-items-center rounded-lg text-sm font-bold" style={{ background: scoreColor(d.last_score) + "22", color: scoreColor(d.last_score) }}>{d.last_score}</span>}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button onClick={() => auditNow(d)} disabled={busy} className="flex items-center gap-1.5 rounded-lg bg-acc/10 px-3 py-1.5 text-xs font-semibold text-acc hover:bg-acc/20"><Radar className="h-3.5 w-3.5" /> Auditar</button>
              {canSchedule && (
                <select defaultValue={d.schedule || ""} onChange={(e) => act("schedule", { id: d.id, schedule: e.target.value || null })}
                  className="rounded-lg border border-bd bg-bg2/60 px-2 py-1.5 text-xs outline-none">
                  <option value="">Sem agenda</option><option value="daily">Diária</option><option value="weekly">Semanal</option>
                </select>
              )}
              <button onClick={() => act("delete", { id: d.id })} className="ml-auto text-mut hover:text-bad"><Trash2 className="h-4 w-4" /></button>
            </div>
            {d.last_audit_at && <p className="mt-2 flex items-center gap-1 text-[11px] text-mut"><Clock className="h-3 w-3" /> última: {new Date(d.last_audit_at).toLocaleDateString("pt-BR")}</p>}
          </div>
        ))}
        {!domains.length && <p className="col-span-2 py-10 text-center text-mut">Nenhum domínio ainda. Adicione o primeiro acima.</p>}
      </div>
    </div>
  );
}
