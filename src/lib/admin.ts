import { createClient, createAdminClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ehAdmin } from "@/lib/papel";
import { PLANS } from "@/lib/plans";

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const isAdmin = ehAdmin(user, profile?.role);
  if (!isAdmin) redirect("/app");
  return user;
}

const PLAN_PRICE: Record<string, number> = Object.fromEntries(PLANS.map((p) => [p.slug, p.monthly]));

export interface AdminMetrics {
  users: number; activeSubs: number; trialing: number; canceled: number; pastDue: number;
  audits: number; domains: number; mrr: number; arr: number; arpu: number; ltv: number; churn: number;
  byPlan: Record<string, number>;
}

export async function getMetrics(): Promise<AdminMetrics> {
  const admin = createAdminClient();
  const [{ count: users }, { data: subs }, { count: audits }, { count: domains }, { data: profiles }] = await Promise.all([
    admin.from("profiles").select("*", { count: "exact", head: true }),
    admin.from("subscriptions").select("plan_slug, status"),
    admin.from("audits").select("*", { count: "exact", head: true }),
    admin.from("domains").select("*", { count: "exact", head: true }),
    admin.from("profiles").select("plan_slug"),
  ]);
  const s = subs || [];
  const activeSubs = s.filter((x) => x.status === "active").length;
  const trialing = s.filter((x) => x.status === "trialing").length;
  const canceled = s.filter((x) => x.status === "canceled").length;
  const pastDue = s.filter((x) => x.status === "past_due").length;
  const mrr = s.filter((x) => x.status === "active").reduce((a, x) => a + (PLAN_PRICE[x.plan_slug] || 0), 0);
  const arr = mrr * 12;
  const arpu = activeSubs ? mrr / activeSubs : 0;
  const churn = activeSubs + canceled ? (canceled / (activeSubs + canceled)) * 100 : 0;
  const ltv = churn > 0 ? arpu / (churn / 100) : arpu * 24;
  const byPlan = (profiles || []).reduce((a: Record<string, number>, p: any) => ((a[p.plan_slug] = (a[p.plan_slug] || 0) + 1), a), {});
  return { users: users || 0, activeSubs, trialing, canceled, pastDue, audits: audits || 0, domains: domains || 0, mrr, arr, arpu, ltv, churn, byPlan };
}

export { money } from "@/lib/format";
