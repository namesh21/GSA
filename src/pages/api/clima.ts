/** Previsão por cluster (?r=medellin), em cache na CDN da Vercel por 30 min. */
import type { APIRoute } from 'astro';
import { summarize } from '../../lib/weather';
import { regionGuides } from '../../data/regionGuide';

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const g = regionGuides[(url.searchParams.get('r') ?? 'medellin') as keyof typeof regionGuides] ?? regionGuides.medellin!;
  const [LAT, LON] = [g.lat.toFixed(4), g.lon.toFixed(4)];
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
