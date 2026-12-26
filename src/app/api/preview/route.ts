import { NextResponse } from "next/server";
import { runAudit } from "@/lib/audit/engine";
import { EnderecoRecusado } from "@/lib/audit/seguro";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 45;

// Auditoria pública gratuita (resumida) — a "ferramenta grátis" da landing.
// Não persiste, não checa links quebrados (rápido) e retorna só o resumo + top findings.
export async function POST(req: Request) {
  if (!(await rateLimit(`preview:${clientIp(req)}`, 10, 3_600_000)).ok) return NextResponse.json({ error: "Você já fez várias auditorias nesta hora. Volte daqui a pouco." }, { status: 429 });
  const { url } = await req.json().catch(() => ({}));
  if (!url || typeof url !== "string" || url.length > 2000) return NextResponse.json({ error: "informe uma URL" }, { status: 400 });
  try {
    const result = await runAudit({ url, checkBrokenLinks: false });
    const fails = result.results.filter((r) => r.status === "fail");
    const warns = result.results.filter((r) => r.status === "warn");
    return NextResponse.json({
      url: result.finalUrl,
      overallScore: result.overallScore,
      grade: result.grade,
      categories: result.categories,
      meta: {
        title: result.meta.title, titleLength: result.meta.titleLength,
        descriptionLength: result.meta.descriptionLength, h1Count: result.meta.h1Count,
        httpsOk: result.meta.httpsOk, responseTimeMs: result.meta.responseTimeMs,
        wordCount: result.meta.wordCount, statusCode: result.meta.statusCode,
      },
      images: { total: result.images.total, missingAlt: result.images.missingAlt },
      links: { internal: result.links.internal, external: result.links.external },
      counts: { fail: fails.length, warn: warns.length, pass: result.results.filter((r) => r.status === "pass").length },
      topIssues: [...fails, ...warns].slice(0, 6).map((r) => ({ name: r.name, message: r.message, status: r.status, category: r.category })),
      locked: true, // detalhes completos exigem conta
    });
  } catch (e) {
    if (e instanceof EnderecoRecusado) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("preview", e);
    return NextResponse.json({ error: "não foi possível auditar essa URL" }, { status: 502 });
  }
}
