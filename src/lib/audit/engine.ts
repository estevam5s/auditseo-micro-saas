// Engine de auditoria SEO do AuditSEO (server-side, não-destrutivo).
// Inspirado na taxonomia do seo-audit-skill: categorias com peso (soma 100), regras pass/warn/fail,
// score ponderado por categoria e overall. Usa fetch + cheerio; opcionalmente rastreia N páginas
// para checar links quebrados. Portado para rodar em serverless (Node runtime).

import * as cheerio from "cheerio";
import { assertPublicUrl, isHostUnsafe } from "./ssrf-guard";
import { buscarSeguro, lerTexto } from "./seguro";

export type RuleStatus = "pass" | "warn" | "fail";
export type Severity = "critical" | "high" | "medium" | "low" | "info";

export interface RuleResult {
  ruleId: string;
  category: string;
  name: string;
  status: RuleStatus;
  message: string;
  severity: Severity;
  details?: Record<string, unknown>;
}

export interface CategoryDef { id: string; name: string; weight: number; }

// 20 categorias (pesos somam 100) — mesma taxonomia do projeto-base.
export const CATEGORIES: CategoryDef[] = [
  { id: "core", name: "Core", weight: 12 },
  { id: "technical", name: "Technical SEO", weight: 7 },
  { id: "perf", name: "Performance", weight: 12 },
  { id: "links", name: "Links", weight: 8 },
  { id: "images", name: "Images", weight: 8 },
  { id: "security", name: "Security", weight: 8 },
  { id: "crawl", name: "Crawlability", weight: 5 },
  { id: "schema", name: "Structured Data", weight: 5 },
  { id: "a11y", name: "Accessibility", weight: 4 },
  { id: "content", name: "Content", weight: 5 },
  { id: "social", name: "Social", weight: 3 },
  { id: "eeat", name: "E-E-A-T", weight: 3 },
  { id: "url", name: "URL Structure", weight: 3 },
  { id: "mobile", name: "Mobile", weight: 2 },
  { id: "i18n", name: "Internationalization", weight: 2 },
  { id: "legal", name: "Legal", weight: 1 },
  { id: "js", name: "JavaScript", weight: 5 },
  { id: "redirect", name: "Redirects", weight: 3 },
  { id: "htmlval", name: "HTML Validation", weight: 2 },
  { id: "geo", name: "AI/GEO Readiness", weight: 2 },
];

const STATUS_SCORE: Record<RuleStatus, number> = { pass: 100, warn: 50, fail: 0 };
const SEV_OF: Record<RuleStatus, Severity> = { pass: "info", warn: "medium", fail: "high" };

interface PageData {
  url: string;
  html: string;
  $: cheerio.CheerioAPI;
  headers: Record<string, string>;
  status: number;
  responseTimeMs: number;
  finalUrl: string;
  redirectChain: { url: string; status: number }[];
}

export interface AuditInput {
  url: string;
  maxPages?: number;        // rastreamento p/ links quebrados
  checkBrokenLinks?: boolean;
}

export interface CategoryScore {
  categoryId: string;
  name: string;
  score: number;
  pass: number;
  warn: number;
  fail: number;
}

export interface LinkStat { href: string; text: string; internal: boolean; status?: number; broken?: boolean; }
export interface ImageStat { src: string; alt: string; hasAlt: boolean; }

export interface AuditResult {
  url: string;
  finalUrl: string;
  overallScore: number;
  grade: string;
  categories: CategoryScore[];
  results: RuleResult[];
  meta: {
    title?: string; titleLength: number;
    description?: string; descriptionLength: number;
    h1Count: number; headings: Record<string, number>;
    wordCount: number;
    canonical?: string; robots?: string; lang?: string; viewport?: string;
    statusCode: number; responseTimeMs: number; httpsOk: boolean; pageSizeKb: number;
  };
  links: { internal: number; external: number; broken: LinkStat[]; total: number };
  images: { total: number; missingAlt: number; list: ImageStat[] };
  crawledPages: number;
  timestamp: string;
}

function normalizeUrl(input: string): string {
  let u = input.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  return u.replace(/\s+/g, "");
}

