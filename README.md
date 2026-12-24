<div align="center">

<img src="public/brand/logo-horizontal.svg" alt="AuditSEO" width="400" />

# AuditSEO — Auditoria Técnica de SEO em Segundos

**Rastreie qualquer site e receba um SEO Score com correções priorizadas: Core Web Vitals, meta tags, links e mais — auditoria técnica automática, com domínios e planos.**

O **AuditSEO** faz **auditoria técnica de SEO** de qualquer site: rastreia as páginas (Cheerio), analisa **meta tags**, **Core Web Vitals**, estrutura e **links**, e devolve um **SEO Score** com correções **priorizadas**. Gerencie **domínios**, acompanhe a evolução e trabalhe com planos.

🔗 **Produção:** [seo-micro-saas.vercel.app](https://seo-micro-saas.vercel.app)

<br/>

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind_CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Cheerio](https://img.shields.io/badge/Cheerio-E88C1F?style=for-the-badge&logo=jquery&logoColor=white)
![SEO](https://img.shields.io/badge/SEO-47A248?style=for-the-badge&logo=googlesearchconsole&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

</div>

---

## Marca

<img src="public/brand/simbolo.svg" alt="Símbolo da AuditSEO" width="96" />

O símbolo junta um círculo laranja (a lente que examina) e uma página azul-marinho com o lado
esquerdo recortado pela curva do círculo: a auditoria encostando na página. O nome é escrito em
Poppins Bold, "Audit" em azul-marinho e "SEO" em laranja.

| Cor | Hex | Uso |
|---|---|---|
| Laranja | `#F04A16` | círculo, "SEO", botões e destaques |
| Azul-marinho | `#1F2537` | página do símbolo, topo do site, textos |
| Azul-marinho escuro | `#161B2A` | rodapé |

Arquivos: `public/brand/` (símbolo colorido, com página branca e preto; logo horizontal claro e branco),
`public/logo.svg` (símbolo para fundo escuro), `public/brand-logo.png` (ícone quadrado 1024 px),
`public/favicon.svg`, `src/app/icon.png`, `src/app/apple-icon.png` e `src/app/favicon.ico`. No código,
o componente `Logo` em `src/components/ui.tsx` (`tone="dark"` ou `"light"`). Tamanho mínimo: 16 px.

## 🎯 O que é o AuditSEO

Um **auditor de SEO técnico**: aponta o que está travando o ranqueamento de um site (tags, performance, links, estrutura) e prioriza as correções por impacto.

## 👥 Para quem serve

- **Agências e freelancers de marketing/SEO**.
- **Donos de site** que querem melhorar o ranqueamento.
- Quem precisa de **relatório de SEO** rápido e acionável.

## ✨ Funcionalidades

- **Auditoria de SEO** — rastreio e análise (`/app/audit`, `/api/audit`)
- **SEO Score** — nota com correções priorizadas
- **Domínios** — gestão e monitoramento (`/app/domains`, `/api/domains`)
- **Configurações e perfil** — (`/app/settings`, `/api/profile`)
- **Admin** — produtos, financeiro, permissões, assinaturas
- **Billing** — planos (`/app/billing`)

## 💳 Billing (Stripe)

`/api/checkout` → `/api/webhook` (assinado) → `/api/portal`. Nº de domínios/auditorias por plano.

## 🧰 Stack tecnológica

- **Next.js** (App Router) · **React** · **TypeScript**
- **Tailwind CSS** + **lucide-react**
- **Supabase** (`@supabase/ssr`, Postgres, Auth, RLS)
- **Cheerio** (crawling/parse) · **Stripe** · **Vercel**

## 🧭 Rotas principais

- **Público**: `/`, `/login`, `/register`, `/legal/[doc]`
- **App**: `/app`, `/app/audit`, `/app/domains`, `/app/settings`, `/app/billing`
- **Admin**: `/admin` + `products`, `financial`, `permissions`, `subscriptions`
- **API**: `/api/audit`, `/api/domains`, `/api/profile`, `/api/checkout`, `/api/subscription`, `/api/portal`, `/api/webhook`, `/api/admin`

## 🔐 Variáveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## ▶️ Como rodar localmente

```bash
npm install\ncp .env.example .env.local   # preencha as variáveis\nnpm run dev
```

## 📜 Scripts

| Script | Ação |\n|---|---|\n| `npm run dev` | desenvolvimento |\n| `npm run build` | build de produção |\n| `npm run start` | sobe o build |\n| `npm run lint` | lint |

## 🛡️ Segurança

- Autenticação e isolamento de dados por conta (RLS no Supabase).\n- Webhooks de pagamento assinados; chave `service_role` restrita ao servidor.\n- 2FA quando disponível e boas práticas de headers/CSP.

## 🗺️ Roadmap

- Monitoramento contínuo e alertas de regressão
- Comparação com concorrentes
- Sugestões de conteúdo por IA
- Exportação PDF do relatório

## 📄 Licença

Projeto proprietário. Todos os direitos reservados ao autor.

---

<div align="center">
Feito com ❤ · <a href="https://seo-micro-saas.vercel.app">seo-micro-saas.vercel.app</a>
</div>
