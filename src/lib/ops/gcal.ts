/**
 * Google Agenda via conta de serviço (sem SDK).
 * A agenda "Traslados" é compartilhada com a conta de serviço (permissão
 * "Fazer alterações nos eventos") e com os motoristas, que recebem o aviso
 * pelas notificações padrão da agenda no celular.
 */
import { createSign } from 'node:crypto';

const env = () => ({
  email: import.meta.env.GOOGLE_SERVICE_ACCOUNT_EMAIL as string | undefined,
  key: (import.meta.env.GOOGLE_SERVICE_ACCOUNT_KEY as string | undefined)?.replace(/\\n/g, '\n'),
  calendarId: import.meta.env.GOOGLE_CALENDAR_ID as string | undefined,
});

export const hasCalendar = () => {
  const e = env();
  return Boolean(e.email && e.key && e.calendarId);
};

let cached: { token: string; exp: number } | undefined;

async function accessToken(): Promise<string> {
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const { email, key } = env();
  const now = Math.floor(Date.now() / 1000);
  const enc = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${enc({ alg: 'RS256', typ: 'JWT' })}.${enc({
    iss: email,
    scope: 'https://www.googleapis.com/auth/calendar',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const sig = createSign('RSA-SHA256').update(unsigned).sign(key!).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) throw new Error(`google auth ${res.status}: ${await res.text()}`);
  const j = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

export interface CalEvent {
  id?: string;
  summary: string;
  description?: string;
  location?: string;
  colorId?: string;
  start: { dateTime: string; timeZone?: string };
  end: { dateTime: string; timeZone?: string };
  reminders?: { useDefault: boolean; overrides?: { method: 'popup' | 'email'; minutes: number }[] };
  extendedProperties?: { private?: Record<string, string> };
  htmlLink?: string;
}

async function api<T>(path: string, init: RequestInit = {}): Promise<{ status: number; data: T }> {
  const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(env().calendarId!)}`;
  const res = await fetch(base + path, {
    ...init,
    headers: { authorization: `Bearer ${await accessToken()}`, 'content-type': 'application/json', ...(init.headers ?? {}) },
  });
  const text = await res.text();
  if (!res.ok && res.status !== 409) throw new Error(`google calendar ${res.status}: ${text}`);
  return { status: res.status, data: (text ? JSON.parse(text) : {}) as T };
}

/** Cria o evento; se já existir (mesmo id), atualiza. Idempotente. */
export async function upsertEvent(ev: CalEvent & { id: string }): Promise<CalEvent> {
  const created = await api<CalEvent>('/events', { method: 'POST', body: JSON.stringify(ev) });
  if (created.status !== 409) return created.data;
  return patchEvent(ev.id, ev);
}

export async function patchEvent(id: string, patch: Partial<CalEvent>): Promise<CalEvent> {
  return (await api<CalEvent>(`/events/${id}`, { method: 'PATCH', body: JSON.stringify(patch) })).data;
}

/** Eventos de traslado entre duas datas. */
export async function listTransferEvents(timeMin: Date, timeMax: Date): Promise<CalEvent[]> {
  const q = new URLSearchParams({
    privateExtendedProperty: 'gsa=traslado',
    timeMin: timeMin.toISOString(),
    timeMax: timeMax.toISOString(),
    singleEvents: 'true',
    maxResults: '250',
  });
  return (await api<{ items?: CalEvent[] }>(`/events?${q}`)).data.items ?? [];
}

/** Id de evento válido para o Google (base32hex: 0-9 a-v), estável por reserva + trecho. */
export const eventIdFor = (bookingId: string, leg: number) => Buffer.from(`${bookingId}-${leg}`).toString('hex');
