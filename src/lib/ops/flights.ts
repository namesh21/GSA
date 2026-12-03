/**
 * Status de voo via AeroDataBox (RapidAPI ou api.market).
 * Docs: https://doc.aerodatabox.com — endpoint "Flight status (by number)".
 */
export interface FlightStatus {
  status: string; // Expected, Delayed, EnRoute, Arrived, Departed, Canceled, Diverted, Unknown...
  /** melhor estimativa do horário no MDE (pouso para chegadas, decolagem para saídas), em ms */
  bestAt: number;
  scheduledAt: number;
  source: 'runway' | 'revised' | 'predicted' | 'scheduled';
  otherAirport?: string;
}

interface Movement {
  airport?: { iata?: string };
  scheduledTime?: { utc?: string };
  revisedTime?: { utc?: string };
  predictedTime?: { utc?: string };
  runwayTime?: { utc?: string };
}
interface AdbFlight { status?: string; departure?: Movement; arrival?: Movement }

export const hasFlightApi = () => Boolean(import.meta.env.AERODATABOX_API_KEY);

/** "2027-01-15 18:30Z" → ms */
const parseUtc = (s?: string) => (s ? Date.parse(s.replace(' ', 'T')) : NaN);

export function pickStatus(flights: AdbFlight[], airport: string, role: 'arrival' | 'departure'): FlightStatus | undefined {
  const f = flights.find((x) => x[role]?.airport?.iata === airport);
  const m = f?.[role];
  if (!f || !m) return undefined;
  const scheduledAt = parseUtc(m.scheduledTime?.utc);
  const order: [FlightStatus['source'], string | undefined][] = [
    ['runway', m.runwayTime?.utc],
    ['revised', m.revisedTime?.utc],
    ['predicted', m.predictedTime?.utc],
    ['scheduled', m.scheduledTime?.utc],
  ];
  const hit = order.find(([, v]) => Number.isFinite(parseUtc(v)));
  if (!hit) return undefined;
  const other = role === 'arrival' ? f.departure : f.arrival;
  return { status: f.status ?? 'Unknown', bestAt: parseUtc(hit[1]), scheduledAt, source: hit[0], otherAirport: other?.airport?.iata };
}

export async function fetchFlight(flightNumber: string, localDate: string, airport: string, role: 'arrival' | 'departure'): Promise<FlightStatus | undefined> {
  const host = (import.meta.env.AERODATABOX_HOST as string | undefined) || 'aerodatabox.p.rapidapi.com';
  const num = flightNumber.replace(/\s+/g, '').toUpperCase();
  const url = `https://${host}/flights/number/${encodeURIComponent(num)}/${localDate}?dateLocalRole=Both&withAircraftImage=false&withLocation=false`;
  const res = await fetch(url, {
    headers: { 'x-rapidapi-key': import.meta.env.AERODATABOX_API_KEY as string, 'x-rapidapi-host': host, 'x-api-market-key': import.meta.env.AERODATABOX_API_KEY as string },
  });
  if (res.status === 204 || res.status === 404) return undefined;
  if (!res.ok) throw new Error(`aerodatabox ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as AdbFlight[] | AdbFlight;
  return pickStatus(Array.isArray(data) ? data : [data], airport, role);
}
