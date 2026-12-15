/**
 * Acompanhamento de voos. Chamar a cada 15 min (cron-job.org, Vercel Cron no
 * plano Pro, GitHub Actions...) com o cabeçalho  Authorization: Bearer CRON_SECRET.
 * Lê os traslados das próximas 30 h na agenda, consulta o voo e atualiza
 * o evento. Chegadas: a busca acompanha o pouso. Saídas: só avisa.
 */
import type { APIRoute } from 'astro';
import { hasCalendar, listTransferEvents, patchEvent } from '../../../lib/ops/gcal';
import { fetchFlight, hasFlightApi } from '../../../lib/ops/flights';
import { shouldCheck, syncEvent } from '../../../lib/ops/pickups';
import { notify } from '../../../lib/notify';
import { getServerEnv } from '../../../lib/env';
import { transferConfig as cfg } from '../../../data/transfer';

export const prerender = false;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export const GET: APIRoute = async ({ request }) => {
  const secret = getServerEnv('CRON_SECRET');
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return json({ ok: false, error: 'unauthorized' }, 401);
  if (!hasCalendar() || !hasFlightApi()) return json({ ok: false, error: 'not_configured', calendar: hasCalendar(), flights: hasFlightApi() }, 503);

  const now = Date.now();
  const events = await listTransferEvents(new Date(now - 3 * 3600_000), new Date(now + 30 * 3600_000));
  const report: { event: string; checked: boolean; alert?: string; error?: string }[] = [];

  for (const ev of events) {
    const p = ev.extendedProperties?.private ?? {};
    if (!ev.id || !p.flight || !shouldCheck(now, Date.parse(ev.start.dateTime), p.checkedAt)) {
      report.push({ event: ev.summary, checked: false });
      continue;
    }
    try {
      const role = p.dir === 'airport_to_city' ? 'arrival' : 'departure';
      const fs = await fetchFlight(p.flight, p.fdate, cfg.airportCode, role);
      const { patch, alert } = syncEvent(ev, fs, now);
      await patchEvent(ev.id, patch);
      if (alert) await notify({ subject: `⚠️ ${alert}`, payload: { tipo: 'alerta_voo', booking: p.booking, voo: p.flight, mensagem: alert, evento: ev.htmlLink ?? '' } });
      report.push({ event: ev.summary, checked: true, alert });
    } catch (err) {
      console.error('[cron/voos]', ev.summary, err);
      report.push({ event: ev.summary, checked: true, error: (err as Error).message.slice(0, 200) });
    }
  }
  return json({ ok: true, at: new Date(now).toISOString(), total: events.length, report });
};
