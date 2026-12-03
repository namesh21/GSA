/** Tremores dos últimos 7 dias na Colômbia, em cache na CDN por 5 min. */
import type { APIRoute } from 'astro';
import { quakesUrl, parseQuakes } from '../../lib/quakes';

export const prerender = false;

export const GET: APIRoute = async () => {
  try {
    const res = await fetch(quakesUrl());
    if (!res.ok) throw new Error(`usgs ${res.status}`);
    return new Response(JSON.stringify({ updatedAt: new Date().toISOString(), quakes: parseQuakes(await res.json()) }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=120', 'cdn-cache-control': 'public, s-maxage=300, stale-while-revalidate=900' },
    });
  } catch (err) {
    console.error('[sismos]', err);
    return new Response(JSON.stringify({ error: 'unavailable' }), { status: 502, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
};