async function fetchPage(url: string, ms = 15000): Promise<PageData> {
  const started = Date.now();
  const { res, url: finalUrl, caminho: redirectChain } = await buscarSeguro(url, {
    signal: AbortSignal.timeout(ms),
    headers: { "User-Agent": "AuditSEO-Bot/1.0 (+https://seo-micro-saas.vercel.app)" },
  });
  const responseTimeMs = Date.now() - started;
  const html = await lerTexto(res);
  const headers: Record<string, string> = {};
  res.headers.forEach((v, k) => (headers[k] = v));
  const $ = cheerio.load(html);
  return { url, html, $, headers, status: res.status, responseTimeMs, finalUrl, redirectChain };
}

// ---- extração de dados da página ----
function extractLinks($: cheerio.CheerioAPI, baseUrl: string): LinkStat[] {
  const base = new URL(baseUrl);
  const out: LinkStat[] = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") || "";
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("javascript:")) return;
    let abs: URL;
    try { abs = new URL(href, base); } catch { return; }
    if (abs.protocol !== "http:" && abs.protocol !== "https:") return;
    out.push({ href: abs.href, text: ($(el).text() || "").trim().slice(0, 80), internal: abs.hostname === base.hostname });
  });
  return out;
}

function extractImages($: cheerio.CheerioAPI): ImageStat[] {
  const out: ImageStat[] = [];
  $("img").each((_, el) => {
    const src = $(el).attr("src") || $(el).attr("data-src") || "";
    const alt = $(el).attr("alt");
    out.push({ src, alt: alt || "", hasAlt: alt != null && alt.trim().length > 0 });
  });
  return out;
}

// ---- as regras ----
type Rule = (p: PageData, ctx: { links: LinkStat[]; images: ImageStat[]; broken: LinkStat[] }) => RuleResult;

const R = (id: string, cat: string, name: string, status: RuleStatus, message: string, sev?: Severity, details?: any): RuleResult =>
  ({ ruleId: id, category: cat, name, status, message, severity: sev ?? SEV_OF[status], details });

