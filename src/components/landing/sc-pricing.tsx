"use client";
import Link from "next/link";
import { useState } from "react";
import { Check, Rocket, Star, Building2 } from "lucide-react";
import { money } from "@/lib/format";
import { PLANS } from "@/lib/plans";

const MAIN = ["starter", "pro", "enterprise"] as const;
const ICONS = { starter: Rocket, pro: Star, enterprise: Building2 } as const;

/** Planos no formato do site: três cartões (o do meio em destaque) + linha do grátis e do vitalício. */
export function ScPricing() {
  const [yearly, setYearly] = useState(false);
  const free = PLANS.find((p) => p.slug === "inicial");
  const life = PLANS.find((p) => p.slug === "vitalicio");

  return (
    <div>
      <div className="mb-14 flex items-center justify-center gap-3 text-[15px]">
        <button type="button" onClick={() => setYearly(false)} className={!yearly ? "font-semibold text-[#2B2F3A]" : "text-[#9A9A9A]"}>Mensal</button>
        <button type="button" aria-label="Alternar mensal ou anual" onClick={() => setYearly((y) => !y)} className="relative h-7 w-[52px] rounded-full bg-[#E4E4E4]">
          <span className={`absolute top-1 h-5 w-5 rounded-full bg-[#F04A16] transition-all ${yearly ? "left-[28px]" : "left-1"}`} />
        </button>
        <button type="button" onClick={() => setYearly(true)} className={yearly ? "font-semibold text-[#2B2F3A]" : "text-[#9A9A9A]"}>
          Anual <span className="ml-1 rounded-full bg-[#5DBB4C]/15 px-2 py-0.5 text-xs font-semibold text-[#3E9A2E]">-20%</span>
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-0">
        {MAIN.map((slug) => {
          const p = PLANS.find((x) => x.slug === slug)!;
          const hi = !!p.featured;
          const Icon = ICONS[slug];
          const price = yearly ? p.yearly : p.monthly;
          return (
            <div key={slug} className={`relative bg-[#F7F7F7] ${hi ? "z-10 shadow-[0_18px_50px_rgba(0,0,0,.14)] lg:-my-10" : ""}`}>
              <div className={`px-8 text-center text-white ${hi ? "bg-gradient-to-b from-[#C83A10] to-[#E5501F] py-12" : "bg-gradient-to-b from-[#4A4A4A] to-[#3A3A3A] py-10"}`}>
                <Icon className="mx-auto h-14 w-14" strokeWidth={1.3} />
                <h3 className="mt-6 text-[19px] font-bold uppercase tracking-[0.08em]">Plano {p.name}</h3>
                <p className="mt-1 text-[15px] text-white/80">{p.tagline}</p>
              </div>
              <div className={`py-10 text-center ${hi ? "bg-white" : "bg-[#EBEBEB]"}`}>
                <span className="align-top text-2xl font-medium text-[#2B2F3A]">R$</span>
                <span className="mx-1 font-[Poppins] text-[3.6rem] font-medium leading-none text-[#2B2F3A]">{money(price).replace("R$", "").trim()}</span>
                <span className="text-[15px] text-[#9A9A9A]">/ {yearly ? "ano" : "mês"}</span>
              </div>
              <ul className="divide-y divide-[#E6E6E6]">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center justify-center gap-3 px-6 py-3.5 text-center text-[15px] text-[#6E6E6E]">
                    <Check className="h-4 w-4 shrink-0 text-[#2B2F3A]" strokeWidth={3} />{f}
                  </li>
                ))}
              </ul>
              <div className="py-10 text-center">
                <Link href="/login" className={`sc-btn !px-10 !py-4 text-white ${hi ? "bg-gradient-to-r from-[#E46A43] to-[#F04A16] hover:opacity-90" : "bg-gradient-to-r from-[#3E3E3E] to-[#5A5A5A] hover:opacity-90"}`}>
                  Assinar
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-16 grid gap-4 md:grid-cols-2">
        {free && (
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E6E6E6] bg-white px-7 py-6">
            <div>
              <p className="font-[Poppins] text-lg font-semibold text-[#2B2F3A]">Plano {free.name}: grátis</p>
              <p className="mt-1 text-[14px]">{free.features.slice(0, 3).join(" · ")}</p>
            </div>
            <Link href="/login" className="sc-btn sc-btn-orange sc-btn-sq !py-3">Entrar</Link>
          </div>
        )}
        {life && (
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[#E6E6E6] bg-white px-7 py-6">
            <div>
              <p className="font-[Poppins] text-lg font-semibold text-[#2B2F3A]">Plano {life.name}: {money(life.lifetime || 0)} uma vez</p>
              <p className="mt-1 text-[14px]">{life.tagline}</p>
            </div>
            <Link href="/login" className="sc-btn sc-btn-sq !py-3 bg-[#2B2F3A] text-white hover:bg-[#F04A16]">Assinar</Link>
          </div>
        )}
      </div>
      <p className="mt-6 text-center text-[13px] text-[#9A9A9A]">Planos pagos com 7 dias de teste e reembolso em até 7 dias. Preços em reais.</p>
    </div>
  );
}
