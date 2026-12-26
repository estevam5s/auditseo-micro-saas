// Admin do AuditSEO. `profiles` pertence ao próprio usuário, então o papel gravado ali só vale
// junto com um e-mail da lista de donos; o app_metadata, que só o servidor grava, vale sozinho.
const DONOS = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "contato@estevamsouza.com.br,admin@estevamsouza.com.br")
  .split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

type Conta = { email?: string | null; app_metadata?: Record<string, unknown> } | null | undefined;

export function ehAdmin(user: Conta, papelNoPerfil?: string | null): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === "admin") return true;
  return papelNoPerfil === "admin" && !!user.email && DONOS.includes(user.email.toLowerCase());
}
