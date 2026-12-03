/**
 * Liga reserva ↔ agenda ↔ voo.
 * - eventsFor(): transforma uma reserva confirmada em eventos de agenda (um por trecho).
 * - syncEvent(): compara o evento com o status do voo e devolve o que mudar.
 * Funções puras (sem rede) para poder testar; quem chama faz as requisições.
 */
import { transferConfig as cfg, zones } from '../../data/transfer';
import type { BookingRecord } from '../transfer';
import type { CalEvent } from './gcal';
import { eventIdFor } from './gcal';
import type { FlightStatus } from './flights';

export interface Assignment { driverName: string; driverPhone?: string; vehicle?: string; note?: string }

const MIN = 60_000;
const EVENT_MINUTES = 75;
/** mudanças menores que isso não mexem na agenda */
const CHANGE_THRESHOLD_MIN = 5;

const tz = cfg.timezone;
export const hhmm = (ms: number) => new Date(ms).toLocaleTimeString('pt-BR', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false });
export const ddmmHhmm = (ms: number) => new Date(ms).toLocaleString('pt-BR', { timeZone: tz, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');
const iso = (ms: number) => new Date(ms).toISOString();
const wa = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;

function title(dir: string, flight: string, flightAtMs: number, pickupMs: number, name: string, prefix = '') {
  return dir === 'airport_to_city'
    ? `${prefix}🛬 Busca MDE ${hhmm(pickupMs)} · ${flight} · ${name}`
    : `${prefix}🛫 Levar ao MDE ${hhmm(pickupMs)} · ${flight} decola ${hhmm(flightAtMs)} · ${name}`;
}

export function eventsFor(b: BookingRecord, a: Assignment): (CalEvent & { id: string })[] {
  const zone = zones.find((z) => z.id === b.zone)?.name.pt ?? b.zone;
  return b.legs.map((leg, i) => {
    const pickup = Date.parse(leg.pickupAt);
    const flightAt = Date.parse(`${leg.flightDate}T${leg.flightTime}:00${cfg.utcOffset}`);
    const arrival = leg.direction === 'airport_to_city';
    const lines = [
      `Reserva ${b.id} — trecho ${i + 1}/${b.legs.length}`,
      arrival ? `Pouso previsto: ${ddmmHhmm(flightAt)} (voo ${leg.flightNumber}${leg.international ? ', internacional' : ''})` : `Decolagem: ${ddmmHhmm(flightAt)} (voo ${leg.flightNumber}${leg.international ? ', internacional' : ''}). Busca na cidade: ${ddmmHhmm(pickup)}`,
      arrival ? `Espera grátis: ${cfg.waitFreeMinutes} min a partir do pouso real + ${cfg.waitGraceMinutes} min de tolerância` : '',
      '',
      `Cliente: ${b.customer.name}`,
      `WhatsApp: ${wa(b.customer.whatsapp)}`,
      `E-mail: ${b.customer.email}`,
      `${arrival ? 'Destino' : 'Buscar em'}: ${b.destination} (${zone}, ${b.accommodationType})`,
      `Passageiros: ${b.passengers} · malas grandes: ${b.largeBags} · cadeirinhas: ${b.childSeats}`,
      `Preferência de motorista: ${b.driverPreference}`,
      b.notes ? `Observações: ${b.notes}` : '',
      '',
      `Motorista: ${a.driverName}${a.driverPhone ? ` (${wa(a.driverPhone)})` : ''}${a.vehicle ? ` · ${a.vehicle}` : ''}`,
      a.note ? `Nota da operação: ${a.note}` : '',
      `Valor: COP ${leg.fare.toLocaleString('es-CO')} · pagamento: ${b.paymentStatus}`,
      `Acompanhar voo: https://www.flightradar24.com/data/flights/${leg.flightNumber.replace(/\s+/g, '').toLowerCase()}`,
      '',
      '— Histórico do voo —',
    ].filter((l, idx, arr) => l !== '' || arr[idx - 1] !== '');
    return {
      id: eventIdFor(b.id, i),
      summary: title(leg.direction, leg.flightNumber, flightAt, pickup, b.customer.name),
      description: lines.join('\n'),
      location: arrival ? 'Aeropuerto Internacional José María Córdova (MDE), Rionegro' : b.destination,
      start: { dateTime: iso(pickup), timeZone: tz },
      end: { dateTime: iso(pickup + EVENT_MINUTES * MIN), timeZone: tz },
      // vale para quem cria; motoristas usam a notificação padrão da agenda compartilhada (2 h antes)
      reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: 120 }, { method: 'popup', minutes: 30 }] },
      extendedProperties: {
        private: {
          gsa: 'traslado',
          booking: b.id,
          leg: String(i),
          dir: leg.direction,
          flight: leg.flightNumber.replace(/\s+/g, '').toUpperCase(),
          fdate: leg.flightDate,
          scheduledAt: iso(flightAt),
          flightAt: iso(flightAt),
          fstatus: 'Scheduled',
          name: b.customer.name,
        },
      },
    };
  });
}

