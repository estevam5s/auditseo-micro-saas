"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Gauge, Globe, FileText, ShieldCheck, Menu, X, ArrowUp } from "lucide-react";
import { Logo } from "@/components/ui";

const LINKS = [
  { href: "#inicio", label: "Início" },
  { href: "#recursos", label: "Recursos" },
  { href: "#servicos", label: "Serviços" },
  { href: "#categorias", label: "Análise" },
  { href: "#precos", label: "Planos" },
];

/** Barra de informações + menu. O menu fica fixo e escurece depois de rolar. */
export function ScHeader() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#inicio");

  useEffect(() => {
    const onScroll = () => {
      setSolid(window.scrollY > 60);
      let cur = "#inicio";
      for (const l of LINKS) {
        const el = document.querySelector(l.href) as HTMLElement | null;
        if (el && el.getBoundingClientRect().top < 140) cur = l.href;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* barra de informações */}
      <div className="sc-top hidden bg-white lg:block">
        <div className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between px-6 text-[14px]">
          <div className="flex items-center gap-7">
            <span className="inline-flex items-center gap-2"><Gauge className="h-4 w-4" /><b className="font-semibold">20 categorias</b> e 256 verificações</span>
            <span className="inline-flex items-center gap-2"><Globe className="h-4 w-4" /><b className="font-semibold">Rastreamento</b> até 5.000 páginas</span>
          </div>
          <div className="flex items-center gap-7">
            <span className="inline-flex items-center gap-2"><FileText className="h-4 w-4" /><b className="font-semibold">Relatórios</b> PDF white-label</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" /><b className="font-semibold">LGPD</b> dados protegidos</span>
          </div>
        </div>
      </div>

      {/* menu */}
      <header className={`sticky top-0 z-40 transition-colors duration-300 ${solid ? "bg-[#161B2A] shadow-lg" : "bg-[#1F2537]"}`}>
        <div className={`sc-wrap flex items-center justify-between gap-4 transition-[height] duration-300 ${solid ? "h-[70px]" : "h-[92px]"}`}>
          <Link href="/" aria-label="AuditSEO, página inicial"><Logo size={solid ? 30 : 36} /></Link>
          <nav className="sc-nav hidden items-center gap-9 text-[14px] font-semibold uppercase tracking-[0.06em] text-white lg:flex" aria-label="Seções">
            {LINKS.map((l) => (
              <a key={l.href} href={"/" + l.href} className={`transition-colors hover:text-[#F04A16] ${active === l.href ? "is-active" : ""}`}>{l.label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="sc-btn sc-btn-orange hidden !px-7 !py-3 sm:inline-flex">Entrar</Link>
            <button type="button" aria-label="Abrir menu" onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center text-white lg:hidden">
              <Menu className="h-7 w-7" />
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#1F2537] px-5 py-5 lg:hidden">
          <div className="flex items-center justify-between">
            <Logo size={32} />
            <button type="button" aria-label="Fechar menu" onClick={() => setOpen(false)} className="grid h-12 w-12 place-items-center text-white">
              <X className="h-8 w-8" />
            </button>
          </div>
          <nav className="mt-12 flex flex-col gap-7">
            {LINKS.map((l) => (
              <a key={l.href} href={"/" + l.href} onClick={() => setOpen(false)} className="font-[Poppins] text-3xl font-semibold text-white">{l.label}</a>
            ))}
          </nav>
          <Link href="/login" onClick={() => setOpen(false)} className="sc-btn sc-btn-orange mt-auto !py-4 !text-base">Entrar</Link>
        </div>
      )}
    </>
  );
}

/** Revela os blocos .sc-reveal ao rolar e mostra o botão de voltar ao topo. */
export function ScEffects() {
  const [top, setTop] = useState(false);
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".sc-reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -60px 0px" });
    els.forEach((el) => io.observe(el));
    const onScroll = () => setTop(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  return (
    <button
      type="button" aria-label="Voltar ao topo" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-24 right-5 z-30 grid h-12 w-12 place-items-center rounded-full bg-[#DADADA] text-[#2B2F3A] shadow transition-all hover:bg-[#F04A16] hover:text-white ${top ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
