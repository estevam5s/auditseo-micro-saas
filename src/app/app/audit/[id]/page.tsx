import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { ScoreRing, StatusBadge } from "@/components/ui";
import { scoreColor } from "@/lib/format";
import { ArrowLeft, FileDown, Link2, ImageOff, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AuditDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: audit } = await supabase.from("audits").select("*").eq("id", id).eq("user_id", user!.id).maybeSingle();
  if (!audit) notFound();
  const { data: findings } = await supabase.from("audit_findings").select("*").eq("audit_id", id).order("status");
  const { data: profile } = await supabase.from("profiles").select("plan_slug, role, trial_ends_at").eq("id", user!.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("status, plan_slug").eq("user_id", user!.id).order("updated_at", { ascending: false }).maybeSingle();
  const plan = resolveAccess(profile, sub).plan;

  const cats = (audit.categories as any[]) || [];
  const meta = (audit.meta as any) || {};
  const links = (audit.links as any) || {};
  const images = (audit.images as any) || {};
  const broken = links.broken || [];

  return (
    <div>
      <Link href="/app" className="mb-4 inline-flex items-center gap-1.5 text-sm text-mut hover:text-txt"><ArrowLeft className="h-4 w-4" /> Voltar</Link>

      <div className="glass flex flex-col items-center gap-6 rounded-2xl p-6 sm:flex-row">
        <ScoreRing score={audit.overall_score || 0} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-bold">{audit.final_url || audit.target_url}</p>
          <p className="text-sm text-mut">{new Date(audit.created_at).toLocaleString("pt-BR")}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-md bg-card px-2 py-1">Status HTTP {meta.statusCode}</span>
            <span className="rounded-md bg-card px-2 py-1">{meta.responseTimeMs}ms</span>
            <span className="rounded-md bg-card px-2 py-1">{meta.pageSizeKb}KB</span>
            <span className={`rounded-md px-2 py-1 ${meta.httpsOk ? "text-good" : "text-bad"}`}>{meta.httpsOk ? "HTTPS ✓" : "sem HTTPS"}</span>
            <span className="rounded-md bg-card px-2 py-1">{meta.wordCount} palavras</span>
          </div>
        </div>
        {plan.limits.pdf ? (
          <a href={`/api/report/${audit.id}`} target="_blank" className="flex items-center gap-2 rounded-xl border border-bd px-4 py-2.5 text-sm font-semibold hover:border-acc">
            <FileDown className="h-4 w-4" /> Baixar PDF{plan.limits.whiteLabel ? " white-label" : ""}
          </a>
        ) : (
          <Link href="/app/billing" className="flex items-center gap-2 rounded-xl border border-bd px-4 py-2.5 text-sm text-mut hover:border-acc">
            <FileDown className="h-4 w-4" /> PDF (Starter+)
          </Link>
        )}
      </div>

      {/* categorias */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cats.map((c: any) => (
          <div key={c.categoryId} className="glass rounded-xl p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{c.name}</span>
              <span className="text-sm font-bold" style={{ color: scoreColor(c.score) }}>{c.score}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-card"><div className="h-full rounded-full" style={{ width: c.score + "%", background: scoreColor(c.score) }} /></div>
            <div className="mt-2 flex gap-3 text-[11px] text-mut"><span className="text-good">{c.pass} OK</span><span className="text-warn">{c.warn} avisos</span><span className="text-bad">{c.fail} falhas</span></div>
          </div>
        ))}
      </div>

      {/* links + imagens resumo */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="glass rounded-2xl p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><Link2 className="h-4 w-4 text-acc" /> Links</h3>
          <div className="flex gap-4 text-sm">
            <div><p className="text-2xl font-bold">{links.internal ?? 0}</p><p className="text-xs text-mut">internos</p></div>
            <div><p className="text-2xl font-bold">{links.external ?? 0}</p><p className="text-xs text-mut">externos</p></div>
            <div><p className="text-2xl font-bold text-bad">{broken.length}</p><p className="text-xs text-mut">quebrados</p></div>
          </div>
          {broken.length > 0 && (
            <div className="mt-3 max-h-40 space-y-1 overflow-y-auto text-xs">
              {broken.slice(0, 20).map((b: any, i: number) => (
                <div key={i} className="flex items-center gap-2 rounded bg-bad/10 px-2 py-1 text-bad">
                  <span className="shrink-0 font-mono">{b.status || "ERR"}</span>
                  <span className="truncate">{b.href}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="glass rounded-2xl p-5">
          <h3 className="mb-3 flex items-center gap-2 font-semibold"><ImageOff className="h-4 w-4 text-acc" /> Imagens</h3>
          <div className="flex gap-4 text-sm">
            <div><p className="text-2xl font-bold">{images.total ?? 0}</p><p className="text-xs text-mut">total</p></div>
            <div><p className="text-2xl font-bold text-warn">{images.missingAlt ?? 0}</p><p className="text-xs text-mut">sem ALT</p></div>
          </div>
        </div>
      </div>

      {/* findings */}
      <div className="glass mt-6 rounded-2xl">
        <div className="border-b border-bd px-5 py-3"><h3 className="font-semibold">Verificações ({findings?.length || 0})</h3></div>
        <div className="divide-y divide-bd">
          {(findings || []).map((f: any) => (
            <div key={f.id} className="flex items-start justify-between gap-3 px-5 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2"><StatusBadge status={f.status} /><p className="font-medium">{f.name}</p></div>
                <p className="mt-0.5 text-sm text-mut">{f.message}</p>
              </div>
              <span className="shrink-0 rounded bg-card px-2 py-0.5 text-[11px] text-mut">{f.category}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
