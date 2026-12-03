/**
 * Endpoint serverless (Vercel Function) do formulário de reserva/contato.
 * Destinos: ver src/lib/forward.ts.
 */
import type { APIRoute } from 'astro';
import { forwardLead } from '../../lib/forward';

export const prerender = false;

const MAX = { nome: 120, email: 160, whatsapp: 30, data: 10, pessoas: 3, passeio: 120, assunto: 160, mensagem: 3000, origem: 200 } as const;
type Field = keyof typeof MAX;

export const POST: APIRoute = async ({ request }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const referer = request.headers.get('referer');
  const back = (ok: boolean) => {
    if (wantsJson) return new Response(JSON.stringify({ ok }), { status: ok ? 200 : 400, headers: { 'content-type': 'application/json' } });
    const to = new URL(referer ?? '/', request.url);
    to.searchParams.set('enviado', ok ? '1' : '0');
    to.hash = 'formulario';
    return Response.redirect(to.href, 303);
  };

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return back(false);
  }

  // honeypot: bots preenchem, pessoas não veem
  if (String(form.get('website') ?? '').trim()) return back(true);

  const data = {} as Record<Field, string>;
  for (const key of Object.keys(MAX) as Field[]) data[key] = String(form.get(key) ?? '').trim().slice(0, MAX[key]);
  const tipo = form.get('tipo') === 'booking' ? 'booking' : 'contact';
  const rawLang = String(form.get('lang') ?? '');
  const lang = rawLang === 'es' || rawLang === 'en' ? rawLang : 'pt';

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email);
  if (!data.nome || !emailOk || !data.mensagem || form.get('consentimento') !== 'sim') return back(false);

  const payload = { tipo, lang, ...data, recebidoEm: new Date().toISOString() };
  try {
    await forwardLead(payload, { subject: `${tipo === 'booking' ? 'Reserva Medellín' : 'Contato'} — ${data.nome}`, replyTo: data.email });
    return back(true);
  } catch (err) {
    console.error('[reserva] falha ao encaminhar', err);
    return back(false);
  }
};

export const ALL: APIRoute = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
