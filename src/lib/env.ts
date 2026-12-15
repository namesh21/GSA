import { env as cfEnv } from 'cloudflare:workers';

/**
 * Lê variáveis de ambiente/secrets do servidor em tempo de execução no
 * Cloudflare Workers (`cloudflare:workers`), com fallback para `import.meta.env`
 * e `process.env` (desenvolvimento local / build).
 */
export function getServerEnv(key: string): string | undefined {
  const fromCf = (cfEnv as unknown as Record<string, unknown> | undefined)?.[key];
  if (typeof fromCf === 'string' && fromCf.length > 0) return fromCf;

  const fromVite = (import.meta.env as Record<string, unknown>)[key];
  if (typeof fromVite === 'string' && fromVite.length > 0) return fromVite;

  const fromProcess = typeof process !== 'undefined' ? process.env?.[key] : undefined;
  if (typeof fromProcess === 'string' && fromProcess.length > 0) return fromProcess;

  return undefined;
}
