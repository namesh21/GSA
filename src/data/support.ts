/**
 * Apoio oficial ao turista por cluster (alcaldías, Policía de Turismo, pontos
 * de informação). Só entram contatos com fonte oficial; onde não achamos
 * telefone oficial, listamos o atendimento presencial. Revisar a cada 6 meses.
 * Para incluir um número que vocês confirmaram por telefone, adicione aqui
 * com a fonte (pode ser "ligação conferida em AAAA-MM").
 */
import type { Lang } from '../i18n/ui';
import type { RegionId } from './regions';

export interface SupportContact {
  region: RegionId;
  city: string;
  name: Record<Lang, string>;
  phone?: string;
  /** endereço/locais quando não há telefone oficial */
  where?: Record<Lang, string>;
  hours?: Record<Lang, string>;
  source: string;
  checked: string;
}

/** Linhas nacionais, valem em qualquer cidade. */
export const nationalLines = {
  emergency: '123',
  /** denúncia online da Polícia Nacional (roubo, perda de documentos) */
  onlineReport: 'https://adenunciar.policia.gov.co/',
};

export const supportContacts: SupportContact[] = [
  {
    region: 'bogota',
    city: 'Bogotá',
    name: { pt: 'Polícia de Turismo – Aeroporto El Dorado', es: 'Policía de Turismo – Aeropuerto El Dorado', en: 'Tourism Police – El Dorado Airport' },
    phone: '+57 320 294 9928',
    source: 'https://www.policia.gov.co/directorio/oficina-comando-especializado-aeropuerto-dorado',
    checked: '2026-12',
  },
  {
    region: 'cali',
    city: 'Cali',
    name: { pt: 'Ponto de Informação Turística (Alcaldía de Cali)', es: 'Punto de Información Turística (Alcaldía de Cali)', en: 'Tourist Information Point (Cali City Hall)' },
    phone: '+57 602 885 6173',
    hours: { pt: 'Seg. a sex., 8h–12h e 14h–17h', es: 'Lun. a vie., 8:00–12:00 y 14:00–17:00', en: 'Mon–Fri, 8 am–12 pm and 2–5 pm' },
    source: 'https://www.cali.gov.co/turista/publicaciones/103356/punto-de-informacion-turistica/',
    checked: '2026-12',
  },
  {
    region: 'medellin',
    city: 'Medellín',
    name: { pt: 'Pontos de Informação Turística (Alcaldía de Medellín)', es: 'Puntos de Información Turística (Alcaldía de Medellín)', en: 'Tourist Information Points (Medellín City Hall)' },
    where: { pt: 'Atendimento presencial na Plaza Botero, no Pueblito Paisa e no Centro de Turismo Inteligente de Parques del Río.', es: 'Atención presencial en la Plaza Botero, el Pueblito Paisa y el Centro de Turismo Inteligente de Parques del Río.', en: 'In-person help at Plaza Botero, Pueblito Paisa and the Smart Tourism Center at Parques del Río.' },
    source: 'https://www.medellin.gov.co/es/secretaria-de-turismo-y-entretenimiento/subsecretaria-de-planificacion-control-y-competitividad-turistica/',
    checked: '2026-12',
  },
  {
    region: 'caribe',
    city: 'Cartagena',
    name: { pt: 'Pontos de Informação Turística de Cartagena', es: 'Puntos de Información Turística de Cartagena', en: 'Cartagena Tourist Information Points' },
    where: { pt: 'Atendimento presencial no Muelle de La Bodeguita, no aeroporto Rafael Núñez e na Plaza de los Coches, com informação, assistência e segurança ao turista.', es: 'Atención presencial en el Muelle de La Bodeguita, el aeropuerto Rafael Núñez y la Plaza de los Coches, con información, asistencia y seguridad al turista.', en: 'In-person help at La Bodeguita pier, Rafael Núñez airport and Plaza de los Coches, with tourist information, assistance and safety.' },
    source: 'https://www.mincit.gov.co/prensa/noticias/turismo/cartagena-abre-primera-casa-del-consumidor-turista',
    checked: '2026-12',
  },
];

export const supportFor = (region: RegionId) => supportContacts.filter((c) => c.region === region);
