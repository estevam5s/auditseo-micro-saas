/**
 * Cadastro de novos usuários (fechado).
 *
 * Desligado por padrão: o site só oferece "Entrar". Para reabrir, defina NEXT_PUBLIC_SIGNUP_ENABLED=true
 * na Vercel e refaça o deploy (variáveis NEXT_PUBLIC_ são fixadas no build).
 * Vale para: links do site, rota /register, formulário do /login e primeiro login com Google.
 */
export const SIGNUP_ENABLED = process.env.NEXT_PUBLIC_SIGNUP_ENABLED === "true";

export const SIGNUP_DISABLED_MSG =
  "Novos cadastros estão fechados. Se você já tem conta, é só entrar.";
