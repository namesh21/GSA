import type { Lang } from '../i18n/ui';

/**
 * Reserva do traslado: o hub é o site do parceiro, medellinarrivals.com.
 * O Guia San Andrés só indica e manda o visitante para lá, já no idioma da página.
 * As UTMs deixam a origem visível no analytics do Arrivals.
 * Não dá para abrir a reserva num modal (iframe): o Arrivals responde com
 * X-Frame-Options: SAMEORIGIN, então o link abre em nova aba.
 */
const BASE = 'https://medellinarrivals.com';
const LANG_PATH: Record<Lang, string> = { pt: '/pt', es: '/es', en: '/' };

export function arrivalsUrl(lang: Lang, placement: string): string {
  const url = new URL(LANG_PATH[lang], BASE);
  url.searchParams.set('utm_source', 'guiasanandres');
  url.searchParams.set('utm_medium', 'partner');
  url.searchParams.set('utm_campaign', 'traslado_mde');
  url.searchParams.set('utm_content', placement);
  return url.toString();
}
