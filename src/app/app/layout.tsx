import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { resolveAccess } from "@/lib/plans";
import { AppSidebar } from "./_app-sidebar";
import { ehAdmin } from "@/lib/papel";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role, plan_slug, full_name, email, trial_ends_at").eq("id", user.id).maybeSingle();
  const { data: sub } = await supabase.from("subscriptions").select("status, plan_slug").eq("user_id", user.id).order("updated_at", { ascending: false }).maybeSingle();
  const access = resolveAccess(profile, sub);
  const isAdmin = ehAdmin(user, profile?.role);
  const trialLabel =
    access.trialing && access.trialEndsAt
      ? `Trial até ${new Date(access.trialEndsAt).toLocaleDateString("pt-BR")}`
      : null;

  return (
    <div className="hero-bg flex min-h-screen">
      {/* sidebar colado à esquerda */}
      <AppSidebar
        isAdmin={isAdmin}
        name={profile?.full_name || user.email || "Usuário"}
        planName={access.plan.name}
        trialLabel={trialLabel}
      />

      {/* content */}
      <main className="min-w-0 flex-1 px-4 py-6 md:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {!access.active && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warn/30 bg-warn/10 px-5 py-3">
              <p className="text-sm text-warn">{access.reason || "Seu trial expirou. Escolha um plano para continuar rodando auditorias."}</p>
              <Link href="/app/billing" className="rounded-lg bg-warn px-3 py-1.5 text-sm font-semibold text-bg">Ver planos</Link>
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
