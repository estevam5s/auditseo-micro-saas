"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ensureHuman, loadTurnstile, TURNSTILE_SITE_KEY } from "@/lib/turnstile-client";

const campo = "w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-[16px] text-white placeholder-zinc-500 outline-none focus:border-[#F04A16]/70 focus:bg-[#F04A16]/10";
const botao = "flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F04A16] py-3.5 text-[15px] font-semibold text-white transition hover:bg-[#d43f10] disabled:opacity-60";

/** Dois passos: pedir o link por e-mail e, na volta dele (?etapa=nova), criar a senha nova. */
export function RecuperarSenha() {
  const params = useSearchParams();
  const nova = params.get("etapa") === "nova";
  const [sessao, setSessao] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [conf, setConf] = useState("");
  const [erro, setErro] = useState(params.get("erro") === "link" ? "Este link venceu ou foi aberto em outro navegador. Peça outro abaixo." : "");
  const [feito, setFeito] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (nova) createClient().auth.getSession().then(({ data }) => setSessao(!!data.session));
  }, [nova]);

  useEffect(() => {
    if (!nova) loadTurnstile();
  }, [nova]);

  async function pedir(e: React.FormEvent) {
    e.preventDefault(); setErro("");
    setOcupado(true);
    const humano = await ensureHuman();
    if (!humano.ok) { setOcupado(false); return setErro(humano.reason || "A verificação falhou."); }
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password?etapa=nova")}`,
    });
    setOcupado(false);
    // Não diz se a conta existe. Só avisa quando o envio em si falhou.
    if (error) return setErro(error.status === 429 ? "Muitos pedidos seguidos. Espere alguns minutos e tente de novo." : "Não foi possível enviar agora. Tente de novo em instantes.");
    setFeito(true);
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault(); setErro("");
    if (senha.length < 8) return setErro("Use pelo menos 8 caracteres.");
    if (senha !== conf) return setErro("As duas senhas não são iguais.");
    setOcupado(true);
    const s = createClient();
    const { error } = await s.auth.updateUser({ password: senha });
    if (error) {
      setOcupado(false);
      return setErro(error.code === "same_password" ? "Escolha uma senha diferente da atual." : error.code === "weak_password" ? "Senha fraca. Misture letras, números e símbolos." : "Não foi possível salvar. Peça um link novo.");
    }
    await s.auth.signOut({ scope: "global" }); // encerra todas as sessões abertas; a pessoa entra com a senha nova
    setOcupado(false); setFeito(true);
  }

  const semSessao = nova && sessao === false;
  return (
    <main className="flex min-h-dvh flex-col bg-zinc-950 p-6 text-white sm:p-10">
      <div className="flex items-center justify-between gap-3">
        <a href="/" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt="" className="h-9 w-9 rounded-xl object-contain" />
          <span className="text-base font-bold tracking-tight">AuditSEO</span>
        </a>
        <a href="/login" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/10 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Entrar
        </a>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{nova ? "Criar senha nova" : "Recuperar a senha"}</h1>

        {feito ? (
          <div role="status">
            <p className="mt-4 text-[17px] text-zinc-300">
              {nova ? "Senha alterada. Entre de novo com ela." : "Se houver uma conta com esse e-mail, o link chega em alguns minutos. Abra neste mesmo navegador e confira também o spam."}
            </p>
            {nova && <a href="/login" className={`${botao} mt-7`}>Entrar</a>}
          </div>
        ) : semSessao ? (
          <>
            <p className="mt-4 text-[17px] text-zinc-300">Este link venceu ou já foi usado.</p>
            <a href="/reset-password" className={`${botao} mt-7`}>Pedir outro link</a>
          </>
        ) : nova ? (
          <form onSubmit={salvar} className="mt-7 space-y-4">
            <label className="block"><span className="mb-2 block text-sm font-medium text-zinc-300">Senha nova</span>
              <input type="password" required autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Pelo menos 8 caracteres" className={campo} /></label>
            <label className="block"><span className="mb-2 block text-sm font-medium text-zinc-300">Repita a senha</span>
              <input type="password" required autoComplete="new-password" value={conf} onChange={(e) => setConf(e.target.value)} placeholder="Repita a senha" className={campo} /></label>
            {erro && <p role="alert" className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{erro}</p>}
            <button disabled={ocupado || !sessao} className={botao}>{ocupado && <Loader2 className="h-4 w-4 animate-spin" />} Salvar a senha</button>
          </form>
        ) : (
          <>
            <p className="mt-3 text-[17px] text-zinc-300">Informe o e-mail da sua conta para receber um link.</p>
            <form onSubmit={pedir} className="mt-7 space-y-4">
              <label className="block"><span className="mb-2 block text-sm font-medium text-zinc-300">E-mail</span>
                <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" className={campo} /></label>
              {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} data-theme="dark" data-language="pt-br" data-size="flexible" />}
              {erro && <p role="alert" className="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{erro}</p>}
              <button disabled={ocupado} className={botao}>{ocupado && <Loader2 className="h-4 w-4 animate-spin" />} Enviar o link</button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
