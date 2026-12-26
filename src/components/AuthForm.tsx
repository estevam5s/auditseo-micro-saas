"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, Gauge, Link2, FileSearch, TrendingUp, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  AnimatedAuthLayout,
  AnimatedAuthForm,
  type AuthField,
  type OrbitIcon,
} from "@/components/ui/animated-auth";
import { destinoSeguro } from "@/lib/destino";

const ACCENT = "#14b8a6";

const ORBIT: OrbitIcon[] = [
  { icon: Search, radius: 90, size: 42, duration: 22, delay: 0 },
  { icon: Gauge, radius: 90, size: 34, duration: 22, delay: 11 },
  { icon: Link2, radius: 160, size: 46, duration: 26, delay: 0 },
  { icon: FileSearch, radius: 160, size: 34, duration: 26, delay: 13, reverse: true },
  { icon: TrendingUp, radius: 230, size: 40, duration: 30, delay: 6, reverse: true },
  { icon: ShieldCheck, radius: 230, size: 46, duration: 30, delay: 20 },
];

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = destinoSeguro(params.get("next"), "/app");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const isRegister = mode === "register";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const supabase = createClient();
    try {
      if (isRegister) {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        const { error: signErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signErr) throw signErr;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "erro";
      setError(msg === "Invalid login credentials" ? "E-mail ou senha inválidos." : msg);
    } finally {
      setLoading(false);
    }
  }

  async function google() {
    setError("");
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
  }

  const fields: AuthField[] = [
    ...(isRegister ? [{ label: "Nome", type: "text" as const, value: fullName, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value), placeholder: "Seu nome" }] : []),
    { label: "E-mail", type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "voce@email.com", autoComplete: "email", required: true },
    { label: "Senha", type: "password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "••••••••", autoComplete: isRegister ? "new-password" : "current-password", required: true },
  ];

  return (
    <AnimatedAuthLayout accent={ACCENT} panelText="Audite e melhore seu SEO." orbitIcons={ORBIT}>
      <AnimatedAuthForm
        accent={ACCENT}
        title={isRegister ? "Criar conta" : "Bem-vindo de volta"}
        subtitle={isRegister ? "Comece grátis a auditar seu site." : "Acesse suas auditorias de SEO."}
        loading={loading}
        error={error}
        onSubmit={submit}
        onGoogle={google}
        submitLabel={isRegister ? "Criar conta" : "Entrar"}
        fields={fields}
        footer={
          <>
            {isRegister ? (
              <p>Já tem conta? <Link href="/login" className="font-semibold text-teal-400 hover:underline">Entrar</Link></p>
            ) : null}
            <p className="mt-3"><Link href="/" className="text-white/40 hover:text-white/70">← Voltar ao site</Link></p>
          </>
        }
      />
    </AnimatedAuthLayout>
  );
}
