"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { money } from "@/lib/format";

export function FinancialClient({ expenses }: { expenses: any[] }) {
  const router = useRouter();
  const [label, setLabel] = useState(""); const [category, setCategory] = useState("Infra"); const [amount, setAmount] = useState("");
  async function act(action: string, args: any) {
    const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...args }) });
    if (r.ok) router.refresh();
  }
  return (
    <div className="glass rounded-2xl">
      <div className="border-b border-bd px-5 py-3"><h2 className="font-semibold">Despesas & custos</h2></div>
      <form onSubmit={(e) => { e.preventDefault(); if (label && amount) { act("add_expense", { label, category, amount, recurring: true }); setLabel(""); setAmount(""); } }}
        className="flex flex-wrap gap-2 border-b border-bd p-4">
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Descrição (ex.: Supabase Pro)" className="flex-1 rounded-lg border border-bd bg-bg2/60 px-3 py-2 text-sm outline-none focus:border-acc" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-lg border border-bd bg-bg2/60 px-3 py-2 text-sm outline-none">
          {["Infra", "API", "Ferramentas", "Servidores", "Marketing", "Outros"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" step="0.01" placeholder="R$" className="w-28 rounded-lg border border-bd bg-bg2/60 px-3 py-2 text-sm outline-none focus:border-acc" />
        <button className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-acc to-acc2 px-3 py-2 text-sm font-semibold text-bg"><Plus className="h-4 w-4" /> Adicionar</button>
      </form>
      <div className="divide-y divide-bd">
        {expenses.map((e) => (
          <div key={e.id} className="flex items-center justify-between px-5 py-3 text-sm">
            <div><span className="font-medium">{e.label}</span> <span className="ml-2 rounded bg-card px-2 py-0.5 text-xs text-mut">{e.category}</span></div>
            <div className="flex items-center gap-3"><span className="text-bad">{money(Number(e.amount))}</span><button onClick={() => act("del_expense", { id: e.id })} className="text-mut hover:text-bad"><Trash2 className="h-4 w-4" /></button></div>
          </div>
        ))}
        {!expenses.length && <p className="px-5 py-8 text-center text-mut">Nenhuma despesa registrada.</p>}
      </div>
    </div>
  );
}
