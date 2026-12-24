"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Radar, Loader2, AlertTriangle } from "lucide-react";

export function AuditRunner({ domains }: { domains: { id: string; url: string; label?: string }[] }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [domainId, setDomainId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ msg: string; upgrade?: boolean } | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setLoading(true);
    try {
      const target = url || domains.find((d) => d.id === domainId)?.url || "";
      const r = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: target, domainId: domainId || undefined }) });
      const j = await r.json();
      if (!r.ok) { setError({ msg: j.error || "erro", upgrade: j.upgrade }); return; }
      router.push(`/app/audit/${j.auditId}`);
    } catch { setError({ msg: "falha de rede" }); }
    finally { setLoading(false); }
  }

  return (
    <form onSubmit={run} className="glass max-w-2xl rounded-2xl p-5">
      {domains.length > 0 && (
        <>
          <label className="mb-1 block text-xs font-medium text-mut">Domínio salvo (opcional)</label>
          <select value={domainId} onChange={(e) => { setDomainId(e.target.value); setUrl(""); }}
            className="mb-4 w-full rounded-xl border border-bd bg-bg2/60 px-4 py-3 text-sm outline-none focus:border-acc">
            <option value="">— Auditar uma URL avulsa —</option>
            {domains.map((d) => <option key={d.id} value={d.id}>{d.label || d.url}</option>)}
          </select>
        </>
      )}
      <label className="mb-1 block text-xs font-medium text-mut">URL do site</label>
      <input value={url} onChange={(e) => { setUrl(e.target.value); setDomainId(""); }} placeholder="https://seusite.com.br"
        className="w-full rounded-xl border border-bd bg-bg2/60 px-4 py-3 text-sm outline-none focus:border-acc" />

      <button disabled={loading || (!url && !domainId)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-acc to-acc2 py-3 font-semibold text-bg hover:opacity-90 disabled:opacity-60">
        {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Auditando… (até ~40s)</> : <><Radar className="h-4 w-4" /> Iniciar auditoria</>}
      </button>

      {error && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-bad/30 bg-bad/10 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-bad" />
          <div><p className="text-sm text-bad">{error.msg}</p>{error.upgrade && <a href="/app/billing" className="mt-1 inline-block text-sm font-semibold text-acc hover:underline">Ver planos →</a>}</div>
        </div>
      )}
    </form>
  );
}
