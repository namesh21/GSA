/**
 * Redirects permanentes (301) herdados do WordPress e URLs /amp/.
 * Compartilhados entre o middleware da Cloudflare Workers e o script de QA
 * (scripts/check-redirects.ts).
 */
export interface RedirectRule {
  source: string;
  destination: string;
}

export const redirectRules: RedirectRule[] = [
  { source: '/guia-de-medellin/amp/', destination: '/medellin/' },
  { source: '/guia-de-medellin/', destination: '/medellin/' },
  { source: '/es/guia-medellin/amp/', destination: '/es/medellin/' },
  { source: '/es/guia-medellin/', destination: '/es/medellin/' },
  { source: '/es/guia-turistico-en-medellin/', destination: '/es/guia-turistico-medellin/' },
  { source: '/contato/amp/', destination: '/contato/' },
  { source: '/dicas-pt/qual-o-melhor-celular-para-levar-na-viagem-veja-5-opcoes/', destination: '/como-habilitar-o-celular-para-viagem-internacional/' },
  { source: '/dicas-pt/qual-o-melhor-celular-para-levar-na-viagem-veja-5-opcoes/amp/', destination: '/como-habilitar-o-celular-para-viagem-internacional/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/o-que-e-estoque-de-seguranca-guia-completo-com-detalhes/', destination: '/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/o-que-e-estoque-de-seguranca-guia-completo-com-detalhes/amp/', destination: '/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/o-que-fazer-de-janta-confira-10-otimas-receitas-para-sua-noite/', destination: '/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/o-que-fazer-de-janta-confira-10-otimas-receitas-para-sua-noite/amp/', destination: '/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/integracao-de-chatbot-no-whatsapp-business-api-como-funciona/', destination: '/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/integracao-de-chatbot-no-whatsapp-business-api-como-funciona/amp/', destination: '/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/o-que-fazer-em-cartagena-colombia-10-dicas-para-seu-roteiro-2/', destination: '/o-que-fazer-em-cartagena-colombia-10-dicas-para-seu-roteiro/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/o-que-fazer-em-cartagena-colombia-10-dicas-para-seu-roteiro-2/amp/', destination: '/o-que-fazer-em-cartagena-colombia-10-dicas-para-seu-roteiro/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/:slug/amp/', destination: '/:slug/' },
  { source: '/es/:cat(consejos|lugares|hoteles-y-posadas|restaurantes-es|sem-categoria-es)/:slug/amp/', destination: '/es/:slug/' },
  { source: '/es/medellin-es/:slug/amp/', destination: '/es/medellin/:slug/' },
  { source: '/:path*/amp/', destination: '/:path*/' },
  { source: '/dicas-pt/', destination: '/caribe/' },
  { source: '/dicas-pt/page/:n/', destination: '/caribe/' },
  { source: '/locais-pt/', destination: '/caribe/' },
  { source: '/locais-pt/page/:n/', destination: '/caribe/' },
  { source: '/sem-categoria-pt/', destination: '/caribe/' },
  { source: '/sem-categoria-pt/page/:n/', destination: '/caribe/' },
  { source: '/hoteis-e-pousadas-pt/', destination: '/caribe/san-andres/' },
  { source: '/hoteis-e-pousadas-pt/page/:n/', destination: '/caribe/san-andres/' },
  { source: '/hoteis-e-pousadas/', destination: '/caribe/san-andres/' },
  { source: '/hoteis-e-pousadas/page/:n/', destination: '/caribe/san-andres/' },
  { source: '/restaurantes/', destination: '/caribe/san-andres/' },
  { source: '/restaurantes/page/:n/', destination: '/caribe/san-andres/' },
  { source: '/es/consejos/', destination: '/es/caribe/' },
  { source: '/es/consejos/page/:n/', destination: '/es/caribe/' },
  { source: '/es/lugares/', destination: '/es/caribe/' },
  { source: '/es/lugares/page/:n/', destination: '/es/caribe/' },
  { source: '/es/hoteles-y-posadas/', destination: '/es/caribe/san-andres/' },
  { source: '/es/hoteles-y-posadas/page/:n/', destination: '/es/caribe/san-andres/' },
  { source: '/es/restaurantes-es/', destination: '/es/caribe/san-andres/' },
  { source: '/es/restaurantes-es/page/:n/', destination: '/es/caribe/san-andres/' },
  { source: '/es/sem-categoria-es/', destination: '/es/caribe/' },
  { source: '/es/sem-categoria-es/page/:n/', destination: '/es/caribe/' },
  { source: '/es/medellin-es/', destination: '/es/medellin/' },
  { source: '/es/medellin-es/page/:n/', destination: '/es/medellin/' },
  { source: '/:cat(dicas-pt|locais-pt|sem-categoria-pt|hoteis-e-pousadas-pt|hoteis-e-pousadas|restaurantes)/:slug/', destination: '/:slug/' },
  { source: '/es/:cat(consejos|lugares|hoteles-y-posadas|restaurantes-es|sem-categoria-es)/:slug/', destination: '/es/:slug/' },
  { source: '/es/medellin-es/:slug/', destination: '/es/medellin/:slug/' },
  { source: '/page/:n/', destination: '/artigos/' },
  { source: '/es/page/:n/', destination: '/es/articulos/' },
  { source: '/category/:path*', destination: '/' },
  { source: '/tag/:slug/', destination: '/artigos/' },
  { source: '/es/tag/:slug/', destination: '/es/articulos/' },
  { source: '/author/:slug/', destination: '/' },
  { source: '/feed/', destination: '/' },
  { source: '/es/feed/', destination: '/es/' },
  { source: '/comments/feed/', destination: '/' },
  { source: '/:slug/feed/', destination: '/:slug/' },
  { source: '/es/contato/', destination: '/es/contacto/' },
  { source: '/es/politica-de-privacidade/', destination: '/es/politica-de-privacidad/' },
  { source: '/politica-privacidade/', destination: '/politica-de-privacidade/' },
];

function compile(source: string): RegExp {
  let re = '';
  for (let i = 0; i < source.length; ) {
    const m = source.slice(i).match(/^:([a-zA-Z_]\w*)(\([^)]*\))?(\*)?/);
    if (m) {
      const [, name, group, star] = m;
      if (star) re += `(?<${name}>.*?)`;
      else re += `(?<${name}>${group ? group.slice(1, -1) : '[^/]+'})`;
      i += m[0].length;
    } else {
      re += source[i].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      i++;
    }
  }
  // /:path*/amp/ deve casar também com /amp/ na raiz; aceita com ou sem barra final
  const pattern = re.replace('(?<path>.*?)/', '(?<path>.*?)/?').replace(/\/$/, '/?');
  return new RegExp(`^${pattern}$`);
}

const compiled = redirectRules.map((r) => ({ ...r, re: compile(r.source) }));

export function matchRedirect(pathname: string): string | undefined {
  for (const r of compiled) {
    const m = pathname.match(r.re);
    if (!m) continue;
    let dest = r.destination;
    for (const [k, v] of Object.entries(m.groups ?? {})) {
      dest = dest.replace(`:${k}*`, v ?? '').replace(`:${k}`, v ?? '');
    }
    return dest.replace(/\/{2,}/g, '/');
  }
  return undefined;
}
