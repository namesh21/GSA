/**
 * Assistente 24h (Vercel Function).
 * Responde ao turista com a Claude API, classifica o pedido e, quando a equipe
 * precisa agir, abre um chamado (SUP-...) via notify(). Sem ANTHROPIC_API_KEY
 * responde { mode: 'offline' } e o widget vira um formulário de chamado.
 */
import type { APIRoute } from 'astro';
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { notify } from '../../lib/notify';
import { getServerEnv } from '../../lib/env';
import { buildSystemPrompt } from '../../lib/assistant/knowledge';
import { triage, emergencyPattern, type Triage } from '../../lib/assistant/schema';

export const prerender = false;

const MODEL = 'claude-opus-5-5';
const MAX_MESSAGES = 24;
const MAX_CHARS = 1500;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

type Msg = { role: 'user' | 'assistant'; content: string };
interface Body {
  lang?: string;
  region?: string;
  page?: string;
  messages?: Msg[];
  contact?: { name?: string; whatsapp?: string };
  ticketId?: string;
  website?: string;
}

// limite simples por instância: 20 mensagens a cada 10 min por IP
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

export const validPhone = (s: string) => /^\+?[\d\s().-]{8,20}$/.test(s) && s.replace(/\D/g, '').length >= 8;
const newTicketId = () => {
  const d = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `SUP-${d}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
};

function cleanMessages(raw: unknown): Msg[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_MESSAGES) return null;
  const out: Msg[] = [];
  for (const [i, m] of raw.entries()) {
    if (!m || typeof m !== 'object') return null;
    const role = (m as Msg).role;
    const content = String((m as Msg).content ?? '').trim().slice(0, MAX_CHARS);
    if (role !== (i % 2 === 0 ? 'user' : 'assistant') || !content) return null;
    out.push({ role, content });
  }
  return out.at(-1)!.role === 'user' ? out : null;
}

const fallbackReply = {
  pt: (e: boolean) => `${e ? 'Se alguém corre risco, ligue 123 agora. ' : ''}Não consegui processar a sua mensagem agora. Deixe o seu WhatsApp e a equipe fala com você.`,
  es: (e: boolean) => `${e ? 'Si alguien está en riesgo, marca 123 ahora. ' : ''}No pude procesar tu mensaje ahora. Deja tu WhatsApp y el equipo te contacta.`,
  en: (e: boolean) => `${e ? 'If anyone is in danger, call 123 now. ' : ''}I couldn’t process your message right now. Leave your WhatsApp number and the team will reach you.`,
};

const fallback = (lang: 'pt' | 'es' | 'en', emergency: boolean): Triage => ({
  reply: fallbackReply[lang](emergency),
  category: emergency ? 'emergencia' : 'outro',
  urgency: emergency ? 'critica' : 'normal',
  handling: emergency ? 'emergencia_123' : 'equipe_gsa',
  needs_contact: true,
  summary: 'Assistente indisponível; ver conversa.',
});

let client: Anthropic | null = null;
let systemPrompt: string | null = null;

async function ask(messages: Msg[], ctx: string): Promise<Triage | null> {
  client ??= new Anthropic({ apiKey: getServerEnv('ANTHROPIC_API_KEY'), maxRetries: 2, timeout: 45_000 });
  systemPrompt ??= buildSystemPrompt();
  const res = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 4000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: [{ type: 'text', text: systemPrompt, cache_control: { type: 'ephemeral' } }],
    messages: [...messages, { role: 'system' as const, content: ctx }],
    output_config: { effort: 'low', format: betaZodOutputFormat(triage) },
  });
  if (res.stop_reason === 'refusal') return null;
  return res.parsed_output ?? null;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  if (body.website) return json({ ok: true, reply: '' }); // honeypot
  const lang = body.lang === 'es' || body.lang === 'en' ? body.lang : 'pt';
  const messages = cleanMessages(body.messages);
  if (!messages) return json({ ok: false, error: 'invalid' }, 422);

  let ip = 'unknown';
  try { ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress; } catch { /* prerender */ }
  if (limited(ip)) return json({ ok: false, error: 'rate_limited' }, 429);

  const contact = body.contact?.whatsapp && validPhone(body.contact.whatsapp)
    ? { name: String(body.contact.name ?? '').slice(0, 80), whatsapp: body.contact.whatsapp.trim() }
    : undefined;
  const lastUser = messages.at(-1)!.content;
  const emergency = emergencyPattern.test(lastUser);
  const hasKey = Boolean(getServerEnv('ANTHROPIC_API_KEY'));

  let result: Triage;
  let mode: 'ai' | 'offline' | 'fallback' = 'ai';
  if (!hasKey) {
    mode = 'offline';
    result = { ...fallback(lang, emergency), reply: '', summary: messages.filter((m) => m.role === 'user').map((m) => m.content).join(' / ').slice(0, 300) };
  } else {
    const now = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Bogota', dateStyle: 'full', timeStyle: 'short' }).format(new Date());
    const ctx = `Contexto (não mostre ao visitante): idioma ${lang}; página ${String(body.page ?? '').slice(0, 200)}; região ${String(body.region ?? 'desconhecida').slice(0, 40)}; agora na Colômbia: ${now}; contato já informado: ${contact ? 'sim' : 'não'}; chamado aberto: ${body.ticketId ? 'sim' : 'não'}.`;
    try {
      result = (await ask(messages, ctx)) ?? fallback(lang, emergency);
      if (result.summary === fallback(lang, emergency).summary) mode = 'fallback';
    } catch (err) {
      mode = 'fallback';
      if (err instanceof Anthropic.RateLimitError) console.error('[assistente] limite da API', err.status);
      else if (err instanceof Anthropic.APIError) console.error('[assistente] erro da API', err.status, err.message);
      else console.error('[assistente] falha', err);
      result = fallback(lang, emergency);
    }
  }

  // chamado para a equipe: quando há contato e o caso não está resolvido
  let ticketId = body.ticketId && /^SUP-\d{6}-[A-Z0-9]{5}$/.test(body.ticketId) ? body.ticketId : undefined;
  let ticketSent = false;
  const needsTeam = result.handling !== 'respondido' || mode !== 'ai';
  if (contact && (needsTeam || ticketId)) {
    const isNew = !ticketId;
    ticketId ??= newTicketId();
    const flag = result.urgency === 'critica' ? '🚨 ' : result.urgency === 'alta' ? '⚠️ ' : '';
    ticketSent = await notify({
      subject: `${flag}${isNew ? 'Novo chamado' : 'Atualização'} ${ticketId} · ${result.category} · ${contact.name || contact.whatsapp}`,
      payload: {
        type: 'support_ticket',
        ticketId,
        update: !isNew,
        urgency: result.urgency,
        category: result.category,
        handling: result.handling,
        summary: result.summary,
        lang,
        region: body.region,
        page: body.page,
        contact,
        whatsappLink: `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`,
        conversation: messages.map((m) => `${m.role === 'user' ? 'Turista' : 'Assistente'}: ${m.content}`).join('\n\n') + (result.reply ? `\n\nAssistente: ${result.reply}` : ''),
        mode,
      },
    });
    if (!ticketSent && isNew) ticketId = undefined;
  }

  return json({
    ok: true,
    mode,
    reply: result.reply,
    category: result.category,
    urgency: result.urgency,
    handling: result.handling,
    needsContact: !contact && (result.needs_contact || result.handling !== 'respondido' || mode !== 'ai'),
    ticketId,
    emergency: emergency || result.handling === 'emergencia_123',
  });
};
