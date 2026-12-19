import type { Lang } from './ui';

/**
 * Textos do widget de parceiro (traslado do aeroporto MDE).
 * O Guia San Andrés é um site de turismo: o traslado é um serviço de parceiro,
 * exibido como cartão de parceiro em páginas de Medellín, com link para medellinarrivals.com, nunca como produto do site.
 */
export const partnerUi = {
  pt: {
    label: 'Parceiro',
    partner: 'Medellín Arrivals',
    title: 'Traslado do aeroporto de Medellín',
    text: 'Chegando pelo aeroporto José María Córdova (MDE)? Nosso parceiro faz o trajeto até o seu hotel em carro elétrico, com preço fechado.',
    cta: 'Ver preço e disponibilidade',
    disclosure: 'Serviço operado e cobrado pelo parceiro Medellín Arrivals. O Guia San Andrés apenas indica e pode receber comissão.',
    banner: 'Você está na reserva do parceiro Medellín Arrivals. O serviço é operado e cobrado por ele; o Guia San Andrés apenas indica.',
    backToGuide: 'Voltar ao guia de Medellín',
  },
  es: {
    label: 'Aliado',
    partner: 'Medellín Arrivals',
    title: 'Traslado del aeropuerto de Medellín',
    text: '¿Llegas por el aeropuerto José María Córdova (MDE)? Nuestro aliado hace el trayecto hasta tu hotel en carro eléctrico, con precio cerrado.',
    cta: 'Ver precio y disponibilidad',
    disclosure: 'Servicio operado y cobrado por el aliado Medellín Arrivals. La Guía San Andrés solo lo recomienda y puede recibir una comisión.',
    banner: 'Estás en la reserva del aliado Medellín Arrivals. El servicio lo opera y lo cobra él; la Guía San Andrés solo lo recomienda.',
    backToGuide: 'Volver a la guía de Medellín',
  },
  en: {
    label: 'Partner',
    partner: 'Medellín Arrivals',
    title: 'Medellín airport transfer',
    text: 'Flying into José María Córdova airport (MDE)? Our partner drives you to your hotel in an electric car, at a fixed price.',
    cta: 'Check price and availability',
    disclosure: 'Service operated and charged by our partner Medellín Arrivals. Guia San Andrés only recommends it and may earn a commission.',
    banner: 'You are on the booking page of our partner Medellín Arrivals. The service is operated and charged by them; Guia San Andrés only recommends it.',
    backToGuide: 'Back to the Medellín guide',
  },
} satisfies Record<Lang, Record<string, string>>;
