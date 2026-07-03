"use client";
import { useState } from "react";
import { Check } from "lucide-react";
import { money } from "@/lib/format";
import { PLANS } from "@/lib/plans";
import Link from "next/link";

export function Pricing() {
  const [yearly, setYearly] = useState(false);
  return (
    <div>
      <div className="mb-8 flex items-center justify-center gap-3 text-sm">
        <span className={!yearly ? "font-semibold" : "text-mut"}>Mensal</span>
        <button onClick={() => setYearly((y) => !y)} className="relative h-6 w-11 rounded-full bg-bd">
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-acc transition-all ${yearly ? "left-[22px]" : "left-0.5"}`} />
        </button>
        <span className={yearly ? "font-semibold" : "text-mut"}>Anual <span className="rounded-full bg-good/15 px-2 py-0.5 text-xs text-good">−20%</span></span>
      </div>

      <div className="grid gap-5 md:grid-cols-3 lg:grid-cols-5">
        {PLANS.map((p) => {
          const price = p.lifetime ? p.lifetime : yearly ? p.yearly : p.monthly;
          const suffix = p.lifetime ? " único" : p.monthly === 0 ? "" : yearly ? "/ano" : "/mês";
          return (
            <div key={p.slug} className={`glass relative flex flex-col rounded-2xl p-5 ${p.featured ? "border-acc/50 ring-1 ring-acc/30" : ""}`}>
              {p.featured && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-acc to-acc2 px-3 py-1 text-[11px] font-bold text-bg">MAIS POPULAR</span>}
              <h3 className="text-lg font-bold">{p.name}</h3>
              <p className="mt-0.5 text-xs text-mut">{p.tagline}</p>
              <div className="mt-4">
                <span className="text-2xl font-extrabold">{price === 0 ? "Grátis" : money(price)}</span>
                <span className="text-sm text-mut">{suffix}</span>
              </div>
              <Link href="/register" className={`mt-4 rounded-xl py-2.5 text-center text-sm font-semibold ${p.featured ? "bg-gradient-to-r from-acc to-acc2 text-bg" : "border border-bd hover:border-acc"}`}>
                {p.monthly === 0 && !p.lifetime ? "Começar grátis" : "Assinar"}
              </Link>
              <ul className="mt-5 space-y-2 text-sm">
                {p.features.map((f, i) => (
                  <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-good" /> <span className="text-txt/90">{f}</span></li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-xs text-mut">Todos os planos pagos incluem 7 dias grátis · reembolso em até 7 dias · créditos avulsos a partir do Starter.</p>
    </div>
  );
}
