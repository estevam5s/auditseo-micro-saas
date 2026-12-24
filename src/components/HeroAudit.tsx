"use client";
import { useState } from "react";
import { Search, Loader2, ArrowRight, Lock, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { scoreColor, scoreGrade } from "@/lib/format";
import Link from "next/link";

export function HeroAudit({ variant = "hero" }: { variant?: "hero" | "panel" } = {}) {
  const panel = variant === "panel";
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [res, setRes] = useState<any>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true); setError(""); setRes(null);
    try {
      const r = await fetch("/api/preview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const j = await r.json();
      if (!r.ok) setError(j.error || "erro"); else setRes(j);
    } catch { setError("falha de rede"); }
    finally { setLoading(false); }
  }

  return (
    <div className={panel ? "w-full" : "mx-auto w-full max-w-2xl"}>
      {panel ? (
        <form onSubmit={run} className="space-y-4">
          <label className="sr-only" htmlFor="audit-url">Endereço do site</label>
          <input id="audit-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Endereço do site (ex.: seusite.com.br)*" className="sc-field" />
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 bg-[#F04A16] px-5 py-4 font-[Poppins] text-[14px] font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#d63c0c] disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Gerar relatório grátis <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="text-[14px] text-[#8A8A8A]">*Resultado na hora, sem cadastro e sem cartão.</p>
        </form>
      ) : (
      <form onSubmit={run} className="glass-strong flex items-center gap-2 rounded-2xl p-2 shadow-2xl">
        <Search className="ml-3 h-5 w-5 shrink-0 text-mut" />
        <input
          value={url} onChange={(e) => setUrl(e.target.value)}
          placeholder="Digite a URL do seu site (ex.: seusite.com.br)"
          className="w-full bg-transparent px-1 py-3 text-sm outline-none placeholder:text-mut"
        />
        <button disabled={loading} className="flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-acc to-acc2 px-5 py-3 text-sm font-bold text-bg hover:opacity-90 disabled:opacity-60">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Auditar grátis <ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>
      )}
      {!panel && <p className="mt-2 text-center text-xs text-mut">Auditoria instantânea · sem cartão · 20 categorias de análise</p>}

      {error && <div className="mt-4 rounded-xl border border-bad/30 bg-bad/10 p-3 text-center text-sm text-bad">{error}</div>}

      {res && (
        <div className={panel ? "mt-6 bg-[#1F2537] p-5 text-left text-white" : "glass mt-6 rounded-2xl p-6 text-left"}>
          <div className="flex items-center gap-5">
            <div className="relative grid h-24 w-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${scoreColor(res.overallScore)} ${res.overallScore * 3.6}deg, rgba(148,163,184,0.15) 0deg)` }}>
              <div className={`grid h-[76px] w-[76px] place-items-center rounded-full ${panel ? "bg-[#1F2537]" : "bg-bg2"}`}>
                <div className="text-center">
                  <div className="text-2xl font-extrabold" style={{ color: scoreColor(res.overallScore) }}>{res.overallScore}</div>
                  <div className="text-[10px] text-mut">nota {scoreGrade(res.overallScore)}</div>
                </div>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{res.url}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="flex items-center gap-1 rounded-md bg-good/15 px-2 py-1 text-good"><CheckCircle2 className="h-3.5 w-3.5" /> {res.counts.pass} OK</span>
                <span className="flex items-center gap-1 rounded-md bg-warn/15 px-2 py-1 text-warn"><AlertTriangle className="h-3.5 w-3.5" /> {res.counts.warn} avisos</span>
                <span className="flex items-center gap-1 rounded-md bg-bad/15 px-2 py-1 text-bad"><XCircle className="h-3.5 w-3.5" /> {res.counts.fail} falhas</span>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {res.topIssues.map((i: any, k: number) => (
              <div key={k} className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm">
                {i.status === "fail" ? <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-bad" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warn" />}
                <div><span className="font-medium">{i.name}:</span> <span className="text-mut">{i.message}</span></div>
              </div>
            ))}
          </div>

          <Link href={`/login?next=${encodeURIComponent("/app?url=" + res.url)}`} className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-acc/40 bg-acc/10 px-3 py-3 text-center text-sm font-semibold text-acc hover:bg-acc/20">
            <Lock className="h-4 w-4" /> Entre para ver o relatório completo (20 categorias, links quebrados e PDF)
          </Link>
        </div>
      )}
    </div>
  );
}
