/**
 * Regras do traslado, compartilhadas pelo formulário (navegador) e pelo
 * endpoint /api/traslado/ (servidor). O servidor sempre recalcula o preço:
 * o valor enviado pelo navegador nunca é confiável.
 */
import { transferConfig as cfg, zones, type ZoneId } from '../data/transfer';

export type Direction = 'airport_to_city' | 'city_to_airport';
export type TripType = 'one_way' | 'return';
export type AccommodationType = 'hotel' | 'airbnb' | 'outro';
export type DriverPreference = 'male' | 'female' | 'any';
export type TransferLang = 'pt' | 'es' | 'en';
export type BookingStatus = 'pending_fleet_check' | 'awaiting_payment' | 'confirmed' | 'cancelled_no_match' | 'cancelled_by_user';
export type PaymentStatus = 'unpaid' | 'authorized' | 'paid' | 'refunded';

export interface Leg {
  direction: Direction;
  flightNumber: string;
  /** data/hora do voo (pouso na chegada, decolagem na saída), horário de Bogotá */
  flightDate: string; // YYYY-MM-DD
  flightTime: string; // HH:mm
  international: boolean;
  /** horário de busca: igual ao pouso na chegada; calculado na saída */
  pickupAt: string; // ISO com -05:00
  fare: number;
}

export interface BookingInput {
  lang: TransferLang;
  direction: Direction;
  tripType: TripType;
  zone: ZoneId;
  address: string;
  accommodationType: AccommodationType;
  flightNumber: string;
  flightDate: string;
  flightTime: string;
  international: boolean;
  returnFlightNumber?: string;
  returnDate?: string;
  returnTime?: string;
  returnInternational?: boolean;
  passengers: number;
  largeBags: number;
  childSeats: number;
  driverPreference: DriverPreference;
  name: string;
  whatsapp: string;
  email: string;
  notes?: string;
  conciergeOptIn: boolean;
}

/** Modelo pré-MCP (seção 6 do documento + campos que faltavam). */
export interface BookingRecord {
  id: string;
  createdAt: string;
  airportCode: typeof cfg.airportCode;
  timezone: typeof cfg.timezone;
  lang: TransferLang;
  tripType: TripType;
  zone: ZoneId;
  destination: string;
  accommodationType: AccommodationType;
  legs: Leg[];
  stayNights: number;
  passengers: number;
  largeBags: number;
  childSeats: number;
  driverPreference: DriverPreference;
  currency: typeof cfg.currency;
  quotedTotal: number;
  waitPolicy: { freeMinutes: number; graceMinutes: number; startsAt: 'actual_landing' };
  cancellationDeadline: string;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  customer: { name: string; whatsapp: string; email: string };
  notes: string;
  conciergeOptIn: boolean;
  conciergeOptInAt?: string;
  conciergeOptInPurpose?: string;
}

// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (date: string, time: string) => `${date}T${time}:00${cfg.utcOffset}`;
const ms = (date: string, time: string) => new Date(toIso(date, time)).getTime();

