import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { Logo } from "@/components/ui";
import { LayoutDashboard, Users, CreditCard, DollarSign, Tag, Package, Activity, Shield, ScrollText, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Usuários", icon: Users },
  { href: "/admin/subscriptions", label: "Assinaturas", icon: CreditCard },
  { href: "/admin/financial", label: "Financeiro", icon: DollarSign },
  { href: "/admin/promotions", label: "Promoções", icon: Tag },
  { href: "/admin/products", label: "Produtos", icon: Package },
  { href: "/admin/monitoring", label: "Monitoramento", icon: Activity },
  { href: "/admin/permissions", label: "Permissões", icon: Shield },
  { href: "/admin/logs", label: "Logs & auditoria", icon: ScrollText },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="hero-bg min-h-screen">
      <div className="flex">
        <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-bd/60 p-4">
          <div className="mb-6 flex items-center gap-2 px-2"><Logo size={28} /><span className="rounded bg-acc/15 px-1.5 py-0.5 text-[10px] font-bold text-acc">ADMIN</span></div>
          <nav className="flex-1 space-y-1">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-mut transition hover:bg-card hover:text-txt">
                <n.icon className="h-4.5 w-4.5" /> {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/app" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-mut hover:text-txt"><ArrowLeft className="h-4 w-4" /> Painel do usuário</Link>
        </aside>
        <main className="min-w-0 flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