/** Com que frequência consultar o voo, de acordo com a distância até a busca. */
export function shouldCheck(now: number, startMs: number, checkedAt?: string): boolean {
  const hours = (startMs - now) / 3600_000;
  if (hours > 30 || hours < -2) return false;
  const every = hours > 6 ? 60 : 15;
  const last = checkedAt ? Date.parse(checkedAt) : 0;
  return now - last >= (every - 1) * MIN;
}

export interface SyncResult {
  patch: Partial<CalEvent>;
  /** mensagem para a operação; undefined = nada relevante mudou */
  alert?: string;
}

export function syncEvent(ev: CalEvent, fs: FlightStatus | undefined, now: number): SyncResult {
  const p = ev.extendedProperties?.private ?? {};
  const props: Record<string, string> = { ...p, checkedAt: iso(now) };
  const done = (alert?: string, extra: Partial<CalEvent> = {}): SyncResult => ({ patch: { ...extra, extendedProperties: { private: props } }, alert });
  if (!fs) return done();

  const prevFlightAt = Date.parse(p.flightAt);
  const scheduledAt = Date.parse(p.scheduledAt);
  const startMs = Date.parse(ev.start.dateTime);
  const arrival = p.dir === 'airport_to_city';
  const cancelled = /cancel|divert/i.test(fs.status);
  const moved = Math.abs(fs.bestAt - prevFlightAt) >= CHANGE_THRESHOLD_MIN * MIN;
  const statusChanged = fs.status !== p.fstatus;
  props.flightAt = iso(fs.bestAt);
  props.fstatus = fs.status;

  if (!moved && !(cancelled && statusChanged)) return done();

  const delayMin = Math.round((fs.bestAt - scheduledAt) / MIN);
  const delayTxt = delayMin === 0 ? 'no horário' : delayMin > 0 ? `${delayMin} min de atraso` : `${-delayMin} min adiantado`;
  const what = arrival ? 'Pouso' : 'Decolagem';
  const log = cancelled
    ? `${ddmmHhmm(now)} — voo ${p.flight}: ${fs.status.toUpperCase()}`
    : `${ddmmHhmm(now)} — ${what} ${hhmm(prevFlightAt)} → ${hhmm(fs.bestAt)} (${delayTxt}, ${fs.source})`;

  // chegada: a busca acompanha o pouso. Saída: a busca fica, a operação decide com o cliente.
  const newStart = arrival && !cancelled ? fs.bestAt : startMs;
  const flag = cancelled ? '❌ VOO CANCELADO · ' : Math.abs(delayMin) >= 15 ? '⚠️ ' : '';
  const patch: Partial<CalEvent> = {
    summary: title(p.dir, p.flight, fs.bestAt, newStart, p.name ?? '', flag),
    description: `${ev.description ?? ''}\n${log}`,
  };
  if (newStart !== startMs) {
    patch.start = { dateTime: iso(newStart), timeZone: tz };
    patch.end = { dateTime: iso(newStart + EVENT_MINUTES * MIN), timeZone: tz };
  }
  const alert = cancelled
    ? `Reserva ${p.booking}: voo ${p.flight} ${fs.status}. Falar com ${p.name}.`
    : arrival
      ? `Reserva ${p.booking}: voo ${p.flight} agora pousa ${hhmm(fs.bestAt)} (${delayTxt}). Busca movida na agenda; motorista sai 2 h antes.`
      : `Reserva ${p.booking}: voo ${p.flight} agora decola ${hhmm(fs.bestAt)} (${delayTxt}). Busca mantida em ${hhmm(startMs)} — confirmar com ${p.name} se quer mudar.`;
  return done(alert, patch);
}
