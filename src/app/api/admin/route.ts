import { NextResponse } from "next/server";
import { ehAdmin } from "@/lib/papel";
import { createClient, createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function assertAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "não autenticado", status: 401 as const };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!ehAdmin(user, profile?.role)) return { error: "acesso negado", status: 403 as const };
  return { user };
}

export async function POST(req: Request) {
  const auth = await assertAdmin();
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const admin = createAdminClient();
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  async function log(a: string, target: string, detail: any = {}) {
    await admin.from("audit_logs").insert({ actor: auth.user!.id, action: a, target, detail });
  }

  try {
    switch (action) {
      case "set_plan":
        await admin.from("profiles").update({ plan_slug: body.slug }).eq("id", body.userId);
        await log("set_plan", body.userId, { slug: body.slug });
        return NextResponse.json({ ok: true });
      case "grant_credits":
        {
          const { data: p } = await admin.from("profiles").select("credits").eq("id", body.userId).maybeSingle();
          await admin.from("profiles").update({ credits: (p?.credits || 0) + Number(body.credits || 0) }).eq("id", body.userId);
          await log("grant_credits", body.userId, { credits: body.credits });
        }
        return NextResponse.json({ ok: true });
      case "delete_user":
        for (const t of ["audit_findings", "audits", "domains", "cached_links", "pdf_reports", "credit_purchases", "usage_counters", "subscriptions", "profiles"])
          await admin.from(t).delete().eq(t === "profiles" ? "id" : "user_id", body.userId);
        await admin.auth.admin.deleteUser(body.userId).catch(() => {});
        await log("delete_user", body.userId);
        return NextResponse.json({ ok: true });
      case "add_expense":
        await admin.from("expenses").insert({ label: body.label, category: body.category, amount: body.amount, recurring: body.recurring ?? true });
        return NextResponse.json({ ok: true });
      case "del_expense":
        await admin.from("expenses").delete().eq("id", body.id);
        return NextResponse.json({ ok: true });
      case "add_promotion":
        await admin.from("promotions").insert({ code: body.code, description: body.description, percent_off: body.percentOff, active: true });
        return NextResponse.json({ ok: true });
      case "toggle_promotion":
        await admin.from("promotions").update({ active: body.active }).eq("id", body.id);
        return NextResponse.json({ ok: true });
      default:
        return NextResponse.json({ error: "ação inválida" }, { status: 400 });
    }
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "erro" }, { status: 500 });
  }
}
