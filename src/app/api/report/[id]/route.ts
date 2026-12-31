import { createClient, createAdminClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { scoreColor, scoreGrade } from "@/lib/format";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Gera um relatório HTML profissional (print-to-PDF). White-label no Pro+ (logo + cor da agência).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new Response("não autenticado", { status: 401 });

  const admin = createAdminClient();
  const { data: audit } = await admin.from("audits").select("*").eq("id", id).eq("user_id", user.id).maybeSingle();
  if (!audit) return new Response("não encontrado", { status: 404 });
  const { data: profile } = await admin.from("profiles").select("plan_slug, role, trial_ends_at, wl_logo_url, wl_color, full_name").eq("id", user.id).maybeSingle();
  const { data: sub } = await admin.from("subscriptions").select("status, plan_slug").eq("user_id", user.id).order("updated_at", { ascending: false }).maybeSingle();
  const plan = resolveAccess(profile, sub).plan;
  if (!plan.limits.pdf) return new Response("Recurso disponível no plano Starter+.", { status: 402 });

  const { data: findings } = await admin.from("audit_findings").select("*").eq("audit_id", id).order("status");
  await admin.from("pdf_reports").insert({ audit_id: id, user_id: user.id, white_label: plan.limits.whiteLabel });

  const escAttr = (s: string) => (/^https:\/\//i.test(s) ? s.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`) : "");
  const wl = plan.limits.whiteLabel;
  const brandColor = (wl && /^#[0-9a-f]{3,8}$/i.test(profile?.wl_color || "") && profile?.wl_color) || "#22d3ee";
  const brandName = wl && profile?.wl_logo_url ? "" : "AuditSEO";
  const logo = wl && profile?.wl_logo_url ? `<img src="${escAttr(profile.wl_logo_url)}" alt="" style="height:38px"/>` : `<strong style="font-size:20px">AuditSEO</strong>`;
  const cats = (audit.categories as any[]) || [];
  const meta = (audit.meta as any) || {};
  const links = (audit.links as any) || {};
  const images = (audit.images as any) || {};
  const score = audit.overall_score || 0;
  const esc = (s: any) => String(s ?? "").replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]!));

  const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"/>
<title>Relatório SEO — ${esc(audit.final_url || audit.target_url)}</title>
<style>
  * { box-sizing: border-box; font-family: -apple-system, Segoe UI, Roboto, sans-serif; }
  body { margin: 0; color: #1e293b; background: #fff; }
  .wrap { max-width: 840px; margin: 0 auto; padding: 40px; }
  header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid ${brandColor}; padding-bottom: 16px; }
  h1 { font-size: 22px; margin: 24px 0 4px; }
  .muted { color: #64748b; font-size: 13px; }
  .score { display: flex; align-items: center; gap: 24px; margin: 24px 0; padding: 20px; border: 1px solid #e2e8f0; border-radius: 14px; }
  .ring { width: 110px; height: 110px; border-radius: 50%; display: grid; place-items: center; background: conic-gradient(${scoreColor(score)} ${score * 3.6}deg, #e2e8f0 0deg); }
  .ring > div { width: 84px; height: 84px; border-radius: 50%; background: #fff; display: grid; place-items: center; text-align: center; }
  .big { font-size: 30px; font-weight: 800; color: ${scoreColor(score)}; }
  table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
  th, td { text-align: left; padding: 7px 10px; border-bottom: 1px solid #eef2f7; }
  th { background: #f8fafc; font-size: 11px; text-transform: uppercase; color: #64748b; }
  .bar { height: 7px; border-radius: 4px; background: #e2e8f0; overflow: hidden; }
  .pill { padding: 2px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; }
  .pass { background:#dcfce7; color:#15803d } .warn { background:#fef9c3; color:#a16207 } .fail { background:#fee2e2; color:#b91c1c }
  footer { margin-top: 30px; padding-top: 14px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 11px; text-align: center; }
  @media print { .noprint { display: none } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style></head><body>
<div class="wrap">
  <header>${logo}<span class="muted">Relatório de auditoria SEO · ${new Date(audit.created_at).toLocaleDateString("pt-BR")}</span></header>
  <button class="noprint" onclick="window.print()" style="margin-top:16px;padding:10px 18px;border:0;border-radius:10px;background:${brandColor};color:#04121a;font-weight:700;cursor:pointer">Salvar como PDF</button>
  <h1>${esc(audit.final_url || audit.target_url)}</h1>
  <div class="muted">Status HTTP ${meta.statusCode} · ${meta.responseTimeMs}ms · ${meta.pageSizeKb}KB · ${meta.httpsOk ? "HTTPS ✓" : "sem HTTPS"} · ${meta.wordCount || 0} palavras</div>

  <div class="score">
    <div class="ring"><div><div class="big">${score}</div><div class="muted">nota ${scoreGrade(score)}</div></div></div>
    <div>
      <strong>SEO Score geral</strong>
      <p class="muted">Pontuação ponderada em ${cats.length} categorias de SEO técnico, conteúdo, performance e segurança.</p>
      <div class="muted">Links: ${links.internal || 0} internos · ${links.external || 0} externos · <b style="color:#b91c1c">${(links.broken || []).length} quebrados</b> · Imagens sem ALT: ${images.missingAlt || 0}/${images.total || 0}</div>
    </div>
  </div>

  <h2 style="font-size:16px">Pontuação por categoria</h2>
  <table><thead><tr><th>Categoria</th><th>Score</th><th></th><th>Resultados</th></tr></thead><tbody>
  ${cats.map((c: any) => `<tr><td>${esc(c.name)}</td><td><b style="color:${scoreColor(c.score)}">${c.score}</b></td>
    <td style="width:140px"><div class="bar"><div style="height:100%;width:${c.score}%;background:${scoreColor(c.score)}"></div></div></td>
    <td class="muted">${c.pass} OK · ${c.warn} avisos · ${c.fail} falhas</td></tr>`).join("")}
  </tbody></table>

  <h2 style="font-size:16px;margin-top:26px">Verificações (${(findings || []).length})</h2>
  <table><thead><tr><th>Status</th><th>Verificação</th><th>Detalhe</th></tr></thead><tbody>
  ${(findings || []).map((f: any) => `<tr><td><span class="pill ${f.status}">${f.status === "pass" ? "OK" : f.status === "warn" ? "Atenção" : "Falha"}</span></td><td><b>${esc(f.name)}</b><br><span class="muted">${esc(f.category)}</span></td><td class="muted">${esc(f.message)}</td></tr>`).join("")}
  </tbody></table>

  <footer>Gerado por ${brandName || "AuditSEO"} · ${new Date().toLocaleString("pt-BR")}</footer>
</div>
<script>setTimeout(function(){ if (!location.hash.includes('noauto')) {} }, 300);</script>
</body></html>`;

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