const RULES: Rule[] = [
  // CORE
  (p) => {
    const t = p.$("title").first().text().trim();
    if (!t) return R("title-present", "core", "Title tag", "fail", "Página sem <title>.", "critical");
    if (t.length < 30) return R("title-present", "core", "Title tag", "warn", `Title curto (${t.length} caracteres; ideal 30–60).`);
    if (t.length > 65) return R("title-present", "core", "Title tag", "warn", `Title longo (${t.length}; pode ser truncado no Google).`);
    return R("title-present", "core", "Title tag", "pass", `Title com ${t.length} caracteres.`);
  },
  (p) => {
    const d = p.$('meta[name="description"]').attr("content")?.trim() || "";
    if (!d) return R("meta-desc", "core", "Meta description", "fail", "Sem meta description.", "high");
    if (d.length < 70) return R("meta-desc", "core", "Meta description", "warn", `Description curta (${d.length}; ideal 70–160).`);
    if (d.length > 165) return R("meta-desc", "core", "Meta description", "warn", `Description longa (${d.length}).`);
    return R("meta-desc", "core", "Meta description", "pass", `Description com ${d.length} caracteres.`);
  },
  (p) => {
    const n = p.$("h1").length;
    if (n === 0) return R("h1", "core", "Tag H1", "fail", "Página sem H1.", "high");
    if (n > 1) return R("h1", "core", "Tag H1", "warn", `Múltiplos H1 (${n}); use apenas um.`);
    return R("h1", "core", "Tag H1", "pass", "Exatamente um H1.");
  },
  (p) => {
    const c = p.$('link[rel="canonical"]').attr("href");
    return c
      ? R("canonical", "core", "Canonical", "pass", "Tag canonical presente.")
      : R("canonical", "core", "Canonical", "warn", "Sem link canonical (risco de conteúdo duplicado).");
  },
  (p) => {
    const robots = (p.$('meta[name="robots"]').attr("content") || "").toLowerCase();
    if (robots.includes("noindex")) return R("indexable", "core", "Indexável", "fail", "Página com noindex — não será indexada.", "critical", { robots });
    return R("indexable", "core", "Indexável", "pass", "Sem diretiva noindex.");
  },
  // TECHNICAL
  (p) => p.status >= 200 && p.status < 300
    ? R("http-status", "technical", "Status HTTP", "pass", `HTTP ${p.status}.`)
    : R("http-status", "technical", "Status HTTP", "fail", `HTTP ${p.status}.`, "high"),
  (p) => p.headers["content-type"]?.includes("text/html")
    ? R("content-type", "technical", "Content-Type", "pass", "text/html correto.")
    : R("content-type", "technical", "Content-Type", "warn", `Content-Type: ${p.headers["content-type"] || "ausente"}.`),
  // CRAWL
  (p) => {
    const meta = p.$('meta[name="robots"]').attr("content") || "";
    return /nofollow/i.test(meta)
      ? R("crawl-follow", "crawl", "Crawlability", "warn", "Meta robots com nofollow.")
      : R("crawl-follow", "crawl", "Crawlability", "pass", "Links seguíveis por crawlers.");
  },
  // PERFORMANCE
  (p) => {
    const t = p.responseTimeMs;
    if (t < 600) return R("ttfb", "perf", "Tempo de resposta", "pass", `Resposta em ${t}ms.`);
    if (t < 1500) return R("ttfb", "perf", "Tempo de resposta", "warn", `Resposta lenta (${t}ms).`);
    return R("ttfb", "perf", "Tempo de resposta", "fail", `Resposta muito lenta (${t}ms).`, "high");
  },
  (p) => {
    const kb = Buffer.byteLength(p.html, "utf8") / 1024;
    if (kb < 150) return R("page-size", "perf", "Tamanho do HTML", "pass", `HTML de ${kb.toFixed(0)}KB.`);
    if (kb < 500) return R("page-size", "perf", "Tamanho do HTML", "warn", `HTML grande (${kb.toFixed(0)}KB).`);
    return R("page-size", "perf", "Tamanho do HTML", "fail", `HTML muito grande (${kb.toFixed(0)}KB).`, "medium");
  },
  (p) => {
    const enc = p.headers["content-encoding"] || "";
    return /gzip|br|deflate/.test(enc)
      ? R("compression", "perf", "Compressão", "pass", `Compressão ${enc}.`)
      : R("compression", "perf", "Compressão", "warn", "Sem compressão (gzip/brotli).");
  },
  (p) => {
    const cache = p.headers["cache-control"] || "";
    return cache
      ? R("cache", "perf", "Cache-Control", "pass", `Cache-Control: ${cache.slice(0, 40)}.`)
      : R("cache", "perf", "Cache-Control", "warn", "Sem cabeçalho Cache-Control.");
  },
  // IMAGES
  (_p, ctx) => {
    const total = ctx.images.length;
    const missing = ctx.images.filter((i) => !i.hasAlt).length;
    if (total === 0) return R("img-alt", "images", "Atributos ALT", "pass", "Sem imagens na página.");
    if (missing === 0) return R("img-alt", "images", "Atributos ALT", "pass", "Todas as imagens têm ALT.");
    const pct = Math.round((missing / total) * 100);
    return R("img-alt", "images", "Atributos ALT", missing / total > 0.3 ? "fail" : "warn",
      `${missing}/${total} imagens sem ALT (${pct}%).`, missing / total > 0.3 ? "high" : "medium", { missing, total });
  },
  (p) => {
    const lazy = p.$('img[loading="lazy"]').length;
    const total = p.$("img").length;
    if (total === 0) return R("img-lazy", "images", "Lazy loading", "pass", "Sem imagens.");
    return lazy > 0
      ? R("img-lazy", "images", "Lazy loading", "pass", `${lazy}/${total} imagens com lazy loading.`)
      : R("img-lazy", "images", "Lazy loading", "warn", "Nenhuma imagem com loading=lazy.");
  },
  // LINKS
  (_p, ctx) => {
    const broken = ctx.broken.length;
    if (broken === 0) return R("broken-links", "links", "Links quebrados", "pass", "Nenhum link quebrado (404) detectado.");
    return R("broken-links", "links", "Links quebrados", broken > 3 ? "fail" : "warn",
      `${broken} link(s) quebrado(s) detectado(s).`, broken > 3 ? "high" : "medium", { broken });
  },
  (_p, ctx) => {
    const internal = ctx.links.filter((l) => l.internal).length;
    return internal >= 3
      ? R("internal-links", "links", "Links internos", "pass", `${internal} links internos (boa interligação).`)
      : R("internal-links", "links", "Links internos", "warn", `Poucos links internos (${internal}).`);
  },
  (_p, ctx) => {
    const empty = ctx.links.filter((l) => !l.text).length;
    return empty === 0
      ? R("anchor-text", "links", "Texto âncora", "pass", "Todos os links têm texto âncora.")
      : R("anchor-text", "links", "Texto âncora", "warn", `${empty} link(s) sem texto âncora.`);
  },
  // SECURITY
  (p) => p.finalUrl.startsWith("https://")
    ? R("https", "security", "HTTPS", "pass", "Servido via HTTPS.")
    : R("https", "security", "HTTPS", "fail", "Site sem HTTPS.", "critical"),
  (p) => p.headers["strict-transport-security"]
    ? R("hsts", "security", "HSTS", "pass", "HSTS presente.")
    : R("hsts", "security", "HSTS", "warn", "Sem Strict-Transport-Security."),
  (p) => p.headers["content-security-policy"]
    ? R("csp", "security", "CSP", "pass", "Content-Security-Policy presente.")
    : R("csp", "security", "CSP", "warn", "Sem Content-Security-Policy."),
  (p) => p.headers["x-content-type-options"]
    ? R("nosniff", "security", "X-Content-Type-Options", "pass", "nosniff presente.")
    : R("nosniff", "security", "X-Content-Type-Options", "warn", "Sem X-Content-Type-Options: nosniff."),
  (p) => p.headers["x-frame-options"] || /frame-ancestors/i.test(p.headers["content-security-policy"] || "")
    ? R("clickjacking", "security", "Anti-clickjacking", "pass", "Proteção contra clickjacking presente.")
    : R("clickjacking", "security", "Anti-clickjacking", "warn", "Sem X-Frame-Options/frame-ancestors."),
  // SCHEMA
  (p) => {
    const ld = p.$('script[type="application/ld+json"]').length;
    return ld > 0
      ? R("jsonld", "schema", "JSON-LD", "pass", `${ld} bloco(s) de dados estruturados.`)
      : R("jsonld", "schema", "JSON-LD", "warn", "Sem dados estruturados (Schema.org/JSON-LD).");
  },
  // SOCIAL
  (p) => {
    const og = p.$('meta[property^="og:"]').length;
    return og >= 3
      ? R("opengraph", "social", "Open Graph", "pass", `${og} tags Open Graph.`)
      : R("opengraph", "social", "Open Graph", "warn", `Open Graph incompleto (${og} tags).`);
  },
  (p) => {
    const tw = p.$('meta[name^="twitter:"]').length;
    return tw >= 2
      ? R("twitter-card", "social", "Twitter Card", "pass", `${tw} tags Twitter Card.`)
      : R("twitter-card", "social", "Twitter Card", "warn", "Sem Twitter Card.");
  },
  // MOBILE
  (p) => {
    const vp = p.$('meta[name="viewport"]').attr("content") || "";
    return /width=device-width/.test(vp)
      ? R("viewport", "mobile", "Viewport", "pass", "Viewport responsivo configurado.")
      : R("viewport", "mobile", "Viewport", "fail", "Sem meta viewport responsivo.", "high");
  },
  // I18N
  (p) => {
    const lang = p.$("html").attr("lang");
    return lang
      ? R("html-lang", "i18n", "Idioma (lang)", "pass", `lang="${lang}".`)
      : R("html-lang", "i18n", "Idioma (lang)", "warn", "Atributo lang ausente no <html>.");
  },
  // CONTENT
  (p) => {
    const text = p.$("body").text().replace(/\s+/g, " ").trim();
    const words = text ? text.split(" ").length : 0;
    if (words < 200) return R("word-count", "content", "Volume de conteúdo", "warn", `Pouco conteúdo (${words} palavras).`, "medium", { words });
    return R("word-count", "content", "Volume de conteúdo", "pass", `${words} palavras de conteúdo.`, "info", { words });
  },
  (p) => {
    const h2 = p.$("h2").length, h3 = p.$("h3").length;
    return h2 + h3 >= 2
      ? R("heading-structure", "content", "Estrutura de headings", "pass", `Boa hierarquia (H2:${h2} H3:${h3}).`)
      : R("heading-structure", "content", "Estrutura de headings", "warn", "Estrutura de headings rasa.");
  },
  // A11Y
  (p) => {
    const inputs = p.$("input, select, textarea").length;
    const labels = p.$("label").length;
    if (inputs === 0) return R("form-labels", "a11y", "Labels de formulário", "pass", "Sem formulários.");
    return labels >= inputs
      ? R("form-labels", "a11y", "Labels de formulário", "pass", "Campos com labels.")
      : R("form-labels", "a11y", "Labels de formulário", "warn", `Possíveis campos sem label (${inputs} inputs / ${labels} labels).`);
  },
  // URL STRUCTURE
  (p) => {
    const u = new URL(p.finalUrl);
    if (u.pathname.length > 100) return R("url-length", "url", "Tamanho da URL", "warn", "URL muito longa.");
    if (/[A-Z]/.test(u.pathname)) return R("url-length", "url", "Estrutura da URL", "warn", "URL com maiúsculas.");
    if (/[_ ]/.test(u.pathname)) return R("url-length", "url", "Estrutura da URL", "warn", "URL com underscore/espaço (prefira hífen).");
    return R("url-length", "url", "Estrutura da URL", "pass", "URL limpa e amigável.");
  },
  // HTML VALIDATION
  (p) => /<!doctype html>/i.test(p.html.slice(0, 200))
    ? R("doctype", "htmlval", "DOCTYPE", "pass", "DOCTYPE HTML5 presente.")
    : R("doctype", "htmlval", "DOCTYPE", "warn", "DOCTYPE ausente ou não-HTML5."),
  (p) => p.$("meta[charset], meta[http-equiv='Content-Type']").length > 0
    ? R("charset", "htmlval", "Charset", "pass", "Charset declarado.")
    : R("charset", "htmlval", "Charset", "warn", "Charset não declarado."),
  // JS RENDERING
  (p) => {
    const bodyText = p.$("body").text().replace(/\s+/g, "").length;
    return bodyText > 200
      ? R("ssr-content", "js", "Conteúdo no HTML", "pass", "Conteúdo presente no HTML inicial (bom p/ SEO).")
      : R("ssr-content", "js", "Conteúdo no HTML", "warn", "Pouco conteúdo no HTML inicial (dependente de JS?).", "medium");
  },
  // REDIRECT
  (p) => p.url !== p.finalUrl
    ? R("redirect", "redirect", "Redirecionamento", "warn", `Redirecionou para ${p.finalUrl}.`, "low")
    : R("redirect", "redirect", "Redirecionamento", "pass", "Sem redirecionamento na URL informada."),
  // EEAT
  (p) => {
    const hasAuthor = p.$('meta[name="author"], [rel="author"], .author, [itemprop="author"]').length > 0;
    return hasAuthor
      ? R("author", "eeat", "Autoria", "pass", "Sinal de autoria presente.")
      : R("author", "eeat", "Autoria", "warn", "Sem sinal de autoria (E-E-A-T).");
  },
  // LEGAL
  (_p, ctx) => {
    const priv = ctx.links.some((l) => /privac|termos|terms|policy|cookie/i.test(l.href + l.text));
    return priv
      ? R("privacy", "legal", "Política de privacidade", "pass", "Link de privacidade/termos encontrado.")
      : R("privacy", "legal", "Política de privacidade", "warn", "Sem link de política de privacidade/termos.");
  },
  // GEO / AI READINESS
  (p) => {
    const semantic = p.$("main, article, section, nav, header, footer").length;
    return semantic >= 3
      ? R("semantic-html", "geo", "HTML semântico", "pass", "Boa estrutura semântica (bom p/ IA/GEO).")
      : R("semantic-html", "geo", "HTML semântico", "warn", "Pouca marcação semântica (main/article/section).");
  },
];

