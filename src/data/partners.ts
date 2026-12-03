/**
 * Ferramentas de charlesdesena.com.br embutidas nos clusters.
 * `enabled: false` até confirmarmos que a página abre e aceita ser
 * embutida (sem X-Frame-Options/CSP bloqueando). Para ligar: enabled: true.
 */
import type { Lang } from '../i18n/ui';
import type { RegionId } from './regions';

export interface PartnerTool {
  id: 'hostels' | 'oportunidades';
  region: RegionId;
  url: string;
  enabled: boolean;
  height: number;
  title: Record<Lang, string>;
  lead: Record<Lang, string>;
  open: Record<Lang, string>;
}

export const partnerTools: PartnerTool[] = [
  {
    id: 'hostels',
    region: 'medellin',
    url: 'https://www.charlesdesena.com.br/guia-hostels-medellin/',
    enabled: false,
    height: 900,
    title: { pt: 'Onde ficar: guia de hostels', es: 'Dónde quedarse: guía de hostales', en: 'Where to stay: hostel guide' },
    lead: { pt: 'Compare hostels por bairro, preço e estilo antes de reservar.', es: 'Compara hostales por barrio, precio y estilo antes de reservar.', en: 'Compare hostels by neighborhood, price and style before you book.' },
    open: { pt: 'Abrir o guia em tela cheia', es: 'Abrir la guía en pantalla completa', en: 'Open the guide full screen' },
  },
  {
    id: 'oportunidades',
    region: 'medellin',
    url: 'https://www.charlesdesena.com.br/mapa-oportunidades-medellin/',
    enabled: false,
    height: 760,
    title: { pt: 'Onde encontrar', es: 'Dónde encontrar', en: 'Where to find it' },
    lead: { pt: 'Mapa de negócios da cidade: serviços, comércio e oportunidades perto de você.', es: 'Mapa de negocios de la ciudad: servicios, comercio y oportunidades cerca de ti.', en: 'City business map: services, shops and opportunities near you.' },
    open: { pt: 'Abrir o mapa em tela cheia', es: 'Abrir el mapa en pantalla completa', en: 'Open the map full screen' },
  },
];

export const toolsFor = (region: RegionId) => partnerTools.filter((t) => t.region === region && t.enabled);
