/**
 * Pré-reserva de traslado (Vercel Function).
 * Recalcula o preço no servidor, valida, cria o BookingRecord com status
 * pending_fleet_check / unpaid e encaminha para a operação. Nenhuma cobrança
 * acontece aqui: o pagamento só é pedido depois da confirmação da frota.
 */
import type { APIRoute } from 'astro';
import { inputFromForm, validate, buildRecord } from '../../lib/transfer';
import { notify } from '../../lib/notify';
import { signBooking } from '../../lib/ops/token';
import { hasWhatsApp } from '../../lib/whatsapp';
import { zones } from '../../data/transfer';
import { transferUi } from '../../i18n/transfer';

/** Mensagem pronta de WhatsApp com a pré-reserva, para quando o envio automático falhar. */
function whatsappText(r: ReturnType<typeof buildRecord>): string {
  const x = transferUi[r.lang];
  const zone = zones.find((z) => z.id === r.zone)?.name[r.lang] ?? r.zone;
  const legs = r.legs.map((l) => `• ${l.direction === 'airport_to_city' ? x.waLegArrival : x.waLegDeparture}: ${l.flightNumber}, ${l.pickupAt.slice(0, 16).replace('T', ' ')}`);
  return [
    x.waSummary,
    `${r.id}`,
    ...legs,
    `${zone} — ${r.destination}`,
    x.waPeople.replace('{p}', String(r.passengers)).replace('{b}', String(r.largeBags)).replace('{s}', String(r.childSeats)),
    `${x.waTotal}: COP ${r.quotedTotal.toLocaleString('es-CO')}`,
    `${r.customer.name} · ${r.customer.whatsapp} · ${r.customer.email}`,
    r.notes,
  ].filter(Boolean).join('\n');
}

export const prerender = false;

const backTo = (request: Request, ok: boolean) => {
  const to = new URL(request.headers.get('referer') ?? '/', request.url);
  to.searchParams.set('enviado', ok ? '1' : '0');
  return Response.redirect(to.href, 303);
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const confirmUrl = (request: Request, record: Parameters<typeof signBooking>[0]) => {
  const t = signBooking(record);
  return t ? new URL(`/operacao/confirmar/?t=${t}`, request.url).href : 'configure BOOKING_SECRET para gerar o link de confirmação';
};

export const POST: APIRoute = async ({ request }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  if (String(form.get('website') ?? '').trim()) return json({ ok: true, id: 'GT-000000-HONEY' }); // honeypot

  const input = inputFromForm(form);
  const errors = validate(input);
  if (Object.keys(errors).length) {
    if (!wantsJson) return backTo(request, false);
    return json({ ok: false, error: 'invalid', fields: errors }, 422);
  }

  const record = buildRecord(input);
  const legs = record.legs.map((l) => `${l.direction === 'airport_to_city' ? 'MDE→cidade' : 'cidade→MDE'} ${l.flightNumber} ${l.pickupAt.slice(0, 16).replace('T', ' ')}`).join(' | ');
  const ok = await notify({
    subject: `Traslado ${record.id} — ${record.customer.name} — ${legs}`,
    // link assinado só para a operação: confirma o motorista e grava na agenda
    payload: { tipo: 'traslado', confirmarUrl: confirmUrl(request, record), ...record },
    replyTo: record.customer.email,
  });
  if (!ok) {
    // sem destino automático (ou falha): se houver WhatsApp, o cliente envia a pré-reserva por lá
    if (wantsJson && hasWhatsApp) return json({ ok: true, delivered: false, booking: record, whatsappText: whatsappText(record) });
    if (!wantsJson) return backTo(request, false);
    return json({ ok: false, error: 'delivery_failed' }, 502);
  }
  if (!wantsJson) return backTo(request, true);
  return json({ ok: true, booking: record });
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
