import { NextResponse } from "next/server";
import { ehAdmin } from "@/lib/papel";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
const TYPES = new Set(["sugestao", "critica", "elogio", "bug", "outro"]);
async function isAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: p } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return ehAdmin(user, p?.role);
}
export async function POST(req: Request) {
  if (!(await rateLimit(`feedback:${clientIp(req)}`, 5, 600_000)).ok) return NextResponse.json({ error: "Muitas mensagens. Tente de novo em alguns minutos." }, { status: 429 });
  try {
    const b = await req.json();
    const message = String(b.message ?? "").trim();
    if (message.length < 3) return NextResponse.json({ error: "Mensagem muito curta." }, { status: 400 });
    const type = TYPES.has(String(b.type)) ? String(b.type) : "sugestao";
    const { error } = await createAdminClient().from("feedback").insert({ name: String(b.name ?? "").trim().slice(0, 120) || null, email: String(b.email ?? "").trim().slice(0, 160) || null, type, message: message.slice(0, 4000), page: String(b.page ?? "").slice(0, 300) || null });
    if (error) { console.error("feedback", error.message); return NextResponse.json({ error: "Não foi possível enviar agora." }, { status: 500 }); }
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Requisição inválida." }, { status: 400 }); }
}
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { data } = await createAdminClient().from("feedback").select("*").order("created_at", { ascending: false }).limit(300);
  return NextResponse.json({ items: data ?? [] });
}