/** Formata um instante em ISO no fuso de Bogotá (UTC-5 fixo). */
function isoBogota(t: number) {
  const d = new Date(t - 5 * 3600_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:00${cfg.utcOffset}`;
}

export function pickupFor(direction: Direction, date: string, time: string, international: boolean): string {
  if (direction === 'airport_to_city') return toIso(date, time);
  const lead = international ? cfg.pickupLeadHours.international : cfg.pickupLeadHours.domestic;
  return isoBogota(ms(date, time) - lead * 3600_000);
}

const isNight = (iso: string) => {
  const h = Number(iso.slice(11, 13));
  return h >= cfg.nightStartHour || h < cfg.nightEndHour;
};

export function legFare(zone: ZoneId, pickupIso: string, isReturn: boolean): number {
  const z = zones.find((x) => x.id === zone);
  if (!z) return 0;
  let v = z.baseFare * (1 + cfg.marginPct / 100);
  if (isNight(pickupIso)) v *= 1 + cfg.nightSurchargePct / 100;
  if (isReturn) v *= 1 - cfg.returnDiscountPct / 100;
  return Math.round(v / 1000) * 1000; // COP arredondado ao milhar
}

/** Noites entre a chegada e a volta. Só existe para "chegada + volta". */
export function stayNights(input: Pick<BookingInput, 'direction' | 'tripType' | 'flightDate' | 'returnDate'>): number {
  if (input.tripType !== 'return' || input.direction !== 'airport_to_city' || !input.flightDate || !input.returnDate) return 0;
  return Math.round((Date.parse(`${input.returnDate}T12:00:00Z`) - Date.parse(`${input.flightDate}T12:00:00Z`)) / 86400_000);
}

export type ErrorCode =
  | 'required' | 'flight' | 'past' | 'lead' | 'returnBefore' | 'passengers' | 'bags' | 'seats' | 'whatsapp' | 'email' | 'zone';

/** Valida a entrada e devolve erros por campo (chave = nome do campo). */
export function validate(input: BookingInput, now = Date.now()): Partial<Record<keyof BookingInput, ErrorCode>> {
  const e: Partial<Record<keyof BookingInput, ErrorCode>> = {};
  if (!zones.some((z) => z.id === input.zone)) e.zone = 'zone';
  if (!input.address.trim()) e.address = 'required';
  if (!/^[A-Z0-9]{2}\s?\d{1,4}[A-Z]?$/i.test(input.flightNumber.trim())) e.flightNumber = 'flight';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.flightDate)) e.flightDate = 'required';
  if (!/^\d{2}:\d{2}$/.test(input.flightTime)) e.flightTime = 'required';
  if (!e.flightDate && !e.flightTime) {
    const pickup = Date.parse(pickupFor(input.direction, input.flightDate, input.flightTime, input.international));
    if (pickup < now) e.flightDate = 'past';
    else if (pickup - now < cfg.minLeadHours * 3600_000) e.flightDate = 'lead';
  }
  if (input.tripType === 'return') {
    if (!/^[A-Z0-9]{2}\s?\d{1,4}[A-Z]?$/i.test((input.returnFlightNumber ?? '').trim())) e.returnFlightNumber = 'flight';
    if (!input.returnDate) e.returnDate = 'required';
    if (!input.returnTime) e.returnTime = 'required';
    if (input.returnDate && input.returnTime && !e.flightDate && !e.flightTime) {
      const first = ms(input.flightDate, input.flightTime);
      const second = ms(input.returnDate, input.returnTime);
      if (second <= first) e.returnDate = 'returnBefore';
    }
  }
  const v = cfg.vehicle;
  if (!(input.passengers >= 1 && input.passengers <= v.maxPassengers)) e.passengers = 'passengers';
  if (!(input.largeBags >= 0 && input.largeBags <= v.maxLargeBags)) e.largeBags = 'bags';
  if (!(input.childSeats >= 0 && input.childSeats <= v.maxChildSeats && input.childSeats <= input.passengers)) e.childSeats = 'seats';
  if (!input.name.trim()) e.name = 'required';
  if (input.whatsapp.replace(/\D/g, '').length < 10) e.whatsapp = 'whatsapp';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email.trim())) e.email = 'email';
  return e;
}

export function buildLegs(input: BookingInput): Leg[] {
  const first: Leg = {
    direction: input.direction,
    flightNumber: input.flightNumber.trim().toUpperCase().replace(/\s+/g, ''),
    flightDate: input.flightDate,
    flightTime: input.flightTime,
    international: input.international,
    pickupAt: pickupFor(input.direction, input.flightDate, input.flightTime, input.international),
    fare: 0,
  };
  first.fare = legFare(input.zone, first.pickupAt, false);
  if (input.tripType !== 'return' || !input.returnDate || !input.returnTime) return [first];
  const dir: Direction = input.direction === 'airport_to_city' ? 'city_to_airport' : 'airport_to_city';
  const intl = input.returnInternational ?? input.international;
  const second: Leg = {
    direction: dir,
    flightNumber: (input.returnFlightNumber ?? '').trim().toUpperCase().replace(/\s+/g, ''),
    flightDate: input.returnDate,
    flightTime: input.returnTime,
    international: intl,
    pickupAt: pickupFor(dir, input.returnDate, input.returnTime, intl),
    fare: 0,
  };
  second.fare = legFare(input.zone, second.pickupAt, true);
  return [first, second];
}

export function quote(input: BookingInput) {
  const legs = buildLegs(input);
  const total = legs.reduce((s, l) => s + l.fare, 0);
  return { legs, quotedTotal: total, currency: cfg.currency, approx: { BRL: Math.round(total * cfg.fx.BRL), USD: Math.round(total * cfg.fx.USD) } };
}

export function newBookingId(now = Date.now()) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = '';
  for (let i = 0; i < 5; i++) s += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `GT-${new Date(now).toISOString().slice(2, 10).replace(/-/g, '')}-${s}`;
}

export function buildRecord(input: BookingInput, now = Date.now()): BookingRecord {
  const { legs, quotedTotal } = quote(input);
  const firstPickup = Date.parse(legs[0].pickupAt);
  return {
    id: newBookingId(now),
    createdAt: new Date(now).toISOString(),
    airportCode: cfg.airportCode,
    timezone: cfg.timezone,
    lang: input.lang,
    tripType: input.tripType,
    zone: input.zone,
    destination: input.address.trim(),
    accommodationType: input.accommodationType,
    legs,
    stayNights: stayNights(input),
    passengers: input.passengers,
    largeBags: input.largeBags,
    childSeats: input.childSeats,
    driverPreference: input.driverPreference,
    currency: cfg.currency,
    quotedTotal,
    waitPolicy: { freeMinutes: cfg.waitFreeMinutes, graceMinutes: cfg.waitGraceMinutes, startsAt: 'actual_landing' },
    cancellationDeadline: isoBogota(firstPickup - cfg.cancelFreeHours * 3600_000),
    bookingStatus: 'pending_fleet_check',
    paymentStatus: 'unpaid',
    customer: { name: input.name.trim(), whatsapp: input.whatsapp.trim(), email: input.email.trim() },
    notes: (input.notes ?? '').trim(),
    conciergeOptIn: input.conciergeOptIn,
    ...(input.conciergeOptIn
      ? { conciergeOptInAt: new Date(now).toISOString(), conciergeOptInPurpose: 'whatsapp_reminder_and_concierge_menu' }
      : {}),
  };
}

/** Lê o FormData do formulário no formato BookingInput. */
export function inputFromForm(f: FormData): BookingInput {
  const s = (k: string, max = 200) => String(f.get(k) ?? '').trim().slice(0, max);
  const n = (k: string) => Number(f.get(k) ?? 0);
  const lang = s('lang');
  return {
    lang: lang === 'es' || lang === 'en' ? lang : 'pt',
    direction: s('direction') === 'city_to_airport' ? 'city_to_airport' : 'airport_to_city',
    tripType: s('tripType') === 'return' ? 'return' : 'one_way',
    zone: s('zone') as ZoneId,
    address: s('address'),
    accommodationType: (['hotel', 'airbnb'].includes(s('accommodationType')) ? s('accommodationType') : 'outro') as AccommodationType,
    flightNumber: s('flightNumber', 12),
    flightDate: s('flightDate', 10),
    flightTime: s('flightTime', 5),
    international: f.get('international') === 'on' || f.get('international') === 'true',
    returnFlightNumber: s('returnFlightNumber', 12),
    returnDate: s('returnDate', 10),
    returnTime: s('returnTime', 5),
    returnInternational: f.get('returnInternational') === 'on' || f.get('returnInternational') === 'true',
    passengers: n('passengers'),
    largeBags: n('largeBags'),
    childSeats: n('childSeats'),
    driverPreference: (['male', 'female'].includes(s('driverPreference')) ? s('driverPreference') : 'any') as DriverPreference,
    name: s('name', 120),
    whatsapp: s('whatsapp', 30),
    email: s('email', 160),
    notes: s('notes', 1000),
    conciergeOptIn: f.get('conciergeOptIn') === 'on' || f.get('conciergeOptIn') === 'true',
  };
}

export function formatCOP(v: number, locale = 'es-CO') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(v);
}

/** Menor tarifa de um trecho para os bairros centrais (usada no "a partir de"). */
export function fromFare(zone: ZoneId = 'poblado') {
  return legFare(zone, '2026-01-01T12:00:00-05:00', false);
}
