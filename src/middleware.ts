import { defineMiddleware } from 'astro:middleware';
import { matchRedirect } from './lib/redirects';

const SECURITY_HEADERS: [string, string][] = [
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['X-Frame-Options', 'SAMEORIGIN'],
];

export const onRequest = defineMiddleware(async (context, next) => {
  const dest = matchRedirect(context.url.pathname);
  if (dest && dest !== context.url.pathname) {
    return Response.redirect(new URL(`${dest}${context.url.search}`, context.url), 301);
  }

  const response = await next();
  const headers = new Headers(response.headers);
  for (const [key, value] of SECURITY_HEADERS) {
    if (!headers.has(key)) headers.set(key, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});
