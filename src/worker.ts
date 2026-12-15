import { handle } from '@astrojs/cloudflare/handler';
import { matchRedirect } from './lib/redirects';

const SECURITY_HEADERS: [string, string][] = [
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['X-Frame-Options', 'SAMEORIGIN'],
];

type HandleArgs = Parameters<typeof handle>;

export default {
  async fetch(request: HandleArgs[0], env: HandleArgs[1], ctx: HandleArgs[2]): Promise<Response> {
    const url = new URL(request.url);
    const dest = matchRedirect(url.pathname);
    if (dest && dest !== url.pathname) {
      return Response.redirect(new URL(`${dest}${url.search}`, url), 301);
    }

    const response = (await handle(request, env, ctx)) as unknown as Response;
    const headers = new Headers(response.headers);
    for (const [key, value] of SECURITY_HEADERS) {
      if (!headers.has(key)) headers.set(key, value);
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
