import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "AuditSEO — Auditoria técnica de SEO com relatórios profissionais",
  description:
    "Rastreie qualquer site, receba um SEO Score de 0 a 100 em 20 categorias, encontre links quebrados, problemas de meta tags e Core Web Vitals — com relatórios PDF white-label para agências.",
  metadataBase: new URL("https://seo-micro-saas.vercel.app"),
  openGraph: {
    title: "AuditSEO — Auditoria técnica de SEO",
    description: "SEO Score, links quebrados, meta tags, Core Web Vitals e relatórios PDF white-label.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
