import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { effectivePlan } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { action, url, label, id, schedule } = await req.json().catch(() => ({}));
  const admin = createAdminClient();

  if (action === "delete") {
    await admin.from("domains").delete().eq("id", id).eq("user_id", user.id);
    return NextResponse.json({ ok: true });
  }

  if (action === "schedule") {
    const { data: profile } = await admin.from("profiles").select("plan_slug, role").eq("id", user.id).maybeSingle();
    if (!effectivePlan(profile).limits.scheduled) return NextResponse.json({ error: "Agendamento disponível no plano Pro+.", upgrade: true }, { status: 402 });
    await admin.from("domains").update({ schedule }).eq("id", id).eq("user_id", user.id);
    return NextResponse.json({ ok: true });
  }

  // create
  if (!url) return NextResponse.json({ error: "URL obrigatória" }, { status: 400 });
  const { data: profile } = await admin.from("profiles").select("plan_slug, role").eq("id", user.id).maybeSingle();
  const plan = effectivePlan(profile);
  const { count } = await admin.from("domains").select("*", { count: "exact", head: true }).eq("user_id", user.id);
  if (plan.limits.domains !== -1 && (count || 0) >= plan.limits.domains)
    return NextResponse.json({ error: `Limite de ${plan.limits.domains} domínios no plano ${plan.name}.`, upgrade: true }, { status: 402 });

  let host = url.trim();
  if (!/^https?:\/\//i.test(host)) host = "https://" + host;
  const { data: row } = await admin.from("domains").insert({ user_id: user.id, url: host, label: label || null }).select("id").single();
  return NextResponse.json({ ok: true, id: row?.id });
}
