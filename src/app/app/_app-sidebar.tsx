"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui";
import {
  LayoutDashboard, Radar, Globe, CreditCard, Settings, Shield, LogOut, Home,
  PanelLeftClose, PanelLeft, Menu, X,
} from "lucide-react";

const COLLAPSE_KEY = "auditseo-sidebar-collapsed";

const NAV = [
  { href: "/app", label: "Visão geral", icon: LayoutDashboard, exact: true },
  { href: "/app/audit", label: "Nova auditoria", icon: Radar },
  { href: "/app/domains", label: "Domínios", icon: Globe },
  { href: "/app/billing", label: "Meu plano", icon: CreditCard },
  { href: "/app/settings", label: "Conta", icon: Settings },
];

export function AppSidebar({
  isAdmin,
  name,
  planName,
  trialLabel,
}: {
  isAdmin: boolean;
  name: string;
  planName: string;
  trialLabel: string | null;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1"); } catch { /* noop */ }
  }, []);
  const toggle = () => setCollapsed((p) => {
    const n = !p;
    try { localStorage.setItem(COLLAPSE_KEY, n ? "1" : "0"); } catch { /* noop */ }
    return n;
  });

  useEffect(() => { setMobileOpen(false); }, [pathname]);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  const rowCls = (active: boolean) =>
    `flex items-center gap-3 rounded-xl text-sm transition ${collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5"} ${
      active ? "bg-card font-semibold text-txt" : "text-mut hover:bg-card hover:text-txt"
    }`;

  const Inner = (
    <>
      <div className={`flex h-16 items-center border-b border-white/5 ${collapsed ? "justify-center px-0" : "justify-between px-4"}`}>
        {collapsed ? (
          <Link href="/app" aria-label="AuditSEO"><Radar className="h-6 w-6 text-acc" /></Link>
        ) : (
          <Link href="/app"><Logo /></Link>
        )}
        {!collapsed && (
          <button onClick={toggle} title="Esconder rotas" aria-label="Esconder rotas" className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg text-mut hover:bg-card hover:text-txt">
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
        <button onClick={() => setMobileOpen(false)} className="md:hidden text-mut"><X className="h-5 w-5" /></button>
      </div>

      {collapsed && (
        <button onClick={toggle} title="Mostrar rotas" aria-label="Mostrar rotas" className="mx-auto mt-2 hidden md:flex h-9 w-9 items-center justify-center rounded-lg text-mut hover:bg-card hover:text-txt">
          <PanelLeft className="h-4 w-4" />
        </button>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto overscroll-contain p-3">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} title={collapsed ? n.label : undefined} className={rowCls(isActive(n.href, n.exact))}>
            <n.icon className="h-[18px] w-[18px] shrink-0" /> {!collapsed && n.label}
          </Link>
        ))}
        {isAdmin && (
          <Link href="/admin" title={collapsed ? "Painel admin" : undefined} className={`flex items-center gap-3 rounded-xl text-sm text-acc transition hover:bg-card ${collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5"}`}>
            <Shield className="h-[18px] w-[18px] shrink-0" /> {!collapsed && "Painel admin"}
          </Link>
        )}
      </nav>

      <div className="border-t border-white/5 p-3">
        {!collapsed && (
          <div className="glass mb-2 rounded-xl p-3">
            <p className="truncate text-sm font-medium">{name}</p>
            <p className="mt-0.5 inline-block rounded-full bg-acc/10 px-2 py-0.5 text-[11px] font-bold uppercase text-acc">{planName}</p>
            {trialLabel && <p className="mt-1 text-[11px] text-warn">{trialLabel}</p>}
          </div>
        )}
        <Link href="/" title={collapsed ? "Voltar ao site" : undefined} className={rowCls(false)}>
          <Home className="h-[18px] w-[18px] shrink-0" /> {!collapsed && "Voltar ao site"}
        </Link>
        <form action="/auth/signout" method="post">
          <button type="submit" title={collapsed ? "Sair" : undefined} className={`w-full ${rowCls(false)} hover:!text-bad`}>
            <LogOut className="h-[18px] w-[18px] shrink-0" /> {!collapsed && "Sair"}
          </button>
        </form>
      </div>
    </>
  );

  return (
    <>
      {/* Abrir no mobile */}
      <button onClick={() => setMobileOpen(true)} aria-label="Abrir menu" className="fixed left-4 top-4 z-40 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-card text-txt md:hidden">
        <Menu className="h-5 w-5" />
      </button>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setMobileOpen(false)} />}

      {/* Sidebar desktop — colada à esquerda */}
      <aside className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-white/5 bg-bg/40 backdrop-blur transition-[width] duration-300 md:flex ${collapsed ? "w-[76px]" : "w-60"}`}>
        {Inner}
      </aside>

      {/* Drawer mobile */}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-white/5 bg-bg transition-transform duration-300 md:hidden ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        {Inner}
      </aside>
    </>
  );
}
