import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return { name: 'AuditSEO — Auditoria técnica de SEO com relatórios profissionais', short_name: 'AuditSEO', description: 'Rode auditorias técnicas de SEO e receba relatórios profissionais com plano de ação.', start_url: '/', display: 'standalone', background_color: '#1F2537', theme_color: '#F04A16', icons: [{ src: '/icon.png', sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: '/icon.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' }] }
}
