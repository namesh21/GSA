// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://www.guiasanandres.info',
  // o WordPress sempre usou barra final; manter evita redirects extras
  trailingSlash: 'always',
  build: { format: 'directory' },
  output: 'static',
  adapter: vercel(),
  i18n: {
    defaultLocale: 'pt',
    locales: ['pt', 'es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'pt', locales: { pt: 'pt-BR', es: 'es-CO', en: 'en' } },
      // cidades sem artigos ainda saem com noindex; mantê-las fora do sitemap
      // páginas internas da operação também ficam de fora
      filter: (page) => !/\/(404|santa-marta|pereira|salento)\/?$/.test(page) && !page.includes('/operacao/'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    // fixa o tsconfig do projeto (evita o Vite/rolldown herdar um tsconfig.json de diretório pai)
    tsconfig: './tsconfig.json',
  },
});
