import Link from "next/link";
import { HeroAudit } from "@/components/HeroAudit";
import { Pricing } from "@/components/Pricing";
import { Logo } from "@/components/ui";
import { CATEGORIES } from "@/lib/audit/engine";
import {
  Gauge, Link2, ImageOff, ShieldCheck, FileText, LayoutDashboard,
  Zap, Search, Bot, Globe, ArrowRight, Star,
} from "lucide-react";

export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: Gauge, title: "SEO Score de 0 a 100", desc: "Nota geral ponderada em 20 categorias — do técnico ao conteúdo, imagens e Core Web Vitals." },
  { icon: Link2, title: "Links quebrados (404)", desc: "Mapeamos links internos e externos e apontamos cada link quebrado que prejudica seu SEO." },
  { icon: ImageOff, title: "Imagens sem ALT", desc: "Encontre imagens sem atributo ALT, sem lazy-loading e oportunidades de otimização." },
  { icon: Search, title: "Meta tags e headings", desc: "Title, description, H1–H6, densidade e estrutura — tudo validado automaticamente." },
  { icon: Zap, title: "Velocidade e Core Web Vitals", desc: "Tempo de resposta, tamanho da página, compressão e cache analisados em cada auditoria." },
  { icon: ShieldCheck, title: "Segurança técnica", desc: "HTTPS, HSTS, CSP, cabeçalhos e proteção contra clickjacking checados em segundos." },
  { icon: FileText, title: "Relatórios PDF white-label", desc: "Exporte auditorias com o logo e as cores da sua agência para entregar ao cliente." },
  { icon: Bot, title: "AI / GEO Readiness", desc: "Avaliamos a prontidão do seu site para motores generativos (IA) e dados estruturados." },
];

export default function Home() {
  return (
    <div className="hero-bg min-h-screen">
      {/* NAV */}
      <header className="sticky top-0 z-40 border-b border-bd/60 backdrop-blur-lg">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Logo />
          <nav className="hidden items-center gap-7 text-sm text-mut md:flex">
            <a href="#recursos" className="hover:text-txt">Recursos</a>
            <a href="#categorias" className="hover:text-txt">Análise</a>
            <a href="#precos" className="hover:text-txt">Preços</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-mut hover:text-txt">Entrar</Link>
            <Link href="/register" className="rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2 text-sm font-bold text-bg">Começar grátis</Link>
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="grid-lines relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 pb-20 pt-16 text-center">
          <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-bd bg-card px-3 py-1 text-xs text-mut">
            <Star className="h-3.5 w-3.5 text-acc" /> Auditoria técnica de SEO em segundos — 20 categorias, 256 verificações
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Descubra o que está <span className="gradient-text">travando o SEO</span> do seu site
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-mut">
            Rastreie qualquer domínio, receba um SEO Score completo, encontre links quebrados e problemas
            técnicos — e entregue relatórios PDF profissionais para seus clientes.
          </p>
          <div className="mt-8"><HeroAudit /></div>
        </div>
      </section>

      {/* LOGOS / social proof */}
      <section className="border-y border-bd/50 bg-bg2/40 py-6">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 text-center text-xs text-mut">
          <span>Usado por agências e profissionais de SEO</span>
          <span className="flex items-center gap-1"><Globe className="h-4 w-4" /> Rastreamento até 5.000 páginas</span>
          <span className="flex items-center gap-1"><Zap className="h-4 w-4" /> Resultados em segundos</span>
          <span className="flex items-center gap-1"><FileText className="h-4 w-4" /> PDF white-label</span>
        </div>
      </section>

      {/* RECURSOS */}
      <section id="recursos" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-center text-3xl font-bold">Tudo que uma auditoria de SEO precisa</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-mut">Do técnico ao conteúdo — uma plataforma completa para encontrar e corrigir problemas de SEO.</p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass rounded-2xl p-5 transition hover:border-acc/40">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-acc/10"><f.icon className="h-5 w-5 text-acc" /></div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-mut">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIAS */}
      <section id="categorias" className="border-y border-bd/50 bg-bg2/30 py-20">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="text-center text-3xl font-bold">20 categorias analisadas em cada auditoria</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-mut">Cada categoria tem peso próprio no SEO Score final, seguindo as melhores práticas de SEO técnico.</p>
          <div className="mt-10 flex flex-wrap justify-center gap-2.5">
            {CATEGORIES.map((c) => (
              <span key={c.id} className="glass rounded-full px-4 py-2 text-sm">
                {c.name} <span className="ml-1 text-xs text-acc">{c.weight}%</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* PREÇOS */}
      <section id="precos" className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="text-center text-3xl font-bold">Planos para cada tamanho de operação</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-mut">Comece grátis. Escale conforme cresce. Cancele quando quiser.</p>
        <div className="mt-10"><Pricing /></div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-5 pb-20">
        <div className="glass-strong rounded-3xl p-10 text-center">
          <h2 className="text-3xl font-bold">Audite seu site agora — grátis</h2>
          <p className="mx-auto mt-3 max-w-md text-mut">7 dias de acesso completo, sem cartão. Depois escolha o plano ideal.</p>
          <Link href="/register" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-acc to-acc2 px-6 py-3 font-bold text-bg">
            Criar conta grátis <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-bd/60 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 text-sm text-mut sm:flex-row">
          <Logo size={26} />
          <div className="flex gap-6">
            <a href="#precos" className="hover:text-txt">Preços</a>
            <Link href="/login" className="hover:text-txt">Entrar</Link>
            <a href="/api/preview" className="hover:text-txt" onClick={(e) => e.preventDefault()}>API</a>
          </div>
          <span>© {new Date().getFullYear()} AuditSEO</span>
        </div>
      </footer>
    </div>
  );
}
