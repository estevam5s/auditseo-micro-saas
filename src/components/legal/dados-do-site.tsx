/** Dados estruturados para buscadores: quem faz, o que é e onde fica. Só fatos, sem nota nem avaliação. */
const DADOS = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': 'https://seo.sysresearch.com.br/#site', url: 'https://seo.sysresearch.com.br', name: 'AuditSEO', inLanguage: 'pt-BR', publisher: { '@id': 'https://seo.sysresearch.com.br/#autor' } },
    { '@type': 'Person', '@id': 'https://seo.sysresearch.com.br/#autor', name: 'Estevam Souza', url: 'https://www.estevamsouza.com.br' },
    { '@type': 'SoftwareApplication', name: 'AuditSEO', url: 'https://seo.sysresearch.com.br', applicationCategory: 'BusinessApplication', operatingSystem: 'Web', inLanguage: 'pt-BR', description: 'Auditoria técnica de SEO com nota de 0 a 100 em 20 categorias e relatório em PDF.', author: { '@id': 'https://seo.sysresearch.com.br/#autor' } },
  ],
};
export const DadosDoSite = () => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(DADOS).replace(/</g, '\\u003c') }} />;
