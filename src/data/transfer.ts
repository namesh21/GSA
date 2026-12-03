/**
 * Traslado premium Aeroporto MDE <-> Medellín (Beta v1).
 *
 * TODOS os valores marcados com "SIMULADO" são parâmetros de validação com os
 * sócios — não são preços reais. Enquanto `launched` for false a página sai
 * com noindex, um aviso de beta e fora do menu.
 */
import type { Lang } from '../i18n/ui';

export const transferConfig = {
  launched: false,
  airportCode: 'MDE' as const,
  timezone: 'America/Bogota' as const,
  utcOffset: '-05:00', // Colômbia não tem horário de verão
  currency: 'COP' as const,

  // ---- preço (SIMULADO) --------------------------------------------------
  marginPct: 20,
  returnDiscountPct: 10,
  /** acréscimo para trechos entre 22h e 5h */
  nightSurchargePct: 15,
  nightStartHour: 22,
  nightEndHour: 5,
  /** câmbio só para exibir valor aproximado ao cliente (SIMULADO) */
  fx: { BRL: 0.00135, USD: 0.00025 },

  // ---- veículo e capacidade ------------------------------------------------
  vehicle: { name: 'GAC Aion', maxPassengers: 4, maxLargeBags: 3, maxChildSeats: 2 },

  // ---- políticas -----------------------------------------------------------
  waitFreeMinutes: 60,
  waitGraceMinutes: 30,
  cancelFreeHours: 24,
  /** antecedência mínima para pedir um traslado */
  minLeadHours: 6,
  /** busca na cidade para voos de saída: horas antes da decolagem */
  pickupLeadHours: { international: 4, domestic: 3 },
  /** estadias a partir daqui recebem sugestão de passeios de dia inteiro */
  longStayNights: 4,
} as const;

export type ZoneId = 'poblado' | 'laureles' | 'envigado' | 'centro' | 'llanogrande' | 'outro';

/** Tarifa-base por zona, um trecho, em COP (SIMULADO). */
export const zones: { id: ZoneId; baseFare: number; minutes: string; name: Record<Lang, string> }[] = [
  { id: 'poblado', baseFare: 115000, minutes: '40–50', name: { pt: 'El Poblado / Provenza', es: 'El Poblado / Provenza', en: 'El Poblado / Provenza' } },
  { id: 'laureles', baseFare: 125000, minutes: '50–60', name: { pt: 'Laureles / Estadio / Belén', es: 'Laureles / Estadio / Belén', en: 'Laureles / Estadio / Belén' } },
  { id: 'envigado', baseFare: 125000, minutes: '45–55', name: { pt: 'Envigado / Sabaneta', es: 'Envigado / Sabaneta', en: 'Envigado / Sabaneta' } },
  { id: 'centro', baseFare: 120000, minutes: '45–55', name: { pt: 'Centro / La Candelaria', es: 'Centro / La Candelaria', en: 'Downtown / La Candelaria' } },
  { id: 'llanogrande', baseFare: 75000, minutes: '15–25', name: { pt: 'Llanogrande / Rionegro', es: 'Llanogrande / Rionegro', en: 'Llanogrande / Rionegro' } },
  { id: 'outro', baseFare: 140000, minutes: '45–70', name: { pt: 'Outro bairro da região metropolitana', es: 'Otro barrio del área metropolitana', en: 'Another neighborhood in the metro area' } },
];

export interface ConciergeItem { id: string; icon: string; title: string; text: string; tags: ('airbnb' | 'hotel' | 'long' | 'short' | 'all')[] }
export interface ConciergeCategory { id: 'tours' | 'wellness' | 'vip'; title: string; lead: string; items: ConciergeItem[] }

