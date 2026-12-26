"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthExperience from "@/components/auth-experience";
import { SIGNUP_ENABLED, SIGNUP_DISABLED_MSG } from "@/lib/signup";
import { destinoSeguro } from "@/lib/destino";

export const dynamic = "force-dynamic";

const HERO = "https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=1400&q=80"; // SEO/analytics

export default function LoginPage() {
  return <Suspense fallback={null}><Inner /></Suspense>;
}

function Inner() {
  const router = useRouter();
  const params = useSearchParams();
  const next = destinoSeguro(params.get("next"), "/app");
  const supabase = createClient();
  const [mode, setMode] = useState<"login" | "register">(SIGNUP_ENABLED && params.get("mode") === "signup" ? "register" : "login");
  useEffect(() => { if (SIGNUP_ENABLED && params.get("mode") === "signup") setMode("register"); }, [params]);

  async function onLogin(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return "E-mail ou senha incorretos.";
    router.push(next); router.refresh();
  }
  async function onRegister({ name, email, password }: { name: string; email: string; password: string }) {
    if (!SIGNUP_ENABLED) return SIGNUP_DISABLED_MSG;
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
    if (error) return error.message;
    if (data.session) { router.push(next); return; }
    return "Conta criada! Confirme seu e-mail para continuar.";
  }
  async function onGoogle() {
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
  }

  return (
    <AuthExperience
      mode={mode}
      appName="AuditSEO"
      logoSrc="/logo.svg"
      siteUrl="/"
      heroImageSrc={HERO}
      heroTagline="Audite e melhore o SEO do seu site com dados reais."
      accent="#F04A16"
      onLogin={onLogin}
      onRegister={onRegister}
      onGoogle={onGoogle}
      onSwitchMode={SIGNUP_ENABLED ? () => setMode((m) => (m === "login" ? "register" : "login")) : undefined}
      allowRegister={SIGNUP_ENABLED}
      notice={!SIGNUP_ENABLED && params.get("error") === "signup_disabled" ? SIGNUP_DISABLED_MSG : undefined}
    />
  );
}
