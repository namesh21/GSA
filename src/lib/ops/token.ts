/**
 * Link de confirmação assinado (HMAC-SHA256 com BOOKING_SECRET).
 * O próprio link carrega a reserva, então não precisamos de banco de dados:
 * só quem recebeu o e-mail/webhook da operação consegue confirmar.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { getServerEnv } from '../env';
import type { BookingRecord } from '../transfer';

const b64 = (b: Buffer | string) => Buffer.from(b).toString('base64url');
const secret = () => getServerEnv('BOOKING_SECRET');

export const hasSecret = () => (secret() ?? '').length >= 16;

function mac(body: string) {
  return createHmac('sha256', secret()!).update(body).digest();
}

export function signBooking(record: BookingRecord): string | undefined {
  if (!hasSecret()) return undefined;
  const body = b64(JSON.stringify(record));
  return `${body}.${b64(mac(body))}`;
}

export function verifyBooking(token: string): BookingRecord | undefined {
  if (!hasSecret()) return undefined;
  const [body, sig] = token.split('.');
  if (!body || !sig) return undefined;
  const expected = mac(body);
  const got = Buffer.from(sig, 'base64url');
  if (got.length !== expected.length || !timingSafeEqual(got, expected)) return undefined;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as BookingRecord;
  } catch {
    return undefined;
  }
}
