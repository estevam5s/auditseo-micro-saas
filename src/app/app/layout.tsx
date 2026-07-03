import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { Logo } from "@/components/ui";
import { LayoutDashboard, Radar, Globe, CreditCard, Settings, Shield, LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/app", label: "Visão geral", icon: LayoutDashboard },
  { href: "/app/audit", label: "Nova auditoria", icon: Radar },
  { href: "/app/domains", label: "Domínios", icon: Globe },
  { href: "/app/billing", label: "Meu plano", icon: CreditCard },
  { href: "/app/settings", label: "Conta", icon: Settings },
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role, plan_slug, full_name, email, trial_ends_at").eq("id", user.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("status, plan_slug").eq("user_id", user.id).order("updated_at", { ascending: false }).maybeSingle();
  const access = resolveAccess(profile, sub);
  const isAdmin = profile?.role === "admin" || user.email === process.env.ADMIN_EMAIL;

  return (
    <div className="hero-bg min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        {/* sidebar */}
        <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-60 shrink-0 flex-col md:flex">
          <div className="mb-6 px-2"><Logo /></div>
          <nav className="flex-1 space-y-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-mut transition hover:bg-card hover:text-txt">
                <n.icon className="h-4.5 w-4.5" /> {n.label}
              </Link>
            ))}
            {isAdmin && (
              <Link href="/admin" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-acc transition hover:bg-card">
                <Shield className="h-4.5 w-4.5" /> Painel admin
              </Link>
            )}
          </nav>
          <div className="glass rounded-xl p-3">
            <p className="truncate text-sm font-medium">{profile?.full_name || user.email}</p>
            <p className="mt-0.5 inline-block rounded-full bg-acc/10 px-2 py-0.5 text-[11px] font-bold uppercase text-acc">{access.plan.name}</p>
            {access.trialing && access.trialEndsAt && (
              <p className="mt-1 text-[11px] text-warn">Trial até {new Date(access.trialEndsAt).toLocaleDateString("pt-BR")}</p>
            )}
            <form action="/auth/signout" method="post">
              <button className="mt-2 flex items-center gap-1.5 text-xs text-mut hover:text-bad"><LogOut className="h-3.5 w-3.5" /> Sair</button>
            </form>
          </div>
        </aside>

        {/* content */}
        <main className="min-w-0 flex-1">
          {!access.active && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warn/30 bg-warn/10 px-5 py-3">
              <p className="text-sm text-warn">{access.reason || "Seu trial expirou. Escolha um plano para continuar rodando auditorias."}</p>
              <Link href="/app/billing" className="rounded-lg bg-warn px-3 py-1.5 text-sm font-semibold text-bg">Ver planos</Link>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
