import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function ping(name: string, fn: () => Promise<boolean>) {
  const start = Date.now();
  try { const ok = await fn(); return { name, ok, ms: Date.now() - start }; }
  catch { return { name, ok: false, ms: Date.now() - start }; }
}

export default async function AdminMonitoring() {
  const admin = createAdminClient();
  const checks = await Promise.all([
    ping("Supabase (DB)", async () => { const { error } = await admin.from("plans").select("slug").limit(1); return !error; }),
    ping("Stripe API", async () => { const r = await fetch("https://api.stripe.com/v1/balance", { headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}` }, signal: AbortSignal.timeout(8000) }); return r.ok; }),
    ping("Site (self)", async () => { const r = await fetch(process.env.NEXT_PUBLIC_SITE_URL || "https://seo-micro-saas.vercel.app", { signal: AbortSignal.timeout(8000) }); return r.ok; }),
  ]);
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Monitoramento</h1>
      <p className="mb-6 text-sm text-mut">Saúde dos serviços em tempo real.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        {checks.map((c) => (
          <div key={c.name} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <span className="font-medium">{c.name}</span>
              <span className={`h-3 w-3 rounded-full ${c.ok ? "bg-good" : "bg-bad"}`} />
            </div>
            <p className="mt-2 text-sm text-mut">{c.ok ? "Operacional" : "Falha"} · {c.ms}ms</p>
          </div>
        ))}
      </div>
    </div>
  );
}
