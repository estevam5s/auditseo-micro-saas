"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export function PromotionsClient({ promos }: { promos: any[] }) {
  const router = useRouter();
  const [code, setCode] = useState(""); const [description, setDescription] = useState(""); const [percentOff, setPercentOff] = useState("10");
  async function act(action: string, args: any) {
    const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...args }) });
    if (r.ok) router.refresh();
  }
  return (
    <div className="glass rounded-2xl">
      <form onSubmit={(e) => { e.preventDefault(); if (code) { act("add_promotion", { code, description, percentOff: Number(percentOff) }); setCode(""); setDescription(""); } }}
        className="flex flex-wrap gap-2 border-b border-bd p-4">
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="CÓDIGO" className="w-32 rounded-lg border border-bd bg-bg2/60 px-3 py-2 text-sm outline-none focus:border-acc" />
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição" className="flex-1 rounded-lg border border-bd bg-bg2/60 px-3 py-2 text-sm outline-none focus:border-acc" />
        <input value={percentOff} onChange={(e) => setPercentOff(e.target.value)} type="number" className="w-20 rounded-lg border border-bd bg-bg2/60 px-3 py-2 text-sm outline-none" /><span className="self-center text-sm text-mut">%</span>
        <button className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-acc to-acc2 px-3 py-2 text-sm font-semibold text-bg"><Plus className="h-4 w-4" /> Criar</button>
      </form>
      <div className="divide-y divide-bd">
        {promos.map((p) => (
          <div key={p.id} className="flex items-center justify-between px-5 py-3 text-sm">
            <div><span className="font-mono font-semibold">{p.code}</span> <span className="ml-2 text-mut">{p.description}</span> <span className="ml-2 rounded bg-acc/10 px-2 py-0.5 text-xs text-acc">-{p.percent_off}%</span></div>
            <button onClick={() => act("toggle_promotion", { id: p.id, active: !p.active })} className={`rounded-lg px-3 py-1 text-xs ${p.active ? "bg-good/15 text-good" : "bg-card text-mut"}`}>{p.active ? "Ativo" : "Inativo"}</button>
          </div>
        ))}
        {!promos.length && <p className="px-5 py-8 text-center text-mut">Nenhuma promoção.</p>}
      </div>
    </div>
  );
}
