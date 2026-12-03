/**
 * Traslado premium MDE <-> Medellín (Beta v1).
 * Spec: "Fluxo da ideia — Traslado premium em Medellín" (dez/2026).
 *
 * Este módulo roda no navegador (fluxo de reserva) e no servidor (/api/traslado):
 * o servidor recalcula preço, noites e validações, nunca confia no que veio do cliente.
 */
import type { Lang } from '../i18n/ui';

const env = import.meta.env;
const num = (v: unknown, fallback: number | null): number | null => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return v === undefined || v === '' || Number.isNaN(n) ? fallback : n;
};

// ---------------------------------------------------------------------------
// Parâmetros comerciais (editáveis por variável de ambiente, sem mexer no código)
// ---------------------------------------------------------------------------
export type Currency = 'COP' | 'USD' | 'BRL';

export const transferConfig = {
  currency: 'COP' as Currency,
  /** custo base de um trecho, já com o pedágio do Túnel de Oriente. null = preço ainda não definido */
  baseFare: num(env.PUBLIC_TRANSFER_BASE_FARE, null),
  /** margem aplicada sobre o custo base (%), parâmetro interno */
  marginPct: num(env.PUBLIC_TRANSFER_MARGIN_PCT, 0)!,
  /** desconto do trecho de volta (%) quando a reserva é ida e volta */
  returnDiscountPct: num(env.PUBLIC_TRANSFER_RETURN_DISCOUNT_PCT, 0)!,
  /** lugares do carro (GAC Aion, 100% elétrico) */
  maxPassengers: num(env.PUBLIC_TRANSFER_MAX_PASSENGERS, 4)!,
  /** antecedência mínima para pedir o traslado (horas) */
  minLeadHours: num(env.PUBLIC_TRANSFER_MIN_LEAD_HOURS, 6)!,
  /** política operacional (spec, seção 6) */
  freeWaitMinutes: 60,
  graceMinutes: 30,
  freeCancelHours: 24,
  tunnelDetourExtraMin: [25, 40] as const,
  stayNightsForDayTrips: 4,
  airportCode: 'MDE' as const,
  timezone: 'America/Bogota' as const,
  /** Colômbia não tem horário de verão */
  utcOffset: '-05:00',
};

// ---------------------------------------------------------------------------
// Schema (pré-MCP) — BookingRecord
// ---------------------------------------------------------------------------
export type Direction = 'airport_to_city' | 'city_to_airport';
export type AccommodationType = 'hotel' | 'airbnb' | 'outro';
export type TripType = 'one_way' | 'return';
export type DriverPreference = 'male' | 'female' | 'any';
export type BookingStatus = 'pending_fleet_check' | 'awaiting_payment' | 'confirmed' | 'cancelled_no_match' | 'cancelled_by_user';
export type PaymentStatus = 'unpaid' | 'authorized' | 'paid' | 'refunded';

export interface BookingRecord {
  id: string;
  direction: Direction;
  airportCode: 'MDE';
  destination: string;
  accommodationType?: AccommodationType;
  timezone: 'America/Bogota';
  /** data/hora do pouso (airport_to_city) ou da busca no endereço (city_to_airport) */
  arrivalDate: string;
  arrivalTime: string;
  flightNumber: string;
  passengers: number;
  tripType: TripType;
  returnDate?: string;
  returnTime?: string;
  stayNights: number;
  driverPreference: DriverPreference;
  language: Lang;
  currency: Currency;
  /** null enquanto a tarifa não estiver configurada: valor fechado vai na confirmação */
  quotedTotal: number | null;
  quote: Quote | null;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  conciergeOptIn: boolean;
  conciergeOptInAt?: string;
  conciergeOptInScope?: string;
  whatsapp: string;
  name: string;
  email: string;
  privacyConsentAt: string;
  createdAt: string;
  source?: string;
}

/** O que o navegador envia (o resto é calculado no servidor). */
export type BookingInput = Pick<
  BookingRecord,
  'direction' | 'destination' | 'accommodationType' | 'arrivalDate' | 'arrivalTime' | 'flightNumber' | 'passengers' | 'tripType' | 'returnDate' | 'returnTime' | 'driverPreference' | 'language' | 'conciergeOptIn' | 'whatsapp' | 'name' | 'email'
> & { privacyConsent: boolean };

// ---------------------------------------------------------------------------
// Regras
// ---------------------------------------------------------------------------
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** instante (ms) de uma data/hora local de Medellín */
export function localInstant(date: string, time: string): number {
  return new Date(`${date}T${time}:00${transferConfig.utcOffset}`).getTime();
}

