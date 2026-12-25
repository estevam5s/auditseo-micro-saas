import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocumentoLegal } from '@/components/legal/documentos';
import { LEGAL, docLegal } from '@/lib/legal';
import { ScEffects, ScHeader } from "@/components/landing/sc-header";
import { ScFooter } from "@/components/landing/sc-footer";

type P = { params: Promise<{ doc: string }> };
export const generateStaticParams = () => LEGAL.map((d) => ({ doc: d.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const d = docLegal((await params).doc);
  return d ? { title: d.titulo, description: d.resumo, alternates: { canonical: `/legal/${d.slug}` }, openGraph: { title: d.titulo, description: d.resumo, url: `/legal/${d.slug}`, type: 'article', images: ['/og.png'] } } : { title: 'Página não encontrada', robots: { index: false } };
}

export default async function Pagina({ params }: P) {
  const d = docLegal((await params).doc);
  if (!d) notFound();
  return <div className="sc min-h-screen overflow-x-clip"><ScEffects /><ScHeader /><div className="bg-[#1F2537] pb-12 pt-36 text-white sm:pt-44"><div className="sc-wrap"><h1 className="max-w-3xl font-[Poppins] text-[2.1rem] font-semibold leading-tight text-white sm:text-[3rem]">{d.titulo}</h1><p className="mt-4 max-w-2xl text-[17px] leading-8 text-white/80">{d.resumo}</p></div></div><DocumentoLegal d={d} /><ScFooter /></div>;
}
