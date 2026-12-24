# Relatório de Segurança — AuditSEO

**Data:** 2026-07-03 · **Escopo:** app Next.js 15 + Supabase + Stripe (uso autorizado, defensivo, não-destrutivo)
**Alvo:** https://seo-micro-saas.vercel.app · Supabase `bvhshiulodbejhdvlgwk`

## Sumário executivo

Postura de segurança **forte**. RLS efetivo (nenhuma tabela com leitura anônima), webhook Stripe
valida assinatura, nenhum segredo no código rastreado ou no histórico git. Como o produto **busca
URLs arbitrárias do usuário server-side** (auditoria, inclusive a rota pública `/api/preview`), foi
adicionado proativamente um **guard SSRF** e o header `X-Powered-By` foi removido. Todos os itens
foram reexecutados (retest) confirmando as correções.

## Findings & correções

### ✅ Hardening — SSRF no engine de auditoria (A10) — implementado proativamente
- **Risco:** `runAudit()` e a varredura de links quebrados fazem `fetch()` em URLs do usuário. A rota
  **pública** `/api/preview` (a "ferramenta grátis" da landing) poderia ser abusada para atingir
  `169.254.169.254` (metadata da cloud), `localhost`, redes privadas.
- **Correção:** `src/lib/audit/ssrf-guard.ts` — `assertPublicUrl()` resolve DNS e bloqueia
  loopback/link-local/privados/ULA/IPv4-mapeado + hosts internos; aplicado na entrada do audit e em
  cada link antes do HEAD.
- **Retest (live):** `POST /api/preview` com `169.254.169.254`, `localhost`, `127.0.0.1` → **bloqueado** (não busca).

### ✅ Corrigido — X-Powered-By exposto (A05 · LOW)
- `poweredByHeader: false` no next.config.mjs. Retest: header removido.

### ✅ OK — RLS / PostgREST (A01)
- Nenhuma tabela (`profiles`, `domains`, `audits`, `subscriptions`…) legível anonimamente. Todas as
  tabelas de domínio têm RLS por `auth.uid()`; policies de admin via `is_admin()`.

### ✅ OK — Webhook Stripe (A08)
- `POST /api/webhook` sem assinatura → 400 (valida `constructEvent`) + idempotência via `payment_events`.

### ✅ OK — Segredos
- Nenhum `sk_live`/`service_role`/secret Google/chave privada em arquivos rastreados nem no histórico
  git. `.env.local`/`config.json`/`supabase.txt` gitignored. As 6 ocorrências do scanner são LOW
  (chaves `anon`/`NEXT_PUBLIC_*` públicas e falsos positivos).

### ✅ OK — Headers de segurança
- CSP (allowlist Supabase/Stripe), X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, HSTS
  (2 anos) já configurados no next.config.mjs.

## Gating / abuso
- Rotas de varredura (`/api/audit`) e geração de relatório exigem sessão + verificam ownership +
  gating de plano/trial. `/api/preview` é pública mas **resumida** (não persiste, sem links quebrados)
  e agora protegida contra SSRF.

## Residual (aceito · LOW)
- **CSP com `unsafe-inline`/`unsafe-eval`:** exigido pelo runtime do Next sem nonce. Risco baixo.

## Mapa OWASP 2021
A01 ✅ · A02 ✅ (HSTS) · A03 (CSP mitiga XSS) · A05 ✅ · A08 ✅ · A10 ✅ (SSRF bloqueado)