export type ValidationError =
  | 'destination' | 'date' | 'time' | 'tooSoon' | 'flight' | 'passengers'
  | 'returnDate' | 'returnTime' | 'returnBeforeArrival' | 'name' | 'email' | 'whatsapp' | 'consent';

/** noites entre a chegada e a volta (dias de calendário). Erro explícito se a volta vier antes. */
export function stayNights(input: Pick<BookingInput, 'tripType' | 'arrivalDate' | 'arrivalTime' | 'returnDate' | 'returnTime'>):
  { nights: number; error?: ValidationError } {
  if (input.tripType !== 'return') return { nights: 0 };
  if (!input.returnDate || !DATE.test(input.returnDate)) return { nights: 0, error: 'returnDate' };
  if (!input.returnTime || !TIME.test(input.returnTime)) return { nights: 0, error: 'returnTime' };
  if (!DATE.test(input.arrivalDate) || !TIME.test(input.arrivalTime)) return { nights: 0 };
  if (localInstant(input.returnDate, input.returnTime) <= localInstant(input.arrivalDate, input.arrivalTime)) {
    return { nights: 0, error: 'returnBeforeArrival' };
  }
  const days = Math.round((Date.parse(`${input.returnDate}T12:00:00Z`) - Date.parse(`${input.arrivalDate}T12:00:00Z`)) / 86_400_000);
  return { nights: days };
}

export interface Quote { currency: Currency; outbound: number; inbound: number | null; total: number; tollIncluded: true }

/** Preço fechado ao cliente. Parâmetros internos (custo, margem, desconto) não saem daqui. */
export function quote(tripType: TripType): Quote | null {
  const { baseFare, marginPct, returnDiscountPct, currency } = transferConfig;
  if (baseFare === null || baseFare <= 0) return null;
  const step = currency === 'COP' ? 1000 : 1;
  const round = (v: number) => Math.round(v / step) * step;
  const outbound = round(baseFare * (1 + marginPct / 100));
  const inbound = tripType === 'return' ? round(baseFare * (1 + marginPct / 100) * (1 - returnDiscountPct / 100)) : null;
  return { currency, outbound, inbound, total: outbound + (inbound ?? 0), tollIncluded: true };
}

export function formatMoney(value: number, currency: Currency, lang: Lang): string {
  const locale = { pt: 'pt-BR', es: 'es-CO', en: 'en-US' }[lang];
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
}

/** Valida o pedido inteiro. `step` limita às etapas já preenchidas (1 = trajeto, 3 = tudo). */
export function validateBooking(input: Partial<BookingInput>, step: 1 | 3 = 3, now = Date.now()): ValidationError[] {
  const errors: ValidationError[] = [];
  const { maxPassengers, minLeadHours } = transferConfig;
  if (!input.destination || input.destination.trim().length < 3) errors.push('destination');
  const dateOk = !!input.arrivalDate && DATE.test(input.arrivalDate);
  const timeOk = !!input.arrivalTime && TIME.test(input.arrivalTime);
  if (!dateOk) errors.push('date');
  if (!timeOk) errors.push('time');
  if (dateOk && timeOk && localInstant(input.arrivalDate!, input.arrivalTime!) < now + minLeadHours * 3_600_000) errors.push('tooSoon');
  if (!input.flightNumber || !/^[A-Za-z0-9]{2,3}\s?\d{1,4}[A-Za-z]?$/.test(input.flightNumber.trim())) errors.push('flight');
  const pax = Number(input.passengers);
  if (!Number.isInteger(pax) || pax < 1 || pax > maxPassengers) errors.push('passengers');
  if (input.tripType === 'return') {
    const { error } = stayNights(input as BookingInput);
    if (error) errors.push(error);
  }
  if (step === 3) {
    if (!input.name || input.name.trim().length < 2) errors.push('name');
    if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) errors.push('email');
    if (!input.whatsapp || input.whatsapp.replace(/\D/g, '').length < 8) errors.push('whatsapp');
    if (!input.privacyConsent) errors.push('consent');
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Concierge: segmentação (spec, seção 3)
// ---------------------------------------------------------------------------
export type ConciergeCategory = 'tours' | 'wellness' | 'vip';

/** Ordem das categorias e destaques conforme hospedagem e noites. */
export function conciergePlan(accommodation: AccommodationType | undefined, nights: number) {
  const atHome = accommodation === 'airbnb' || accommodation === 'outro';
  const dayTrips = nights >= transferConfig.stayNightsForDayTrips;
  const order: ConciergeCategory[] = atHome ? ['wellness', 'tours', 'vip'] : ['tours', 'wellness', 'vip'];
  return { order, atHome, dayTrips };
}

export function newBookingId(now = new Date()): string {
  const d = now.toISOString().slice(2, 10).replace(/-/g, '');
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `MDE-${d}-${r}`;
}
