"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { GoogleButton } from "@/components/GoogleButton";
import { AuthMascot } from "@/components/AuthMascot";
import { Logo } from "@/components/ui";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/app";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [passwordFocus, setPasswordFocus] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setLoading(true);
    const supabase = createClient();
    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        // sem confirmação de e-mail → tenta logar direto
        const { error: signErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signErr) throw signErr;
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      router.push(next);
      router.refresh();
    } catch (err: any) {
      setError(err?.message === "Invalid login credentials" ? "E-mail ou senha inválidos." : (err?.message || "erro"));
    } finally { setLoading(false); }
  }

  return (
    <div className="hero-bg grid min-h-screen lg:grid-cols-2">
      {/* painel esquerdo — mascote */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden border-r border-bd/60 p-12 lg:flex">
        <div className="grid-lines absolute inset-0 opacity-40" />
        <div className="absolute left-8 top-8"><Logo /></div>
        <AuthMascot hideEyes={passwordFocus && !show} />
        <div className="relative mt-10 max-w-sm text-center">
          <h2 className="text-2xl font-bold">Auditoria de SEO sem esforço</h2>
          <p className="mt-2 text-sm text-mut">Rastreie, pontue e corrija problemas técnicos do seu site — com relatórios prontos para o cliente.</p>
        </div>
        <div className="absolute bottom-8 flex gap-6 text-xs text-mut">
          <span>7 dias grátis</span><span>Sem cartão</span><span>Reembolso em 7 dias</span>
        </div>
      </div>

      {/* painel direito — formulário */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-2xl font-bold">{mode === "login" ? "Bem-vindo de volta" : "Crie sua conta grátis"}</h1>
          <p className="mt-1 text-sm text-mut">{mode === "login" ? "Entre para acessar suas auditorias." : "7 dias de acesso completo, sem cartão."}</p>

          <div className="mt-6"><GoogleButton next={next} /></div>
          <div className="my-5 flex items-center gap-3 text-xs text-mut"><div className="h-px flex-1 bg-bd" /> ou com e-mail <div className="h-px flex-1 bg-bd" /></div>

          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-medium text-mut">Nome completo</label>
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} required
                  className="h-12 w-full rounded-xl border border-bd bg-bg2/60 px-4 text-sm outline-none focus:border-acc" placeholder="Seu nome" />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-medium text-mut">E-mail</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mut" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                  className="h-12 w-full rounded-xl border border-bd bg-bg2/60 pl-10 pr-4 text-sm outline-none focus:border-acc" placeholder="voce@email.com" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-mut">Senha</label>
              <div className="relative">
                <input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
                  onFocus={() => setPasswordFocus(true)} onBlur={() => setPasswordFocus(false)}
                  className="h-12 w-full rounded-xl border border-bd bg-bg2/60 px-4 pr-11 text-sm outline-none focus:border-acc" placeholder="••••••••" />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-mut hover:text-txt">
                  {show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && <div className="rounded-lg border border-bad/30 bg-bad/10 p-3 text-sm text-bad">{error}</div>}

            <button disabled={loading} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-acc to-acc2 font-semibold text-bg hover:opacity-90 disabled:opacity-60">
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : mode === "login" ? "Entrar" : "Criar conta"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-mut">
            {mode === "login" ? (
              <>Não tem conta? <Link href="/register" className="font-medium text-acc hover:underline">Criar grátis</Link></>
            ) : (
              <>Já tem conta? <Link href="/login" className="font-medium text-acc hover:underline">Entrar</Link></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
