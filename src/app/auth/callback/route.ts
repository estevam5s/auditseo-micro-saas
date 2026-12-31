import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { SIGNUP_ENABLED } from "@/lib/signup";
import { destinoSeguro } from "@/lib/destino";

export const dynamic = "force-dynamic";

// Janela para considerar que o login com Google acabou de CRIAR a conta.
const NEW_ACCOUNT_WINDOW_MS = 2 * 60 * 1000;

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = destinoSeguro(searchParams.get("next"), "/app");
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    const user = data?.user;
    // Cadastro fechado: o Supabase cria a conta no 1º login com Google. Se ela acabou de nascer, desfaz.
    if (!error && !SIGNUP_ENABLED && user && Date.now() - new Date(user.created_at).getTime() < NEW_ACCOUNT_WINDOW_MS) {
      await supabase.auth.signOut();
      const admin = createAdminClient();
      const { error: delErr } = await admin.auth.admin.deleteUser(user.id);
      if (delErr) {
        console.error("[auth/callback] falha ao remover conta criada com cadastro fechado", delErr.message);
        await admin.auth.admin.updateUserById(user.id, { ban_duration: "876000h" });
      }
      return NextResponse.redirect(`${origin}/login?error=signup_disabled`);
    }
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  // Link de recuperar senha vencido ou aberto em outro navegador: volta para pedir outro.
  return NextResponse.redirect(`${origin}${next.startsWith("/reset-password") ? "/reset-password?erro=link" : "/login?error=auth_callback"}`);
}
