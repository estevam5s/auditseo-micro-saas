import Link from "next/link";
import { Logo } from "@/components/ui";
import { LEGAL_LINKS } from "@/lib/legal-links";

const SITE: [string, string][] = [["/#recursos", "Recursos"], ["/#servicos", "Serviços"], ["/#categorias", "O que verificamos"], ["/#precos", "Planos"], ["/login", "Entrar na conta"]];

/** Rodapé do site, igual na página inicial, nos documentos e na 404. */
export function ScFooter() {
  return (
    <footer className="bg-[#222222] text-white/60">
      <div className="sc-wrap grid gap-12 py-20 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.7fr_1.5fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo size={36} />
          <p className="mt-6 max-w-sm text-[15px] leading-7">Auditoria técnica de SEO com relatórios profissionais e plano de ação, feita para agências, freelancers e donos de site.</p>
          <a href="mailto:contato@estevamsouza.com.br" className="mt-5 inline-block text-[15px] text-white hover:text-[#F04A16]">contato@estevamsouza.com.br</a>
        </div>
        <nav aria-label="Site"><p className="text-[18px] font-medium text-white">Site</p><ul className="mt-6 space-y-3 text-[15px]">{SITE.map(([h, n]) => <li key={h}><Link href={h} className="hover:text-white">{n}</Link></li>)}</ul></nav>
        <nav aria-label="Documentos"><p className="text-[18px] font-medium text-white">Documentos</p><ul className="mt-6 grid gap-x-8 gap-y-3 text-[15px] sm:grid-cols-2">{LEGAL_LINKS.map(([h, n]) => <li key={h}><Link href={h} className="hover:text-white">{n}</Link></li>)}</ul></nav>
      </div>
      <div className="bg-[#1A1A1A]"><p className="sc-wrap py-7 text-[14px]">© {new Date().getFullYear()} AuditSEO. Feito por <a href="https://www.estevamsouza.com.br" className="hover:text-white">Estevam Souza</a>.</p></div>
    </footer>
  );
}
