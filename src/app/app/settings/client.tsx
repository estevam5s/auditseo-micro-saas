"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Palette, Lock } from "lucide-react";
import Link from "next/link";

export function SettingsClient({ whiteLabel, wlLogo, wlColor }: { whiteLabel: boolean; wlLogo: string; wlColor: string }) {
  const router = useRouter();
  const [logo, setLogo] = useState(wlLogo);
  const [color, setColor] = useState(wlColor);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true); setMsg("");
    const r = await fetch("/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wl_logo_url: logo, wl_color: color }) });
    setBusy(false);
    if (r.ok) { setMsg("Salvo!"); router.refresh(); } else setMsg("erro");
  }

  return (
    <div className="glass rounded-2xl p-5">
      <h2 className="mb-1 flex items-center gap-2 font-semibold"><Palette className="h-4 w-4 text-acc" /> Relatórios white-label</h2>
      <p className="mb-4 text-sm text-mut">Personalize os relatórios PDF com o logo e a cor da sua agência.</p>
      {whiteLabel ? (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs text-mut">URL do logo</label>
            <input value={logo} onChange={(e) => setLogo(e.target.value)} placeholder="https://.../logo.png" className="w-full rounded-xl border border-bd bg-bg2/60 px-4 py-2.5 text-sm outline-none focus:border-acc" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-mut">Cor primária</label>
            <div className="flex items-center gap-3">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-16 rounded-lg border border-bd bg-transparent" />
              <span className="text-sm text-mut">{color}</span>
            </div>
          </div>
          <button onClick={save} disabled={busy} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2.5 text-sm font-semibold text-bg">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
          </button>
          {msg && <span className="ml-3 text-sm text-good">{msg}</span>}
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-xl border border-bd bg-bg2/40 p-4 text-sm text-mut">
          <Lock className="h-5 w-5 shrink-0" />
          <div>White-label disponível no plano Pro+. <Link href="/app/billing" className="font-semibold text-acc hover:underline">Fazer upgrade →</Link></div>
        </div>
      )}
    </div>
  );
}
