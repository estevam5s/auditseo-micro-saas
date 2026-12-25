import type { Metadata } from 'next';
import { ListaLegal } from '@/components/legal/documentos';
import { ScEffects, ScHeader } from "@/components/landing/sc-header";
import { ScFooter } from "@/components/landing/sc-footer";

const TITULO = 'Documentos legais', TEXTO = 'Termos, privacidade, cookies, segurança e SLA do AuditSEO, em linguagem direta.';
export const metadata: Metadata = { title: TITULO, description: TEXTO, alternates: { canonical: '/legal' }, openGraph: { title: TITULO, description: TEXTO, url: '/legal', type: 'website', images: ['/og.png'] } };

export default function Pagina() {
  return <div className="sc min-h-screen overflow-x-clip"><ScEffects /><ScHeader /><div className="bg-[#1F2537] pb-12 pt-36 text-white sm:pt-44"><div className="sc-wrap"><h1 className="max-w-3xl font-[Poppins] text-[2.1rem] font-semibold leading-tight text-white sm:text-[3rem]">{TITULO}</h1><p className="mt-4 max-w-2xl text-[17px] leading-8 text-white/80">{TEXTO}</p></div></div><ListaLegal /><ScFooter /></div>;
}
