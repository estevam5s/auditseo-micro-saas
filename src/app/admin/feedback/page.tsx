import { createAdminClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
type F = { id: number; name: string | null; email: string | null; type: string; message: string; created_at: string };
const TL: Record<string, string> = { sugestao: "Sugestão", elogio: "Elogio", critica: "Crítica", bug: "Problema", outro: "Outro" };
export default async function AdminFeedback() {
  const { data } = await createAdminClient().from("feedback").select("*").order("created_at", { ascending: false }).limit(300);
  const items = (data ?? []) as F[];
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-zinc-200">
      <h1 className="text-2xl font-bold text-white">Feedbacks</h1>
      <p className="mt-1 text-sm text-zinc-400">{items.length} mensagem(ns).</p>
      {items.length === 0 ? (<div className="mt-6 rounded-2xl border border-dashed border-zinc-800 py-16 text-center text-zinc-500">Nenhum feedback ainda.</div>) : (
        <div className="mt-6 space-y-3">{items.map((f) => (
          <div key={f.id} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-green-500/15 px-2.5 py-0.5 text-[11px] font-medium text-green-400">{TL[f.type] ?? f.type}</span><span className="text-sm font-medium text-white">{f.name || "Anônimo"}</span>{f.email && <span className="text-xs text-zinc-500">· {f.email}</span>}<span className="ml-auto text-xs text-zinc-500">{new Date(f.created_at).toLocaleString("pt-BR")}</span></div><p className="mt-2 whitespace-pre-wrap text-sm text-zinc-300">{f.message}</p></div>
        ))}</div>
      )}
    </div>
  );
}
