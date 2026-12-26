"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, CreditCard, RotateCcw, XCircle } from "lucide-react";
import { PLANS } from "@/lib/plans";
import { money } from "@/lib/format";
import { pedirAceite } from "@/lib/aceite";
import { MeusDados } from "@/components/meus-dados";

export function BillingClient({ currentSlug, credits, access, sub }: {
  currentSlug: string; credits: number;
  access: { active: boolean; trialing: boolean; trialEndsAt: string | null; reason: string | null };
  sub: { status: string; current_period_end?: string; cancel_at_period_end?: boolean } | null;
}) {
  const router = useRouter();
  const [yearly, setYearly] = useState(false);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  async function checkout(slug: string) {
    const plan = PLANS.find((p) => p.slug === slug)!;
    const cycle = plan.lifetime ? "lifetime" : yearly ? "yearly" : "monthly";
    if (!(await pedirAceite(cycle === "lifetime" ? "unico" : cycle === "yearly" ? "anual" : "mensal"))) return;
    setBusy(slug);
    const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan_slug: slug, cycle, aceite: true }) });
    const j = await r.json(); setBusy("");
    if (j.url) window.location.href = j.url; else setMsg(j.error || "erro");
  }
  async function manage(action: string) {
    setBusy(action);
    const r = await fetch(action === "portal" ? "/api/portal" : "/api/subscription", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
    const j = await r.json(); setBusy("");
    if (action === "portal" && j.url) { window.location.href = j.url; return; }
    if (j.ok) { setMsg(action === "refund" ? `Reembolso solicitado (R$ ${j.refunded}).` : "Feito."); router.refresh(); }
    else setMsg(j.error || "erro");
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Meu plano</h1>
      <p className="mb-6 text-sm text-mut">
        Plano atual: <b className="text-acc">{PLANS.find((p) => p.slug === currentSlug)?.name || "Inicial"}</b>
        {access.trialing && access.trialEndsAt && <> · trial até {new Date(access.trialEndsAt).toLocaleDateString("pt-BR")}</>}
        {credits > 0 && <> · {credits} créditos avulsos</>}
      </p>

      {msg && <div className="mb-4 rounded-xl border border-acc/30 bg-acc/10 p-3 text-sm text-acc">{msg}</div>}

      {sub && (sub.status === "active" || sub.status === "trialing") && (
        <div className="glass mb-6 flex flex-wrap items-center gap-3 rounded-2xl p-4">
          <div className="flex-1 text-sm">
            <p className="font-medium">Assinatura {sub.status === "trialing" ? "em trial" : "ativa"}</p>
            {sub.current_period_end && <p className="text-xs text-mut">{sub.cancel_at_period_end ? "Cancela em" : "Renova em"} {new Date(sub.current_period_end).toLocaleDateString("pt-BR")}</p>}
          </div>
          <button onClick={() => manage("portal")} disabled={!!busy} className="flex items-center gap-1.5 rounded-lg border border-bd px-3 py-2 text-sm hover:border-acc"><CreditCard className="h-4 w-4" /> Portal Stripe</button>
          {sub.cancel_at_period_end
            ? <button onClick={() => manage("reactivate")} disabled={!!busy} className="flex items-center gap-1.5 rounded-lg border border-bd px-3 py-2 text-sm hover:border-good"><RotateCcw className="h-4 w-4" /> Reativar</button>
            : <button onClick={() => manage("cancel")} disabled={!!busy} className="flex items-center gap-1.5 rounded-lg border border-bd px-3 py-2 text-sm hover:border-warn">Cancelar</button>}
          <button onClick={() => manage("refund")} disabled={!!busy} className="flex items-center gap-1.5 rounded-lg border border-bd px-3 py-2 text-sm text-mut hover:border-bad hover:text-bad"><XCircle className="h-4 w-4" /> Reembolso (≤7d)</button>
        </div>
      )}

      <div className="mb-6 flex items-center gap-3 text-sm">
        <span className={!yearly ? "font-semibold" : "text-mut"}>Mensal</span>
        <button onClick={() => setYearly((y) => !y)} className="relative h-6 w-11 rounded-full bg-bd"><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-acc transition-all ${yearly ? "left-[22px]" : "left-0.5"}`} /></button>
        <span className={yearly ? "font-semibold" : "text-mut"}>Anual <span className="rounded-full bg-good/15 px-2 py-0.5 text-xs text-good">−20%</span></span>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        {PLANS.map((p) => {
          const price = p.lifetime ? p.lifetime : yearly ? p.yearly : p.monthly;
          const current = p.slug === currentSlug;
          return (
            <div key={p.slug} className={`glass flex flex-col rounded-2xl p-4 ${p.featured ? "ring-1 ring-acc/30" : ""}`}>
              <h3 className="font-bold">{p.name}</h3>
              <div className="mt-2"><span className="text-xl font-extrabold">{price === 0 ? "Grátis" : money(price)}</span><span className="text-xs text-mut">{p.lifetime ? " único" : p.monthly === 0 ? "" : yearly ? "/ano" : "/mês"}</span></div>
              <button disabled={current || busy === p.slug || (p.monthly === 0 && !p.lifetime)} onClick={() => checkout(p.slug)}
                className={`mt-3 rounded-xl py-2 text-sm font-semibold ${current ? "border border-bd text-mut" : p.featured ? "bg-gradient-to-r from-acc to-acc2 text-bg" : "border border-bd hover:border-acc"} disabled:opacity-60`}>
                {busy === p.slug ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : current ? "Plano atual" : p.monthly === 0 && !p.lifetime ? "Grátis" : "Assinar"}
              </button>
              <ul className="mt-4 space-y-1.5 text-xs">
                {p.features.slice(0, 5).map((f, i) => <li key={i} className="flex gap-1.5"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-good" /> {f}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
      <MeusDados reembolso={false} />
    </div>
  );
}
