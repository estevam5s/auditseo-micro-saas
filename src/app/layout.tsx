import Abertura from '@/components/abertura';
import type { Metadata } from "next";
import { CookieConsent } from "@/components/cookie-consent";
import { createAdminClient } from "@/lib/supabase/server";
import { Inter } from "next/font/google";
import "./globals.css";

import ChatSistema from "@/components/ChatSistema";
import { DadosDoSite } from "@/components/legal/dados-do-site";
const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const SITE = "https://seo.sysresearch.com.br";
const DESC = "Rastreie qualquer site, receba um SEO Score de 0 a 100 em 20 categorias, encontre links quebrados, problemas de meta tags e Core Web Vitals — com relatórios PDF white-label para agências.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "AuditSEO — Auditoria técnica de SEO com relatórios profissionais", template: "%s · AuditSEO" },
  description: DESC,
  keywords: ["auditoria de SEO", "análise de SEO", "SEO técnico", "Core Web Vitals", "relatório de SEO", "SEO para agências"],
  manifest: "/manifest.webmanifest",
  openGraph: { type: "website", locale: "pt_BR", url: SITE, siteName: "AuditSEO", title: "AuditSEO — Auditoria técnica de SEO", description: DESC, images: [{ url: `${SITE}/og.png`, width: 1200, height: 630, alt: "AuditSEO" }] },
  twitter: { card: "summary_large_image", title: "AuditSEO — Auditoria técnica de SEO", description: DESC, images: [`${SITE}/og.png`] },
  robots: { index: true, follow: true },
};

async function brandCss(): Promise<string> {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE) return "";
    const { data } = await createAdminClient().from("brand_settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return "";
    const v: string[] = [];
    const map: Record<string, string> = { logo_site_px: "--logo-site", logo_login_px: "--logo-login", logo_dashboard_px: "--logo-dashboard", logo_admin_px: "--logo-admin", favicon_px: "--favicon-size" };
    for (const [col, cssvar] of Object.entries(map)) if ((data as any)[col]) v.push(`${cssvar}:${(data as any)[col]}px`);
    return v.length ? `:root{${v.join(";")}}` : "";
  } catch { return ""; }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const css = await brandCss();
  return (
    <html lang="pt-BR" className={inter.variable}>
      {css && <head><style dangerouslySetInnerHTML={{ __html: css }} /></head>}
      <body className="font-sans antialiased"><Abertura />{children}<CookieConsent /><ChatSistema /><DadosDoSite />
      </body>
    </html>
  );
}
