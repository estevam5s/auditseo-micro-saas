"use client";
import { useEffect, useState } from "react";
const LOGOS = [["logo_site_px", "Logo do site"], ["logo_login_px", "Logo de login"], ["logo_dashboard_px", "Logo do dashboard"], ["logo_admin_px", "Logo do admin"], ["logo_stripe_px", "Logo Stripe"], ["favicon_px", "Favicon"]] as const;
const INFO = [["company_name", "Nome da empresa"], ["company_email", "E-mail"], ["company_phone", "Telefone"], ["company_address", "Endereço"], ["company_cnpj", "CNPJ"]] as const;
export default function MarcaPage() {
  const [form, setForm] = useState<Record<string, any>>({});
  const [state, setState] = useState<"loading" | "ok" | "denied">("loading");
  const [saving, setSaving] = useState(false); const [msg, setMsg] = useState("");
  useEffect(() => { (async () => { const r = await fetch("/api/admin/brand", { cache: "no-store" }); if (!r.ok) { setState("denied"); return; } const j = await r.json(); setForm(j.settings || {}); setState("ok"); })(); }, []);
  const save = async () => { setSaving(true); setMsg(""); const r = await fetch("/api/admin/brand", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }); setSaving(false); setMsg(r.ok ? "Salvo ✓" : "Erro ao salvar"); };
  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));
  if (state === "loading") return <div className="p-6 text-zinc-400">Carregando…</div>;
  if (state === "denied") return <div className="p-6 text-zinc-400">Acesso restrito ao administrador.</div>;
  return (
    <div className="mx-auto max-w-3xl p-6 text-zinc-200">
      <h1 className="text-2xl font-bold text-white">Personalização da marca</h1>
      <p className="mt-1 text-sm text-zinc-400">Ajuste os tamanhos das logos e as informações institucionais do site.</p>
      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Tamanhos das logos (px)</h2>
      <div className="grid gap-4 sm:grid-cols-2">{LOGOS.map(([k, l]) => (
        <label key={k} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/40 p-4"><span className="text-sm font-medium">{l}</span><input type="number" min={8} max={512} value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} className="w-20 rounded-lg border border-zinc-700 bg-black px-2 py-1 text-right text-sm text-white" /></label>
      ))}</div>
      <h2 className="mt-8 mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">Informações institucionais</h2>
      <div className="grid gap-4 sm:grid-cols-2">{INFO.map(([k, l]) => (
        <label key={k} className="flex flex-col gap-1"><span className="text-xs font-medium text-zinc-500">{l}</span><input type="text" value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} className="rounded-lg border border-zinc-800 bg-zinc-950/40 px-3 py-2 text-sm text-white" /></label>
      ))}</div>
      <div className="mt-8 flex items-center gap-3"><button onClick={save} disabled={saving} className="rounded-lg bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">{saving ? "Salvando…" : "Salvar alterações"}</button>{msg && <span className="text-sm text-zinc-400">{msg}</span>}</div>
    </div>
  );
}
