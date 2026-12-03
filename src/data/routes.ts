import type { Lang } from '../i18n/ui';

/** Páginas fixas e o caminho equivalente em cada idioma (alimenta menu, hreflang e seletor de idioma). */
export const pages = {
  home: { pt: '/', es: '/es/', en: '/en/' },
  tours: { pt: '/passeios/', es: '/es/tours/', en: '/en/tours/' },
  guide: { pt: '/guia-turistico-medellin/', es: '/es/guia-turistico-medellin/', en: '/en/medellin-tour-guide/' },
  contact: { pt: '/contato/', es: '/es/contacto/', en: '/en/contact/' },
  privacy: { pt: '/politica-de-privacidade/', es: '/es/politica-de-privacidad/', en: '/en/privacy-policy/' },
  articles: { pt: '/artigos/', es: '/es/articulos/', en: '/en/articles/' },
  transfer: { pt: '/traslado-aeroporto-medellin/', es: '/es/traslado-aeropuerto-medellin/', en: '/en/medellin-airport-transfer/' },
  concierge: { pt: '/concierge-medellin/', es: '/es/concierge-medellin/', en: '/en/concierge-medellin/' },
  emergency: { pt: '/emergencia/', es: '/es/emergencia/', en: '/en/emergency/' },
} as const satisfies Record<string, Record<Lang, string>>;

export type PageId = keyof typeof pages;
export const pagePath = (lang: Lang, id: PageId) => pages[id][lang];
export const POSTS_PER_PAGE = 12;
