import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { runAudit } from "@/lib/audit/engine";
import { EnderecoRecusado } from "@/lib/audit/seguro";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const url: string = (body.url || "").trim();
  const domainId: string | undefined = body.domainId || undefined;
  if (!url) return NextResponse.json({ error: "informe a URL do alvo" }, { status: 400 });

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("plan_slug, role, trial_ends_at, credits").eq("id", user.id).maybeSingle();
  const { data: sub } = await admin.from("subscriptions").select("status, plan_slug").eq("user_id", user.id).order("updated_at", { ascending: false }).maybeSingle();
  const access = resolveAccess(profile, sub);
  const plan = access.plan;
  const period = new Date().toISOString().slice(0, 7);
  const { data: usage } = await admin.from("usage_counters").select("audits").eq("user_id", user.id).eq("period", period).maybeSingle();
  const auditsUsed = usage?.audits || 0;
  const credits = profile?.credits || 0;

  // GATING: trial expirado sem plano → bloqueia varredura
  if (!access.active) {
    return NextResponse.json({ error: access.reason || "Acesso bloqueado. Escolha um plano.", upgrade: true }, { status: 402 });
  }
  // GATING: limite mensal de auditorias (créditos avulsos permitem exceder)
  if (plan.limits.auditsPerMonth !== -1 && auditsUsed >= plan.limits.auditsPerMonth && credits <= 0) {
    return NextResponse.json({ error: `Limite de ${plan.limits.auditsPerMonth} auditorias/mês atingido no plano ${plan.name}. Faça upgrade ou compre créditos.`, upgrade: true }, { status: 402 });
  }

  if (!(await rateLimit(`audit:${user.id}`, 30, 3_600_000)).ok) return NextResponse.json({ error: "Muitas auditorias nesta hora. Volte daqui a pouco." }, { status: 429 });
  // O domínio informado precisa ser da própria conta.
  if (domainId) {
    const { data: dono } = await admin.from("domains").select("id").eq("id", domainId).eq("user_id", user.id).maybeSingle();
    if (!dono) return NextResponse.json({ error: "domínio não encontrado" }, { status: 404 });
  }

  // cria audit (running)
  const { data: row, error: insErr } = await admin.from("audits").insert({
    user_id: user.id, domain_id: domainId ?? null, target_url: url, status: "running",
  }).select("id").single();
  if (insErr || !row) return NextResponse.json({ error: "erro ao criar auditoria" }, { status: 500 });
  const auditId = row.id;

  try {
    const result = await runAudit({ url, maxPages: plan.limits.pagesPerAudit, checkBrokenLinks: true });

    // persiste findings
    if (result.results.length) {
      await admin.from("audit_findings").insert(result.results.map((f) => ({
        audit_id: auditId, user_id: user.id, rule_id: f.ruleId, category: f.category,
        name: f.name, status: f.status, severity: f.severity, message: f.message, details: f.details ?? null,
      })));
    }

    await admin.from("audits").update({
      status: "done", final_url: result.finalUrl, overall_score: result.overallScore, grade: result.grade,
      pages_crawled: result.crawledPages, categories: result.categories, meta: result.meta,
      links: result.links, images: result.images, finished_at: new Date().toISOString(),
    }).eq("id", auditId);

    // atualiza domínio (score/último audit)
    if (domainId) {
      await admin.from("domains").update({ last_score: result.overallScore, last_audit_at: new Date().toISOString() }).eq("id", domainId).eq("user_id", user.id);
    }

    // consome cota ou crédito
    if (plan.limits.auditsPerMonth !== -1 && auditsUsed >= plan.limits.auditsPerMonth && credits > 0) {
      await admin.from("profiles").update({ credits: credits - 1 }).eq("id", user.id);
    } else {
      await admin.from("usage_counters").upsert({ user_id: user.id, period, audits: auditsUsed + 1, updated_at: new Date().toISOString() }, { onConflict: "user_id,period" });
    }

    return NextResponse.json({ auditId, ...result });
  } catch (e) {
    await admin.from("audits").update({ status: "error", error_message: e instanceof Error ? e.message : String(e) }).eq("id", auditId);
    return NextResponse.json({ error: e instanceof EnderecoRecusado ? e.message : "falha ao rodar a auditoria" }, { status: e instanceof EnderecoRecusado ? 400 : 500 });
  }
}
