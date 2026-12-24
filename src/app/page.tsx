import Link from "next/link";
import { HeroAudit } from "@/components/HeroAudit";
import { Logo } from "@/components/ui";
import { CATEGORIES } from "@/lib/audit/engine";
import {
  Gauge, Link2, ImageOff, ShieldCheck, FileText, Zap, Search, Bot, Globe, ArrowRight, Check,
  ChevronRight, Code2, Server, Smartphone, Share2, Braces, TrendingUp, Clock, MonitorSmartphone,
  Award, CalendarClock, History, Users, Store, ClipboardList, Lock,
} from "lucide-react";
import { ScrollFX } from "@/components/landing/scroll-fx";
import { ScHeader, ScEffects } from "@/components/landing/sc-header";
import { ScPricing } from "@/components/landing/sc-pricing";
import { NetworkBg, RoundIcon, HeroArt, GearsArt, EmblemArt, BlockArt, MonitorArt, ReportArt } from "@/components/landing/sc-art";

export const dynamic = "force-dynamic";

// Recursos com ícone redondo (ao lado do painel de auditoria grátis).
const FEATURES = [
  { icon: Gauge, color: "#7FA3C6", title: "SEO Score de 0 a 100", desc: "Nota geral ponderada em 20 categorias, do técnico ao conteúdo, imagens e Core Web Vitals." },
  { icon: Link2, color: "#F2C14E", title: "Links quebrados (404)", desc: "Mapeamos links internos e externos e apontamos cada link quebrado que prejudica seu SEO." },
  { icon: Search, color: "#E58A62", title: "Meta tags e headings", desc: "Title, description, H1 a H6, densidade e estrutura, tudo validado automaticamente." },
  { icon: ImageOff, color: "#4A4850", title: "Imagens sem ALT", desc: "Encontre imagens sem atributo ALT, sem lazy-loading e oportunidades de otimização." },
  { icon: Zap, color: "#F2C14E", title: "Velocidade e Core Web Vitals", desc: "Tempo de resposta, tamanho da página, compressão e cache analisados em cada auditoria." },
  { icon: ShieldCheck, color: "#7FA3C6", title: "Segurança técnica", desc: "HTTPS, HSTS, CSP, cabeçalhos e proteção contra clickjacking checados em segundos." },
];

// Faixa escura: o que o relatório entrega.
const BAND = [
  { icon: TrendingUp, t: "Correções priorizadas pelo impacto no ranqueamento" },
  { icon: Clock, t: "Resultado em segundos, sem instalar nada no site" },
  { icon: MonitorSmartphone, t: "Verificação de mobile, idioma e HTML semântico" },
  { icon: Bot, t: "Prontidão para buscadores com IA (AI/GEO Readiness)" },
];

// Blocos coloridos: as frentes da auditoria.
const SERVICES = [
  { icon: Code2, color: "#E0562C", t: "SEO on-page" },
  { icon: Server, color: "#E58232", t: "SEO técnico" },
  { icon: Zap, color: "#EBB536", t: "Performance" },
  { icon: Link2, color: "#B9CF45", t: "Links e redirecionamentos" },
  { icon: ImageOff, color: "#8FC651", t: "Imagens e conteúdo" },
  { icon: ShieldCheck, color: "#68D391", t: "Segurança" },
  { icon: Braces, color: "#24524B", t: "Dados estruturados" },
  { icon: Smartphone, color: "#4FA6CF", t: "Mobile e acessibilidade" },
];

// Colunas com as verificações reais do motor de auditoria.
const CHECKS = [
  { icon: Code2, color: "#E0562C", t: "SEO on-page", items: ["Title tag", "Meta description", "Tag H1", "Canonical"] },
  { icon: Server, color: "#7FA3C6", t: "SEO técnico", items: ["Status HTTP", "Content-Type", "Página indexável", "Crawlability"] },
  { icon: Zap, color: "#EBB536", t: "Performance", items: ["Tempo de resposta", "Tamanho do HTML", "Compressão", "Cache-Control"] },
  { icon: Link2, color: "#4A4850", t: "Links", items: ["Links quebrados", "Links internos", "Texto âncora", "Redirecionamentos"] },
  { icon: Globe, color: "#7FA3C6", t: "Imagens e conteúdo", items: ["Atributos ALT", "Lazy loading", "Volume de conteúdo", "Estrutura de headings"] },
  { icon: ShieldCheck, color: "#E0562C", t: "Segurança", items: ["HTTPS", "HSTS", "CSP", "Anti-clickjacking"] },
  { icon: Share2, color: "#EBB536", t: "Social e dados estruturados", items: ["Open Graph", "Twitter Card", "JSON-LD", "Autoria (E-E-A-T)"] },
  { icon: Bot, color: "#4A4850", t: "Mobile, idioma e IA", items: ["Viewport", "Idioma (lang)", "HTML semântico", "Labels de formulário"] },
];

