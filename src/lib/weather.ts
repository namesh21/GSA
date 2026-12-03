/**
 * Previsão do tempo a partir do MET Norway (locationforecast/2.0/compact).
 * Gratuito inclusive para uso comercial (CC BY 4.0), exige User-Agent com contato.
 */
export interface WeatherDay { date: string; min: number; max: number; symbol: string; rain: number }
export interface Weather { updatedAt: string; now: { temp: number; symbol: string }; days: WeatherDay[] }

interface Entry {
  time: string;
  data: {
    instant: { details: { air_temperature: number } };
    next_1_hours?: { summary: { symbol_code: string }; details?: { precipitation_amount?: number } };
    next_6_hours?: { summary: { symbol_code: string }; details?: { precipitation_amount?: number } };
  };
}

const OFFSET_H = -5; // America/Bogota, sem horário de verão
const localDate = (t: string) => new Date(Date.parse(t) + OFFSET_H * 3600_000).toISOString().slice(0, 10);
const localHour = (t: string) => new Date(Date.parse(t) + OFFSET_H * 3600_000).getUTCHours();
export const baseSymbol = (s: string) => s.replace(/_(day|night|polartwilight)$/, '');

export function summarize(json: { properties: { meta?: { updated_at?: string }; timeseries: Entry[] } }, days = 5): Weather {
  const ts = json.properties.timeseries;
  const first = ts[0];
  const byDay = new Map<string, Entry[]>();
  for (const e of ts) {
    const d = localDate(e.time);
    if (!byDay.has(d)) byDay.set(d, []);
    byDay.get(d)!.push(e);
  }
  const out: WeatherDay[] = [];
  for (const [date, list] of byDay) {
    if (out.length >= days) break;
    const temps = list.map((e) => e.data.instant.details.air_temperature);
    // símbolo do meio do dia (12h–15h locais) é o que o viajante sente; senão o primeiro disponível
    const mid = list.find((e) => localHour(e.time) >= 12 && localHour(e.time) <= 15 && (e.data.next_6_hours || e.data.next_1_hours)) ?? list.find((e) => e.data.next_6_hours || e.data.next_1_hours);
    const symbol = baseSymbol((mid?.data.next_6_hours ?? mid?.data.next_1_hours)?.summary.symbol_code ?? 'cloudy');
    const rain = list.reduce((acc, e) => acc + (e.data.next_1_hours ? (e.data.next_1_hours.details?.precipitation_amount ?? 0) : (e.data.next_6_hours?.details?.precipitation_amount ?? 0)), 0);
    out.push({ date, min: Math.round(Math.min(...temps)), max: Math.round(Math.max(...temps)), symbol, rain: Math.round(rain * 10) / 10 });
  }
  return {
    updatedAt: json.properties.meta?.updated_at ?? first.time,
    now: { temp: Math.round(first.data.instant.details.air_temperature), symbol: baseSymbol((first.data.next_1_hours ?? first.data.next_6_hours)?.summary.symbol_code ?? 'cloudy') },
    days: out,
  };
}

/** Rótulo e ícone por símbolo base. */
export const symbols: Record<string, { icon: string; pt: string; es: string }> = {
  clearsky: { icon: '☀️', pt: 'Céu limpo', es: 'Despejado' },
  fair: { icon: '🌤️', pt: 'Poucas nuvens', es: 'Pocas nubes' },
  partlycloudy: { icon: '⛅', pt: 'Parcialmente nublado', es: 'Parcialmente nublado' },
  cloudy: { icon: '☁️', pt: 'Nublado', es: 'Nublado' },
  fog: { icon: '🌫️', pt: 'Neblina', es: 'Neblina' },
  lightrain: { icon: '🌦️', pt: 'Chuva fraca', es: 'Lluvia ligera' },
  rain: { icon: '🌧️', pt: 'Chuva', es: 'Lluvia' },
  heavyrain: { icon: '🌧️', pt: 'Chuva forte', es: 'Lluvia fuerte' },
  lightrainshowers: { icon: '🌦️', pt: 'Pancadas fracas', es: 'Chubascos ligeros' },
  rainshowers: { icon: '🌦️', pt: 'Pancadas de chuva', es: 'Chubascos' },
  heavyrainshowers: { icon: '🌧️', pt: 'Pancadas fortes', es: 'Chubascos fuertes' },
};
export const symbolInfo = (s: string) => symbols[s] ?? (/thunder/.test(s) ? { icon: '⛈️', pt: 'Trovoadas', es: 'Tormentas' } : /rain|sleet/.test(s) ? symbols.rain : symbols.cloudy);
