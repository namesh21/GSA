import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const REGIONS = ['caribe', 'medellin', 'eixo-cafeeiro', 'bogota', 'cali', 'colombia'] as const;
export const CITIES = ['san-andres', 'cartagena', 'santa-marta', 'pereira', 'salento'] as const;
export const LANGS = ['pt', 'es', 'en'] as const;

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    heroAlt: z.string().optional(),
    /** região do hub; "colombia" = dicas gerais do país */
    region: z.enum(REGIONS),
    city: z.enum(CITIES).optional(),
    lang: z.enum(LANGS),
    /** caminho público sem idioma e sem barras nas pontas, ex.: "medellin/parque-lleras-medellin-guia" */
    permalink: z.string().regex(/^[a-z0-9-]+(\/[a-z0-9-]+)*$/),
    /** liga as versões PT/ES/EN do mesmo artigo (hreflang) */
    translationKey: z.string().optional(),
    legacyPath: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const pillars = defineCollection({
  loader: glob({ base: './src/content/pillars', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(170),
    updatedDate: z.coerce.date().optional(),
    region: z.enum(REGIONS),
    lang: z.enum(LANGS),
  }),
});

/** Avisos para o viajante no cluster de Medellín (eventos, alertas, dicas da semana). */
const avisos = defineCollection({
  loader: glob({ base: './src/content/avisos', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    lang: z.enum(LANGS),
    kind: z.enum(['alerta', 'evento', 'dica']),
    /** data de publicação do aviso */
    date: z.coerce.date(),
    /** some do site depois desta data (também é escondido no navegador sem precisar de novo deploy) */
    until: z.coerce.date().optional(),
    link: z.string().optional(),
    region: z.enum(REGIONS).default('medellin'),
  }),
});

export const collections = { blog, pillars, avisos };
