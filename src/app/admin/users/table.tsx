"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Coins } from "lucide-react";
import { PLANS } from "@/lib/plans";

export function UsersTable({ users }: { users: any[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function act(action: string, payload: any) {
    setBusy(payload.userId);
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...payload }) });
    setBusy(""); router.refresh();
  }

  return (
    <div className="glass overflow-x-auto rounded-2xl">
      <table className="w-full text-sm">
        <thead><tr className="border-b border-bd text-left text-xs uppercase text-mut">
          <th className="px-4 py-3">Usuário</th><th className="px-4 py-3">Plano</th><th className="px-4 py-3">Créditos</th><th className="px-4 py-3">Papel</th><th className="px-4 py-3">Criado</th><th className="px-4 py-3"></th>
        </tr></thead>
        <tbody className="divide-y divide-bd">
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3"><p className="font-medium">{u.full_name || "—"}</p><p className="text-xs text-mut">{u.email}</p></td>
              <td className="px-4 py-3">
                <select defaultValue={u.plan_slug} disabled={busy === u.id} onChange={(e) => act("set_plan", { userId: u.id, slug: e.target.value })}
                  className="rounded-lg border border-bd bg-bg2/60 px-2 py-1 text-xs outline-none">
                  {PLANS.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
                </select>
              </td>
              <td className="px-4 py-3">
                <button onClick={() => act("grant_credits", { userId: u.id, credits: 10 })} className="flex items-center gap-1 rounded bg-acc/10 px-2 py-1 text-xs text-acc"><Coins className="h-3 w-3" /> {u.credits || 0} +10</button>
              </td>
              <td className="px-4 py-3">{u.role === "admin" ? <span className="rounded-full bg-acc/15 px-2 py-0.5 text-xs font-bold text-acc">admin</span> : <span className="text-mut">user</span>}</td>
              <td className="px-4 py-3 text-mut">{new Date(u.created_at).toLocaleDateString("pt-BR")}</td>
              <td className="px-4 py-3">{u.role !== "admin" && <button onClick={() => { if (confirm("Remover usuário e todos os dados?")) act("delete_user", { userId: u.id }); }} className="text-mut hover:text-bad"><Trash2 className="h-4 w-4" /></button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