const MONITOR = [
  { icon: Globe, color: "#4A4850", t: "Domínios monitorados", d: "Cadastre os sites que você cuida e acompanhe cada um no painel." },
  { icon: CalendarClock, color: "#F2C14E", t: "Auditorias agendadas", d: "Rastreamento programado para pegar problemas antes do cliente." },
  { icon: History, color: "#E58A62", t: "Histórico de auditorias", d: "Compare a nota de hoje com a das auditorias anteriores." },
];

const AUDIENCE = [
  { icon: Users, color: "#E0562C", t: "Agências e freelancers", d: "Relatórios com a sua marca para entregar aos clientes e mostrar o trabalho feito." },
  { icon: Store, color: "#4FA6CF", t: "Donos de site", d: "Entenda o que está segurando o ranqueamento e o que corrigir primeiro." },
  { icon: ClipboardList, color: "#8FC651", t: "Quem precisa de relatório", d: "Um relatório de SEO rápido e acionável, em PDF, em poucos segundos." },
];

function Title({ children, text, light = false, emblem = false }: { children: React.ReactNode; text?: string; light?: boolean; emblem?: boolean }) {
  return (
    <div className="sc-reveal mx-auto max-w-3xl text-center">
      {emblem && <EmblemArt className="mx-auto mb-2 h-24 w-36" />}
      <h2 className={`text-[2rem] font-medium leading-tight sm:text-[2.8rem] ${light ? "text-white" : "sc-title"}`}>{children}</h2>
      <span className="sc-rule mx-auto mt-6 !w-[70px]" />
      {text && <p className={`mt-8 text-[16px] leading-8 sm:text-[17px] ${light ? "text-white/70" : ""}`}>{text}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <div className="sc min-h-screen overflow-x-clip">
      <ScrollFX />
      <ScHeader />
      <ScEffects />

      {/* HERO */}
      <section id="inicio" className="relative isolate overflow-hidden bg-[#1F2537] text-white">
        <NetworkBg />
        <span className="sc-bubble sc-float left-[17%] top-[10%] h-16 w-16" />
        <span className="sc-bubble sc-float-slow left-[58%] top-[14%] h-32 w-32" />
        <span className="sc-bubble sc-float right-[9%] top-[24%] h-20 w-20" />
        <span className="sc-bubble sc-float-slow bottom-[10%] left-[44%] h-28 w-28" />
        <div className="sc-wrap relative grid items-center gap-10 pb-24 pt-14 lg:grid-cols-[0.8fr_1.2fr] lg:pb-32 lg:pt-20">
          <HeroArt className="sc-float-slow mx-auto w-full max-w-[300px] sm:max-w-[400px] lg:max-w-none" />
          <div className="text-center">
            <h1>
              <span className="block font-[Poppins] text-[3.2rem] font-bold uppercase leading-none tracking-[0.01em] sm:text-[5.2rem] xl:text-[6.4rem]">AuditSEO</span>
              <span className="mt-3 block font-[Poppins] text-[1.45rem] font-light leading-snug text-white/95 sm:text-[2.2rem] xl:text-[2.6rem]">descubra o que trava o SEO do seu site</span>
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-[16px] leading-8 text-white/80 sm:text-[17px]">
              Rastreie qualquer domínio, receba um SEO Score completo, encontre links quebrados e problemas
              técnicos, e entregue relatórios PDF profissionais para seus clientes.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <a href="#auditoria" className="sc-btn sc-btn-orange !px-10 !py-4">Auditar meu site</a>
              <Link href="/login" className="sc-btn sc-btn-line !px-10 !py-4">Entrar</Link>
            </div>
          </div>
        </div>
      </section>

      {/* RECURSOS + AUDITORIA GRÁTIS */}
      <section id="recursos" className="scroll-mt-20">
        <div className="sc-wrap grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
          <div className="py-20 lg:py-24">
            <div className="sc-reveal">
              <h2 className="sc-title text-[1.9rem] font-medium leading-tight sm:text-[2.4rem]">Tudo que uma auditoria de SEO precisa</h2>
              <span className="sc-rule mt-5 !w-[70px]" />
              <p className="mt-6 max-w-xl text-[16px] leading-8">Do técnico ao conteúdo: uma plataforma completa para encontrar e corrigir os problemas de SEO do seu site.</p>
            </div>
            <div className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <div key={f.title} className="sc-reveal flex gap-6">
                  <RoundIcon icon={f.icon} color={f.color} size={76} />
                  <div>
                    <h3 className="sc-title text-[19px] font-medium">{f.title}</h3>
                    <p className="mt-3 text-[15px] leading-7">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <aside id="auditoria" className="relative -mx-5 scroll-mt-24 overflow-hidden bg-[#F1F1F1] px-7 py-14 sm:mx-0 sm:px-10 lg:py-20">
            <svg aria-hidden viewBox="0 0 300 160" className="pointer-events-none absolute bottom-0 left-0 w-full opacity-[0.12]">
              {[30, 80, 130, 180, 230].map((x, i) => (
                <g key={x} stroke="#2B2F3A" strokeWidth="2" fill="none">
                  <path d={`M${x} 160 V${110 - i * 12} M${x - 16} ${126 - i * 12} L${x} ${106 - i * 12} L${x + 16} ${126 - i * 12}`} />
                </g>
              ))}
            </svg>
            <div className="relative">
              <h2 className="sc-title text-[1.6rem] font-medium leading-snug">Auditoria grátis do seu site</h2>
              <span className="sc-rule mt-4 !w-[50px]" />
              <p className="mt-5 text-[15px] leading-7">Informe o endereço e veja na hora a nota, as falhas e os avisos mais importantes.</p>
              <div className="mt-7"><HeroAudit variant="panel" /></div>
            </div>
          </aside>
        </div>
      </section>

      {/* FAIXA ESCURA */}
      <section className="relative isolate overflow-hidden bg-[#161B2A] text-white">
        <NetworkBg seed={13} stroke="rgba(255,255,255,.05)" dot="rgba(255,255,255,.06)" />
        <div className="sc-wrap relative grid items-center gap-12 py-24 lg:grid-cols-2 lg:py-28">
          <GearsArt className="sc-reveal mx-auto w-full max-w-[460px]" />
          <div className="sc-reveal">
            <h2 className="text-[2rem] font-semibold leading-tight sm:text-[2.7rem]">Fique no topo e receba mais tráfego no seu site</h2>
            <span className="sc-rule mt-6 !w-[70px]" />
            <ul className="mt-10 space-y-6">
              {BAND.map((b) => (
                <li key={b.t} className="flex items-center gap-5 text-[17px] sm:text-[19px]">
                  <b.icon className="h-7 w-7 shrink-0" strokeWidth={1.5} />{b.t}
                </li>
              ))}
            </ul>
            <a href="#precos" className="sc-btn sc-btn-orange sc-btn-sq mt-12 !px-9 !py-4">Ver os planos <ArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>

      {/* SERVIÇOS: blocos coloridos */}
      <section id="servicos" className="scroll-mt-20 py-24 lg:py-28">
        <div className="sc-wrap">
          <Title emblem text="Cada auditoria passa por oito frentes. Juntas, elas formam o SEO Score do seu site e a lista do que corrigir.">O que o AuditSEO verifica</Title>
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8 lg:grid-cols-4">
            {SERVICES.map((s) => (
              <a key={s.t} href="#categorias" className="sc-reveal group block">
                <div className="grid aspect-[11/12] place-items-center overflow-hidden transition-transform duration-300 group-hover:-translate-y-1.5" style={{ background: s.color }}>
                  <div className="scale-[.72] transition-transform duration-500 group-hover:scale-[.8] sm:scale-100 sm:group-hover:scale-110"><BlockArt icon={s.icon} /></div>
                </div>
                <h3 className="sc-title mt-5 text-center text-[15px] font-medium sm:text-[18px]">{s.t}</h3>
              </a>
            ))}
          </div>
          <div className="mt-14 text-center">
            <a href="#categorias" className="sc-btn sc-btn-orange sc-btn-sq !px-10 !py-4">Ver todas as verificações <ArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>

      {/* CATEGORIAS: colunas com checks */}
      <section id="categorias" className="scroll-mt-20 border-t border-[#EFEFEF] py-24 lg:py-28">
        <div className="sc-wrap">
          <Title text="As verificações abaixo rodam em cada página rastreada. Cada problema encontrado vem com a severidade e a explicação do que fazer.">O que leva seu site a ótimos resultados</Title>
          <div className="mt-20 grid gap-x-10 gap-y-16 sm:grid-cols-2 lg:grid-cols-4">
            {CHECKS.map((c) => (
              <div key={c.t} className="sc-reveal">
                <c.icon className="h-12 w-12" style={{ color: c.color }} strokeWidth={1.4} />
                <h3 className="sc-title mt-7 text-[21px] font-semibold">{c.t}</h3>
                <ul className="mt-7 space-y-4">
                  {c.items.map((i) => (
                    <li key={i} className="flex items-center gap-4 text-[16px]"><Check className="h-4 w-4 shrink-0 text-[#F04A16]" strokeWidth={2.5} />{i}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="sc-reveal mt-20 border border-[#EFEFEF] bg-[#FAFAFA] px-6 py-8 sm:px-10">
            <p className="sc-title font-[Poppins] text-[17px] font-semibold">Peso de cada categoria no SEO Score</p>
            <ul className="mt-5 flex flex-wrap gap-2.5">
              {CATEGORIES.map((c) => (
                <li key={c.id} className="rounded-full border border-[#E3E3E3] bg-white px-3.5 py-1.5 text-[13px] text-[#4A4A4A]">
                  {c.name} <b className="ml-1 font-semibold text-[#F04A16]">{c.weight}%</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* COMO FUNCIONA (relatório + texto) */}
      <section className="relative overflow-hidden bg-white">
        <div className="grid lg:grid-cols-2">
          <ReportArt className="sc-reveal min-h-[460px]" />
          <div className="sc-reveal relative px-6 py-20 sm:px-14 lg:py-28">
            <Award aria-hidden className="absolute left-6 top-14 h-24 w-24 text-[#F1F1F1] sm:left-14" strokeWidth={1.2} />
            <p className="relative text-[15px]">Do rastreamento ao plano de ação</p>
            <h2 className="sc-title relative mt-2 text-[2rem] font-medium leading-tight sm:text-[2.6rem]">Veja como a auditoria funciona</h2>
            <p className="mt-8 text-[16px] leading-8">
              Você informa o endereço do site. O AuditSEO rastreia as páginas, aplica 256 verificações em 20 categorias
              e calcula o SEO Score, com peso maior para o que mais afeta o ranqueamento.
            </p>
            <p className="mt-5 text-[16px] leading-8">
              Cada problema aparece com a severidade e a explicação do que corrigir. No fim, o relatório pode ser baixado
              em PDF, com a sua marca nos planos com white-label.
            </p>
            <a href="#auditoria" className="sc-btn sc-btn-orange sc-btn-sq mt-10 !px-9 !py-4">Auditar meu site <ArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>

      {/* PAINEL NO MONITOR */}
      <section className="relative overflow-hidden border-t border-[#EFEFEF] py-24 lg:py-28">
        <NetworkBg seed={33} stroke="rgba(0,0,0,.05)" dot="rgba(0,0,0,.05)" />
        <div className="relative mx-auto grid max-w-[1440px] items-center gap-14 px-5 lg:grid-cols-[1fr_1.15fr] lg:px-12">
          <div className="sc-reveal">
            <h2 className="sc-title text-[2rem] font-medium leading-tight sm:text-[2.5rem]">Acompanhe todos os sites num só painel</h2>
            <span className="sc-rule mt-6 !w-[70px]" />
            <p className="mt-8 text-[16px] leading-8">Depois de entrar, o painel junta os domínios, as auditorias e os relatórios de cada site que você cuida.</p>
            <ul className="mt-12 space-y-10">
              {MONITOR.map((m) => (
                <li key={m.t} className="flex items-center gap-7">
                  <RoundIcon icon={m.icon} color={m.color} size={88} />
                  <div>
                    <h3 className="sc-title text-[20px] font-medium">{m.t}</h3>
                    <p className="mt-2 text-[15px] leading-7">{m.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <MonitorArt className="sc-reveal w-full lg:translate-x-12" />
        </div>
      </section>

      {/* FAIXA AZUL */}
      <section className="sc-pattern text-white">
        <div className="sc-wrap grid grid-cols-2 gap-8 py-16 text-center lg:grid-cols-4">
          {[["20", "categorias de análise"], ["256", "verificações por página"], ["5.000", "páginas por rastreamento"], ["0 a 100", "SEO Score ponderado"]].map(([n, t]) => (
            <div key={t} className="sc-reveal">
              <p className="font-[Poppins] text-[2.3rem] font-semibold leading-none sm:text-[3rem]">{n}</p>
              <p className="mt-3 text-[15px] text-white/85">{t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PARA QUEM É */}
      <section className="py-24 lg:py-28">
        <div className="sc-wrap">
          <Title text="O AuditSEO foi feito para quem precisa mostrar e resolver problemas de SEO sem perder tempo.">Para quem é</Title>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {AUDIENCE.map((a) => (
              <div key={a.t} className="sc-reveal bg-[#F2F2F2] p-8 text-center sm:p-10">
                <RoundIcon icon={a.icon} color={a.color} size={96} />
                <h3 className="sc-title mt-7 text-[20px] font-medium">{a.t}</h3>
                <p className="mt-3 text-[15px] leading-7">{a.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap justify-center gap-5">
            <a href="#auditoria" className="sc-btn sc-btn-sq bg-[#57A6CF] !px-9 !py-4 text-white hover:bg-[#3E90BB]">Auditoria grátis <ArrowRight className="h-4 w-4" /></a>
            <a href="#precos" className="sc-btn sc-btn-sq bg-[#8FC651] !px-9 !py-4 text-white hover:bg-[#79B23B]">Ver os planos <ArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>

      {/* PLANOS */}
      <section id="precos" className="relative scroll-mt-20 overflow-hidden border-t border-[#EFEFEF] pb-28 pt-24">
        <NetworkBg seed={44} stroke="rgba(0,0,0,.05)" dot="rgba(0,0,0,.05)" />
        <div className="sc-wrap relative">
          <Title text="Escale conforme cresce. Cancele quando quiser.">Planos</Title>
          <div className="mt-14"><ScPricing /></div>
        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="bg-[#222222] text-white/60">
        <div className="sc-wrap grid gap-12 py-20 sm:grid-cols-2 lg:grid-cols-[1.1fr_0.9fr_1.6fr]">
          <div>
            <h3 className="text-[20px] font-medium text-white">Sobre o AuditSEO</h3>
            <p className="mt-8 max-w-sm text-[15px] leading-7">Auditoria técnica de SEO com relatórios profissionais e plano de ação, feita para agências, freelancers e donos de site.</p>
            <div className="mt-6"><Logo size={36} /></div>
          </div>
          <div>
            <h3 className="text-[20px] font-medium text-white">Conta e privacidade</h3>
            <ul className="mt-8 space-y-4 text-[15px]">
              <li className="flex items-center gap-3"><Lock className="h-4 w-4 text-[#F04A16]" /><Link href="/login" className="text-white hover:text-[#F04A16]">Entrar na conta</Link></li>
              <li className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-[#F04A16]" /><Link href="/legal/lgpd" className="text-white hover:text-[#F04A16]">LGPD</Link></li>
              <li className="flex items-center gap-3"><FileText className="h-4 w-4 text-[#F04A16]" /><Link href="/legal/privacidade" className="text-white hover:text-[#F04A16]">Política de Privacidade</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[20px] font-medium text-white">O que verificamos</h3>
            <ul className="mt-8 grid gap-x-8 gap-y-4 text-[15px] sm:grid-cols-2">
              {SERVICES.map((s) => (
                <li key={s.t} className="flex items-center gap-3"><ChevronRight className="h-4 w-4 text-white/70" /><a href="#categorias" className="text-[#F04A16] hover:text-white">{s.t}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="bg-[#1A1A1A]">
          <div className="sc-wrap flex flex-col gap-4 py-7 text-[14px] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <Link href="/legal/termos" className="hover:text-white">Termos de Uso</Link>
              <Link href="/legal/cookies" className="hover:text-white">Política de Cookies</Link>
            </div>
            <p>© {new Date().getFullYear()} AuditSEO. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
