/**
 * Encaminha um pedido do site para os destinos configurados (ver .env.example):
 *   RESERVA_WEBHOOK_URL               -> POST JSON (Make, Zapier, n8n, Apps Script…)
 *   RESEND_API_KEY + RESERVA_EMAIL_TO -> e-mail via Resend
 * Lança erro se nada estiver configurado ou se algum destino falhar.
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const flatten = (obj: Record<string, unknown>, prefix = ''): [string, string][] =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? flatten(v as Record<string, unknown>, `${prefix}${k}.`)
      : v === undefined || v === null || v === '' ? [] : [[`${prefix}${k}`, String(v)] as [string, string]],
  );

export async function forwardLead(payload: Record<string, unknown>, opts: { subject: string; replyTo?: string }) {
  const webhook = import.meta.env.RESERVA_WEBHOOK_URL;
  const resendKey = import.meta.env.RESEND_API_KEY;
  const emailTo = import.meta.env.RESERVA_EMAIL_TO;
  if (!webhook && !(resendKey && emailTo)) {
    throw new Error('nenhum destino configurado (RESERVA_WEBHOOK_URL ou RESEND_API_KEY + RESERVA_EMAIL_TO)');
  }
  const jobs: Promise<Response>[] = [];
  if (webhook) {
    jobs.push(fetch(webhook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }));
  }
  if (resendKey && emailTo) {
    const rows = flatten(payload)
      .map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0">${esc(k)}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
      .join('');
    jobs.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { authorization: `Bearer ${resendKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          from: import.meta.env.RESERVA_EMAIL_FROM || 'Guia San Andrés <onboarding@resend.dev>',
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
}
