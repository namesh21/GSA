/**
 * Encaminha um pedido (reserva, contato, traslado) para os destinos
 * configurados: RESERVA_WEBHOOK_URL (JSON) e/ou e-mail via Resend.
 * Retorna false se nenhum destino estiver configurado ou se algum falhar.
 */
import { getServerEnv } from './env';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function flatten(obj: unknown, prefix = ''): [string, string][] {
  if (obj === null || obj === undefined || obj === '') return [];
  if (typeof obj !== 'object') return [[prefix, String(obj)]];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
}

export async function notify(opts: { subject: string; payload: Record<string, unknown>; replyTo?: string }): Promise<boolean> {
  const webhook = getServerEnv('RESERVA_WEBHOOK_URL');
  const resendKey = getServerEnv('RESEND_API_KEY');
  const emailTo = getServerEnv('RESERVA_EMAIL_TO');
  if (!webhook && !(resendKey && emailTo)) {
    console.error('[notify] nenhum destino configurado (RESERVA_WEBHOOK_URL ou RESEND_API_KEY + RESERVA_EMAIL_TO)');
    return false;
  }
  try {
    const jobs: Promise<Response>[] = [];
    if (webhook) {
      jobs.push(fetch(webhook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(opts.payload) }));
    }
    if (resendKey && emailTo) {
      const rows = flatten(opts.payload)
        .map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0">${esc(k)}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
        .join('');
      jobs.push(
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { authorization: `Bearer ${resendKey}`, 'content-type': 'application/json' },
          body: JSON.stringify({
            from: getServerEnv('RESERVA_EMAIL_FROM') || 'Guia San Andrés <onboarding@resend.dev>',
            to: emailTo.split(',').map((s: string) => s.trim()),
            ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
            subject: opts.subject,
            html: `<table>${rows}</table>`,
          }),
        }),
      );
    }
    const results = await Promise.all(jobs);
    if (results.some((r) => !r.ok)) throw new Error(results.map((r) => r.status).join(','));
    return true;
  } catch (err) {
    console.error('[notify] falha ao encaminhar', err);
    return false;
  }
}