export const concierge: Record<Lang, ConciergeCategory[]> = {
  pt: [
    {
      id: 'tours',
      title: 'Passeios com guia privado',
      lead: 'Em português, só você e seu grupo.',
      items: [
        { id: 'comuna13', icon: '🎨', title: 'Comuna 13 e Metrocable', text: 'Meio período. Grafites, hip-hop e a história do bairro.', tags: ['all', 'short'] },
        { id: 'guatape', icon: '🪨', title: 'Guatapé e Piedra del Peñol', text: 'Dia inteiro, com transporte privativo elétrico.', tags: ['long'] },
        { id: 'cafe', icon: '☕', title: 'Fazenda de café', text: 'Do pé à xícara, com degustação. Meio período ou dia inteiro.', tags: ['long'] },
        { id: 'noite', icon: '🌙', title: 'Noite em El Poblado', text: 'Provenza e Parque Lleras com quem sabe onde ir.', tags: ['all'] },
      ],
    },
    {
      id: 'wellness',
      title: 'Bem-estar no seu Airbnb ou hotel',
      lead: 'Profissionais parceiros atendem onde você está hospedado.',
      items: [
        { id: 'massagem', icon: '💆', title: 'Massagem relaxante', text: 'Ideal depois do voo. 60 ou 90 minutos.', tags: ['airbnb', 'all'] },
        { id: 'cabelo', icon: '💇', title: 'Cabelo e escova', text: 'Para festas, casamentos ou só para aproveitar.', tags: ['airbnb'] },
        { id: 'unhas', icon: '💅', title: 'Manicure e pedicure', text: 'Atendimento em domicílio com material descartável.', tags: ['airbnb'] },
        { id: 'barba', icon: '🧔', title: 'Barbeiro em domicílio', text: 'Corte e barba sem sair do apartamento.', tags: ['airbnb'] },
      ],
    },
    {
      id: 'vip',
      title: 'Apoio VIP',
      lead: 'O que normalmente toma o primeiro dia da viagem.',
      items: [
        { id: 'esim', icon: '📶', title: 'Chip ou eSIM colombiano', text: 'Você chega com internet funcionando.', tags: ['all'] },
        { id: 'mercado', icon: '🛒', title: 'Mercado entregue no Airbnb', text: 'Sua lista esperando na geladeira.', tags: ['airbnb'] },
        { id: 'restaurantes', icon: '🍽️', title: 'Reservas em restaurantes', text: 'As mesas mais disputadas de El Poblado e Laureles.', tags: ['all'] },
        { id: 'futebol', icon: '⚽', title: 'Ingressos de futebol', text: 'Nacional ou Medellín no Atanasio Girardot, com acompanhante.', tags: ['all'] },
      ],
    },
  ],
  es: [
    {
      id: 'tours',
      title: 'Tours con guía privado',
      lead: 'Solo tú y tu grupo.',
      items: [
        { id: 'comuna13', icon: '🎨', title: 'Comuna 13 y Metrocable', text: 'Medio día. Grafitis, hip-hop y la historia del barrio.', tags: ['all', 'short'] },
        { id: 'guatape', icon: '🪨', title: 'Guatapé y Piedra del Peñol', text: 'Día completo, con transporte privado eléctrico.', tags: ['long'] },
        { id: 'cafe', icon: '☕', title: 'Finca cafetera', text: 'Del cultivo a la taza, con degustación. Medio día o día completo.', tags: ['long'] },
        { id: 'noite', icon: '🌙', title: 'Noche en El Poblado', text: 'Provenza y el Parque Lleras con quien sabe a dónde ir.', tags: ['all'] },
      ],
    },
    {
      id: 'wellness',
      title: 'Bienestar en tu Airbnb u hotel',
      lead: 'Profesionales aliados te atienden donde te hospedas.',
      items: [
        { id: 'massagem', icon: '💆', title: 'Masaje relajante', text: 'Ideal después del vuelo. 60 o 90 minutos.', tags: ['airbnb', 'all'] },
        { id: 'cabelo', icon: '💇', title: 'Peinado y cepillado', text: 'Para fiestas, matrimonios o simplemente disfrutar.', tags: ['airbnb'] },
        { id: 'unhas', icon: '💅', title: 'Manicure y pedicure', text: 'Servicio a domicilio con material desechable.', tags: ['airbnb'] },
        { id: 'barba', icon: '🧔', title: 'Barbero a domicilio', text: 'Corte y barba sin salir del apartamento.', tags: ['airbnb'] },
      ],
    },
    {
      id: 'vip',
      title: 'Apoyo VIP',
      lead: 'Lo que normalmente se lleva el primer día del viaje.',
      items: [
        { id: 'esim', icon: '📶', title: 'SIM o eSIM colombiana', text: 'Llegas con internet funcionando.', tags: ['all'] },
        { id: 'mercado', icon: '🛒', title: 'Mercado entregado en el Airbnb', text: 'Tu lista esperándote en la nevera.', tags: ['airbnb'] },
        { id: 'restaurantes', icon: '🍽️', title: 'Reservas en restaurantes', text: 'Las mesas más pedidas de El Poblado y Laureles.', tags: ['all'] },
        { id: 'futebol', icon: '⚽', title: 'Boletas de fútbol', text: 'Nacional o Medellín en el Atanasio Girardot, con acompañante.', tags: ['all'] },
      ],
    },
  ],
  en: [
    {
      id: 'tours',
      title: 'Private guided tours',
      lead: 'Just you and your group.',
      items: [
        { id: 'comuna13', icon: '🎨', title: 'Comuna 13 and Metrocable', text: 'Half day. Graffiti, hip-hop and the story of the neighborhood.', tags: ['all', 'short'] },
        { id: 'guatape', icon: '🪨', title: 'Guatapé and El Peñol Rock', text: 'Full day, with private electric transport.', tags: ['long'] },
        { id: 'cafe', icon: '☕', title: 'Coffee farm', text: 'From plant to cup, with tasting. Half day or full day.', tags: ['long'] },
        { id: 'noite', icon: '🌙', title: 'A night in El Poblado', text: 'Provenza and Parque Lleras with someone who knows where to go.', tags: ['all'] },
      ],
    },
    {
      id: 'wellness',
      title: 'Wellness at your Airbnb or hotel',
      lead: 'Partner professionals come to where you’re staying.',
      items: [
        { id: 'massagem', icon: '💆', title: 'Relaxing massage', text: 'Perfect after the flight. 60 or 90 minutes.', tags: ['airbnb', 'all'] },
        { id: 'cabelo', icon: '💇', title: 'Hair and blow-dry', text: 'For parties, weddings or just to treat yourself.', tags: ['airbnb'] },
        { id: 'unhas', icon: '💅', title: 'Manicure and pedicure', text: 'At-home service with disposable tools.', tags: ['airbnb'] },
        { id: 'barba', icon: '🧔', title: 'At-home barber', text: 'Haircut and beard without leaving the apartment.', tags: ['airbnb'] },
      ],
    },
    {
      id: 'vip',
      title: 'VIP support',
      lead: 'The things that usually eat up the first day of a trip.',
      items: [
        { id: 'esim', icon: '📶', title: 'Colombian SIM or eSIM', text: 'You land with working internet.', tags: ['all'] },
        { id: 'mercado', icon: '🛒', title: 'Groceries delivered to your Airbnb', text: 'Your shopping list waiting in the fridge.', tags: ['airbnb'] },
        { id: 'restaurantes', icon: '🍽️', title: 'Restaurant bookings', text: 'The most sought-after tables in El Poblado and Laureles.', tags: ['all'] },
        { id: 'futebol', icon: '⚽', title: 'Football tickets', text: 'Nacional or Medellín at the Atanasio Girardot, with a companion.', tags: ['all'] },
      ],
    },
  ],
};