async function checkBroken(links: LinkStat[], limit: number): Promise<LinkStat[]> {
  const toCheck = links.slice(0, limit);
  const broken: LinkStat[] = [];
  await Promise.all(toCheck.map(async (l) => {
    try {
      // SSRF: nunca cheque links que apontem para hosts internos
      try { const h = new URL(l.href).hostname; if (isHostUnsafe(h)) { l.status = 0; return; } } catch { return; }
      const { res: r } = await buscarSeguro(l.href, { method: "HEAD", signal: AbortSignal.timeout(8000) });
      l.status = r.status;
      // alguns servidores não suportam HEAD → tenta GET leve
      if (r.status === 405 || r.status === 501) {
        const { res: g } = await buscarSeguro(l.href, { method: "GET", signal: AbortSignal.timeout(8000) });
        l.status = g.status;
      }
      if (l.status >= 400) { l.broken = true; broken.push(l); }
    } catch {
      l.status = 0; l.broken = true; broken.push(l);
    }
  }));
  return broken;
}

export async function runAudit(input: AuditInput): Promise<AuditResult> {
  const url = normalizeUrl(input.url);
  await assertPublicUrl(url); // SSRF: bloqueia metadata/loopback/redes internas
  const page = await fetchPage(url);
  const $ = page.$;
  const links = extractLinks($, page.finalUrl);
  const images = extractImages($);

  let broken: LinkStat[] = [];
  if (input.checkBrokenLinks !== false) {
    broken = await checkBroken(links, Math.min(input.maxPages ?? 25, 40));
  }

  const results: RuleResult[] = [];
  for (const rule of RULES) {
    try { results.push(rule(page, { links, images, broken })); }
    catch { /* regra falhou silenciosamente */ }
  }

  // score por categoria
  const catScores: CategoryScore[] = CATEGORIES.map((c) => {
    const rs = results.filter((r) => r.category === c.id);
    if (rs.length === 0) return { categoryId: c.id, name: c.name, score: 100, pass: 0, warn: 0, fail: 0 };
    const sum = rs.reduce((a, r) => a + STATUS_SCORE[r.status], 0);
    return {
      categoryId: c.id, name: c.name,
      score: Math.round(sum / rs.length),
      pass: rs.filter((r) => r.status === "pass").length,
      warn: rs.filter((r) => r.status === "warn").length,
      fail: rs.filter((r) => r.status === "fail").length,
    };
  });

  // overall ponderado por peso de categoria (só categorias com regras)
  let totalW = 0, weighted = 0;
  for (const c of CATEGORIES) {
    const cs = catScores.find((x) => x.categoryId === c.id)!;
    if (cs.pass + cs.warn + cs.fail === 0) continue;
    weighted += cs.score * c.weight; totalW += c.weight;
  }
  const overallScore = totalW ? Math.round(weighted / totalW) : 0;
  const grade = overallScore >= 90 ? "A" : overallScore >= 75 ? "B" : overallScore >= 50 ? "C" : overallScore >= 30 ? "D" : "F";

  const title = $("title").first().text().trim();
  const description = $('meta[name="description"]').attr("content")?.trim();
  const headings: Record<string, number> = {};
  ["h1", "h2", "h3", "h4", "h5", "h6"].forEach((h) => (headings[h] = $(h).length));
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();

  return {
    url,
    finalUrl: page.finalUrl,
    overallScore,
    grade,
    categories: catScores,
    results: results.sort((a, b) => {
      const ord = { fail: 0, warn: 1, pass: 2 } as Record<RuleStatus, number>;
      return ord[a.status] - ord[b.status];
    }),
    meta: {
      title, titleLength: title.length,
      description, descriptionLength: description?.length ?? 0,
      h1Count: headings.h1, headings,
      wordCount: bodyText ? bodyText.split(" ").length : 0,
      canonical: $('link[rel="canonical"]').attr("href"),
      robots: $('meta[name="robots"]').attr("content"),
      lang: $("html").attr("lang"),
      viewport: $('meta[name="viewport"]').attr("content"),
      statusCode: page.status,
      responseTimeMs: page.responseTimeMs,
      httpsOk: page.finalUrl.startsWith("https://"),
      pageSizeKb: Math.round(Buffer.byteLength(page.html, "utf8") / 1024),
    },
    links: {
      internal: links.filter((l) => l.internal).length,
      external: links.filter((l) => !l.internal).length,
      broken,
      total: links.length,
    },
    images: {
      total: images.length,
      missingAlt: images.filter((i) => !i.hasAlt).length,
      list: images.slice(0, 50),
    },
    crawledPages: 1,
    timestamp: new Date().toISOString(),
  };
}
