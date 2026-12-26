import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

// O auditor abre o endereço que a pessoa digita. Estas regras impedem que ele seja usado para
// alcançar rede interna, a própria máquina ou os metadados da nuvem.
const proibidos = new BlockList();
for (const [ip, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4]] as const)
  proibidos.addSubnet(ip, n, "ipv4");
for (const [ip, n] of [["::", 128], ["::1", 128], ["64:ff9b::", 96], ["100::", 64], ["2001:db8::", 32], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]] as const)
  proibidos.addSubnet(ip, n, "ipv6");

export function ipProibido(ip: string): boolean {
  const mapeado = ip.toLowerCase().match(/^::ffff:(.+)$/)?.[1];
  if (mapeado) {
    if (isIP(mapeado) === 4) return proibidos.check(mapeado, "ipv4");
    return true;
  }
  const v = isIP(ip);
  return v === 0 || proibidos.check(ip, v === 4 ? "ipv4" : "ipv6");
}

export class EnderecoRecusado extends Error {}

export async function conferirEndereco(alvo: string): Promise<URL> {
  let u: URL;
  try { u = new URL(alvo); } catch { throw new EnderecoRecusado("Endereço inválido."); }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new EnderecoRecusado("Só é possível auditar http e https.");
  if (u.username || u.password) throw new EnderecoRecusado("Endereço com usuário e senha não é aceito.");
  if (u.port && !["80", "443", "8080", "8443"].includes(u.port)) throw new EnderecoRecusado("Porta não permitida.");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) {
    if (ipProibido(host)) throw new EnderecoRecusado("Este endereço não pode ser auditado.");
    return u;
  }
  if (!host.includes(".") || /\.(local|internal|localhost|home|lan)$/i.test(host)) throw new EnderecoRecusado("Este endereço não pode ser auditado.");
  const ips = await lookup(host, { all: true }).catch(() => []);
  if (!ips.length) throw new EnderecoRecusado("Não encontramos esse domínio.");
  if (ips.some((i) => ipProibido(i.address))) throw new EnderecoRecusado("Este endereço não pode ser auditado.");
  return u;
}

// fetch que confere cada redirecionamento antes de seguir.
export async function buscarSeguro(alvo: string, opcoes: RequestInit = {}, saltos = 5): Promise<{ res: Response; url: string; caminho: { url: string; status: number }[] }> {
  let atual = (await conferirEndereco(alvo)).href;
  const caminho: { url: string; status: number }[] = [];
  for (let i = 0; i <= saltos; i++) {
    const res = await fetch(atual, { ...opcoes, redirect: "manual" });
    const destino = res.headers.get("location");
    if (res.status < 300 || res.status >= 400 || !destino) return { res, url: atual, caminho };
    caminho.push({ url: atual, status: res.status });
    await res.body?.cancel().catch(() => {});
    atual = (await conferirEndereco(new URL(destino, atual).href)).href;
  }
  throw new EnderecoRecusado("Redirecionamentos demais.");
}

// Lê no máximo `limite` bytes, para uma página gigante não derrubar a auditoria.
export async function lerTexto(res: Response, limite = 5_000_000): Promise<string> {
  const leitor = res.body?.getReader();
  if (!leitor) return "";
  const partes: Uint8Array[] = [];
  let total = 0;
  while (total < limite) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(value);
    total += value.length;
  }
  await leitor.cancel().catch(() => {});
  return new TextDecoder().decode(Buffer.concat(partes));
}
