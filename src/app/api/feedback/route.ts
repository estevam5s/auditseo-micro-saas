import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
const TYPES = new Set(["sugestao", "critica", "elogio", "bug", "outro"]);
async function isAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  if (user.email === process.env.ADMIN_EMAIL) return true;
  const { data: p } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return p?.role === "admin";
}
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const message = String(b.message ?? "").trim();
    if (message.length < 3) return NextResponse.json({ error: "Mensagem muito curta." }, { status: 400 });
    const type = TYPES.has(String(b.type)) ? String(b.type) : "sugestao";
    const { error } = await createAdminClient().from("feedback").insert({ name: String(b.name ?? "").trim().slice(0, 120) || null, email: String(b.email ?? "").trim().slice(0, 160) || null, type, message: message.slice(0, 4000), page: String(b.page ?? "").slice(0, 300) || null });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Requisição inválida." }, { status: 400 }); }
}
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { data } = await createAdminClient().from("feedback").select("*").order("created_at", { ascending: false }).limit(300);
  return NextResponse.json({ items: data ?? [] });
}
