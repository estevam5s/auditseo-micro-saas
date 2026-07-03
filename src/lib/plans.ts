// Planos do AuditSEO — gating por limites (nunca por GB). Preços em R$; anual = mensal*12*0.8.
// Os price IDs do Stripe são semeados no Supabase (tabela plans) pela skill /saas.

export type PlanSlug = "inicial" | "starter" | "pro" | "enterprise" | "vitalicio";

export interface PlanLimits {
  domains: number;        // -1 = ilimitado
  pagesPerAudit: number;
  auditsPerMonth: number; // -1 = ilimitado
  pdf: boolean;
  whiteLabel: boolean;
  scheduled: boolean;     // crawling programado
  apiAccess: boolean;
  historyDays: number;    // -1 = permanente
  support: string;
}

export interface Plan {
  slug: PlanSlug;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  lifetime?: number;
  featured?: boolean;
  limits: PlanLimits;
  features: string[];
}

export const PLANS: Plan[] = [
  {
    slug: "inicial", name: "Inicial", tagline: "Para experimentar",
    monthly: 0, yearly: 0,
    limits: { domains: 1, pagesPerAudit: 25, auditsPerMonth: 3, pdf: false, whiteLabel: false, scheduled: false, apiAccess: false, historyDays: 7, support: "FAQ" },
    features: [
      "1 domínio monitorado", "25 páginas por auditoria", "3 auditorias por mês",
      "20 categorias de análise + SEO Score", "Relatório na tela (findings por severidade)", "Histórico de 7 dias",
    ],
  },
  {
    slug: "starter", name: "Starter", tagline: "Para freelancers e sites pequenos",
    monthly: 49, yearly: 470,
    limits: { domains: 3, pagesPerAudit: 100, auditsPerMonth: 30, pdf: true, whiteLabel: false, scheduled: false, apiAccess: false, historyDays: 30, support: "E-mail" },
    features: [
      "3 domínios monitorados", "100 páginas por auditoria", "30 auditorias por mês",
      "Exportação de relatório PDF", "Links quebrados (404) + mapa de links", "Core Web Vitals + velocidade",
      "Histórico de 30 dias", "Suporte por e-mail",
    ],
  },
  {
    slug: "pro", name: "Pro", tagline: "Para agências e profissionais", featured: true,
    monthly: 129, yearly: 1238,
    limits: { domains: 10, pagesPerAudit: 500, auditsPerMonth: -1, pdf: true, whiteLabel: true, scheduled: true, apiAccess: true, historyDays: 180, support: "Prioritário" },
    features: [
      "10 domínios monitorados", "500 páginas por auditoria", "Auditorias ilimitadas",
      "Relatório PDF white-label (logo + cores)", "Auditorias agendadas (crawling programado)",
      "Recálculo de SEO Score + varredura de links", "API + webhooks", "Histórico de 180 dias", "Suporte prioritário",
    ],
  },
  {
    slug: "enterprise", name: "Enterprise", tagline: "Para SEO em escala",
    monthly: 499, yearly: 4790,
    limits: { domains: -1, pagesPerAudit: 5000, auditsPerMonth: -1, pdf: true, whiteLabel: true, scheduled: true, apiAccess: true, historyDays: 365, support: "Dedicado + SLA" },
    features: [
      "Domínios ilimitados", "5.000 páginas por auditoria", "Auditorias ilimitadas",
      "White-label completo", "Monitoramento contínuo + alertas", "API + webhooks + SSO",
      "Histórico de 365 dias", "Suporte dedicado + SLA",
    ],
  },
  {
    slug: "vitalicio", name: "Vitalício", tagline: "Pague uma vez, use para sempre",
    monthly: 0, yearly: 0, lifetime: 2997,
    limits: { domains: 10, pagesPerAudit: 1000, auditsPerMonth: 500, pdf: true, whiteLabel: true, scheduled: true, apiAccess: true, historyDays: -1, support: "Prioritário" },
    features: [
      "Pagamento único — sem mensalidade", "10 domínios monitorados", "1.000 páginas por auditoria",
      "500 auditorias por mês", "Relatório PDF white-label", "Auditorias agendadas + API",
      "Histórico permanente", "Atualizações incluídas",
    ],
  },
];

export const planBySlug = (slug?: string): Plan =>
  PLANS.find((p) => p.slug === slug) ?? PLANS[0];

// Plano sintético do ADMIN: acesso irrestrito.
export const ADMIN_PLAN: Plan = {
  slug: "enterprise", name: "Admin", tagline: "Acesso total",
  monthly: 0, yearly: 0,
  limits: { domains: -1, pagesPerAudit: 5000, auditsPerMonth: -1, pdf: true, whiteLabel: true, scheduled: true, apiAccess: true, historyDays: -1, support: "—" },
  features: ["Acesso irrestrito"],
};

export function effectivePlan(profile?: { plan_slug?: string | null; role?: string | null } | null): Plan {
  if (profile?.role === "admin") return ADMIN_PLAN;
  return planBySlug(profile?.plan_slug ?? undefined);
}

// Status de trial/assinatura: retorna se as rotas de scan/relatório estão liberadas.
export interface AccessState {
  plan: Plan;
  active: boolean;      // pode rodar scan/gerar relatório
  trialing: boolean;
  trialEndsAt?: string | null;
  reason?: string;
}

export function resolveAccess(profile: any, subscription: any): AccessState {
  const plan = effectivePlan(profile);
  if (profile?.role === "admin") return { plan, active: true, trialing: false };

  const status = subscription?.status;
  // Assinatura paga ativa (ou trialing da Stripe) libera tudo.
  if (status === "active" || status === "trialing") return { plan, active: true, trialing: status === "trialing" };

  // Trial de 7 dias por conta (sem assinatura): trial_ends_at no profile.
  const trialEndsAt = profile?.trial_ends_at;
  if (trialEndsAt) {
    const ends = new Date(trialEndsAt).getTime();
    if (Date.now() < ends) return { plan: planBySlug("pro"), active: true, trialing: true, trialEndsAt };
    return { plan: planBySlug("inicial"), active: false, trialing: false, trialEndsAt, reason: "Trial de 7 dias expirado. Escolha um plano para continuar." };
  }
  // Sem trial e sem assinatura → plano inicial (limitado, mas scan liberado dentro do limite grátis).
  return { plan: planBySlug("inicial"), active: true, trialing: false };
}
