import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { effectivePlan } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "não autenticado" }, { status: 401 });

  const { full_name, wl_logo_url, wl_color } = await req.json().catch(() => ({}));
  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("plan_slug, role").eq("id", user.id).maybeSingle();
  const plan = effectivePlan(profile);

  const patch: Record<string, any> = {};
  if (typeof full_name === "string") patch.full_name = full_name;
  // white-label só Pro+
  if (plan.limits.whiteLabel) {
    if (typeof wl_logo_url === "string") patch.wl_logo_url = wl_logo_url;
    if (typeof wl_color === "string") patch.wl_color = wl_color;
  }
  await admin.from("profiles").update(patch).eq("id", user.id);
  return NextResponse.json({ ok: true });
}
