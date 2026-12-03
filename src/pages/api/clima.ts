/** Previsão de Medellín, em cache na CDN da Vercel por 30 min. */
import type { APIRoute } from 'astro';
import { summarize } from '../../lib/weather';

export const prerender = false;

const LAT = 6.2442;
const LON = -75.5812;

export const GET: APIRoute = async () => {
  try {
    const res = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${LAT}&lon=${LON}`, {
      headers: { 'user-agent': 'GuiaSanAndres/1.0 https://www.guiasanandres.info' },
    });
    if (!res.ok) throw new Error(`met.no ${res.status}`);
    const body = JSON.stringify(summarize(await res.json()));
    return new Response(body, {
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=600', 'cdn-cache-control': 'public, s-maxage=1800, stale-while-revalidate=3600' },
    });
  } catch (err) {
    console.error('[clima]', err);
    return new Response(JSON.stringify({ error: 'unavailable' }), { status: 502, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
};
