import type { Metadata } from 'next';
import { PaginaNaoEncontrada } from '@/components/legal/documentos';
import { ScEffects, ScHeader } from "@/components/landing/sc-header";
import { ScFooter } from "@/components/landing/sc-footer";

export const metadata: Metadata = { title: 'Página não encontrada', robots: { index: false, follow: true } };
const PAGINAS: [string, string, string][] = [
  ['/', 'Início', 'Auditoria de SEO grátis para um endereço'],
  ['/#recursos', 'Recursos', 'O que a auditoria confere'],
  ['/#precos', 'Planos', 'Preços por mês e por ano'],
  ['/login', 'Entrar', 'Acesse o painel com a sua conta'],
];

export default function NaoEncontrada() {
  return <div className="sc min-h-screen overflow-x-clip"><ScEffects /><ScHeader /><div className="h-24 bg-[#1F2537] sm:h-28" /><PaginaNaoEncontrada paginas={PAGINAS} /><ScFooter /></div>;
}
