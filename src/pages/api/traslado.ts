/**
 * Pré-reserva do traslado MDE <-> Medellín (Beta v1).
 * Recebe JSON do fluxo em /traslado-aeroporto-medellin/, revalida tudo, recalcula preço e noites
 * e encaminha o BookingRecord (status pending_fleet_check, unpaid) para o webhook/e-mail.
 * Nenhuma cobrança acontece aqui: o pagamento só é enviado depois da confirmação da frota.
 */
import type { APIRoute } from 'astro';
import { forwardLead } from '../../lib/forward';
import {
  transferConfig, validateBooking, stayNights, quote, newBookingId,
  type BookingInput, type BookingRecord, type AccommodationType, type Direction, type DriverPreference, type TripType,
} from '../../data/transfer';
import type { Lang } from '../../i18n/ui';

export const prerender = false;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, errors: ['invalid'] }, 400);
  }
  // honeypot
  if (str(body.website, 200)) return json({ ok: true, id: newBookingId() });

  const tripType = oneOf<TripType>(body.tripType, ['one_way', 'return'], 'one_way');
  const acc = oneOf<AccommodationType | ''>(body.accommodationType, ['hotel', 'airbnb', 'outro', ''], '');
  const input: BookingInput = {
    direction: oneOf<Direction>(body.direction, ['airport_to_city', 'city_to_airport'], 'airport_to_city'),
    destination: str(body.destination, 200),
    accommodationType: acc || undefined,
    arrivalDate: str(body.arrivalDate, 10),
    arrivalTime: str(body.arrivalTime, 5),
    flightNumber: str(body.flightNumber, 12).toUpperCase(),
    passengers: Number(body.passengers),
    tripType,
    returnDate: tripType === 'return' ? str(body.returnDate, 10) : undefined,
    returnTime: tripType === 'return' ? str(body.returnTime, 5) : undefined,
    driverPreference: oneOf<DriverPreference>(body.driverPreference, ['male', 'female', 'any'], 'any'),
    language: oneOf<Lang>(body.language, ['pt', 'es', 'en'], 'pt'),
    conciergeOptIn: body.conciergeOptIn === true,
    whatsapp: str(body.whatsapp, 30),
    name: str(body.name, 120),
    email: str(body.email, 160),
    privacyConsent: body.privacyConsent === true,
  };

  const errors = validateBooking(input, 3);
  if (errors.length) return json({ ok: false, errors }, 422);

  const now = new Date().toISOString();
  const q = quote(input.tripType);
  const record: BookingRecord = {
    id: newBookingId(),
    direction: input.direction,
    airportCode: transferConfig.airportCode,
    destination: input.destination,
    accommodationType: input.accommodationType,
    timezone: transferConfig.timezone,
    arrivalDate: input.arrivalDate,
    arrivalTime: input.arrivalTime,
    flightNumber: input.flightNumber,
    passengers: input.passengers,
    tripType: input.tripType,
    returnDate: input.returnDate,
    returnTime: input.returnTime,
    stayNights: stayNights(input).nights,
    driverPreference: input.driverPreference,
    language: input.language,
    currency: transferConfig.currency,
    quotedTotal: q?.total ?? null,
    quote: q,
    bookingStatus: 'pending_fleet_check',
    paymentStatus: 'unpaid',
    conciergeOptIn: input.conciergeOptIn,
    ...(input.conciergeOptIn ? { conciergeOptInAt: now, conciergeOptInScope: 'whatsapp:concierge_menu+reminder' } : {}),
    whatsapp: input.whatsapp,
    name: input.name,
    email: input.email,
    privacyConsentAt: now,
    createdAt: now,
    source: str(body.source, 200) || undefined,
  };

  try {
    const when = `${record.arrivalDate} ${record.arrivalTime}`;
    await forwardLead({ tipo: 'traslado', ...record }, { subject: `Traslado MDE ${record.id} — ${when} — ${record.name}`, replyTo: record.email });
    return json({ ok: true, id: record.id, stayNights: record.stayNights, accommodationType: record.accommodationType ?? null });
  } catch (err) {
    console.error('[traslado] falha ao encaminhar', err);
    return json({ ok: false, errors: ['submit'] }, 502);
  }
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
