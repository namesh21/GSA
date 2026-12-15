// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.guiasanandres.info',
  // o WordPress sempre usou barra final; manter evita redirects extras
  trailingSlash: 'always',
  build: { format: 'directory' },
  output: 'static',
  session: false,
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'pt', locales: { pt: 'pt-BR', es: 'es-CO', en: 'en' } },
      // cidades sem artigos ainda saem com noindex; mantê-las fora do sitemap
      filter: (page) =>
        !/\/(404|santa-marta|pereira|salento)\/?$/.test(page) &&
        !/\/(traslado-aeroporto-medellin|traslado-aeropuerto-medellin|medellin-airport-transfer|concierge-medellin)\/?$/.test(page),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // fixa o tsconfig do projeto (evita o Vite/rolldown herdar um tsconfig.json de diretório pai)
    tsconfig: './tsconfig.json',
  },
});
