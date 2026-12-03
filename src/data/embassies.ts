/**
 * Embaixadas mais procuradas pelos leitores. Todas ficam em Bogotá e atendem
 * o país inteiro por telefone. Só entram números com fonte oficial; cada
 * entrada guarda a fonte e a data da conferência. Revisar a cada 6 meses.
 *
 * Para incluir um consulado local (ex.: honorário em Medellín), adicione uma
 * entrada com `city` igual ao id da região — ela aparece só naquele cluster.
 */
import type { Lang } from '../i18n/ui';
import type { RegionId } from './regions';

export interface Embassy {
  country: Record<Lang, string>;
  flag: string;
  office: Record<Lang, string>;
  /** região onde fica o escritório; Bogotá atende todo o país */
  city: RegionId;
  phone?: string;
  emergency?: { number: string; note: Record<Lang, string> };
  source: string;
  checked: string; // AAAA-MM
}

export const embassies: Embassy[] = [
  {
    country: { pt: 'Brasil', es: 'Brasil', en: 'Brazil' },
    flag: '🇧🇷',
    office: { pt: 'Embaixada em Bogotá (setor consular)', es: 'Embajada en Bogotá (sección consular)', en: 'Embassy in Bogotá (consular section)' },
    city: 'bogota',
    emergency: { number: '+57 310 809 6169', note: { pt: 'Plantão consular, só emergências', es: 'Guardia consular, solo emergencias', en: 'Consular duty line, emergencies only' } },
    source: 'https://www.gov.br/mre/pt-br/embaixada-bogota/consular/brasileiros',
    checked: '2026-12',
  },
  {
    country: { pt: 'Estados Unidos', es: 'Estados Unidos', en: 'United States' },
    flag: '🇺🇸',
    office: { pt: 'Embaixada em Bogotá', es: 'Embajada en Bogotá', en: 'Embassy in Bogotá' },
    city: 'bogota',
    phone: '+57 601 275 2000',
    emergency: { number: '+57 601 275 2000', note: { pt: 'Fora do expediente: ligue e tecle 0', es: 'Fuera de horario: llame y marque 0', en: 'After hours: call and press 0' } },
    source: 'https://travel.state.gov/content/travel/en/traveladvisories/traveladvisories/colombia-travel-advisory.html',
    checked: '2026-12',
  },
  {
    country: { pt: 'Canadá', es: 'Canadá', en: 'Canada' },
    flag: '🇨🇦',
    office: { pt: 'Embaixada em Bogotá', es: 'Embajada en Bogotá', en: 'Embassy in Bogotá' },
    city: 'bogota',
    phone: '+57 601 657 9800',
    emergency: { number: '+1 613 996 8885', note: { pt: 'Centro de emergência em Ottawa, 24 h', es: 'Centro de emergencias en Ottawa, 24 h', en: 'Emergency centre in Ottawa, 24 h' } },
    source: 'https://travel.gc.ca/assistance/embassies-consulates/colombia',
    checked: '2026-12',
  },
  {
    country: { pt: 'México', es: 'México', en: 'Mexico' },
    flag: '🇲🇽',
    office: { pt: 'Embaixada em Bogotá (seção consular, ramais 152–155)', es: 'Embajada en Bogotá (sección consular, ext. 152–155)', en: 'Embassy in Bogotá (consular section, ext. 152–155)' },
    city: 'bogota',
    phone: '+57 601 747 7160',
    emergency: { number: '+57 313 878 6028', note: { pt: 'Emergências, também por WhatsApp', es: 'Emergencias, también por WhatsApp', en: 'Emergencies, also on WhatsApp' } },
    source: 'https://embamex.sre.gob.mx/colombia/index.php/servicios-consulares/proteccion',
    checked: '2026-12',
  },
  {
    country: { pt: 'Espanha', es: 'España', en: 'Spain' },
    flag: '🇪🇸',
    office: { pt: 'Consulado-Geral em Bogotá', es: 'Consulado General en Bogotá', en: 'Consulate General in Bogotá' },
    city: 'bogota',
    phone: '+57 601 628 3910',
    emergency: { number: '+57 316 473 3216', note: { pt: 'Emergências, 24 h', es: 'Emergencias, 24 h', en: 'Emergencies, 24 h' } },
    source: 'https://www.exteriores.gob.es/Consulados/bogota/es',
    checked: '2026-12',
  },
  {
    country: { pt: 'França', es: 'Francia', en: 'France' },
    flag: '🇫🇷',
    office: { pt: 'Embaixada em Bogotá', es: 'Embajada en Bogotá', en: 'Embassy in Bogotá' },
    city: 'bogota',
    phone: '+57 601 378 9515',
    source: 'https://www.diplomatie.gouv.fr/fr/information-par-pays/colombie',
    checked: '2026-12',
  },
  {
    country: { pt: 'Itália', es: 'Italia', en: 'Italy' },
    flag: '🇮🇹',
    office: { pt: 'Embaixada em Bogotá', es: 'Embajada en Bogotá', en: 'Embassy in Bogotá' },
    city: 'bogota',
    phone: '+57 601 218 7206',
    source: 'https://ambbogota.esteri.it/',
    checked: '2026-12',
  },
];

/** Diretório oficial da UE: embaixadas de todos os países do bloco na Colômbia. */
export const euDirectory = 'https://consular-protection.ec.europa.eu/';

export const embassiesFor = (region: RegionId) => embassies.filter((e) => e.city === 'bogota' || e.city === region)
  .sort((a, b) => Number(b.city === region && region !== 'bogota') - Number(a.city === region && region !== 'bogota'));
