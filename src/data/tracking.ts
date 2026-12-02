/**
 * Tags herdadas do WordPress antigo (levantadas do HTML de produção em dez/2026).
 * Os valores padrão são os IDs públicos que já rodavam no site; dá para trocar
 * pelas variáveis de ambiente sem mexer no código (string vazia desliga a tag).
 */
const env = import.meta.env;
const pick = (v: string | undefined, fallback: string) => (v === undefined ? fallback : v.trim());

export const tracking = {
  /** Google tag (GA4 + o que estiver ligado no contêiner), instalado antes pelo Site Kit */
  googleTag: pick(env.PUBLIC_GOOGLE_TAG_ID, 'GT-M6X9ZQG'),
  /** AdSense (anúncios automáticos). Era a conta conectada no Site Kit. */
  adsenseClient: pick(env.PUBLIC_ADSENSE_CLIENT, 'ca-pub-3499825448599461'),
  verification: {
    google: pick(env.PUBLIC_GOOGLE_SITE_VERIFICATION, 'q48ie9onmk7p8b-4mYOK7O2HuvPHB2QOv4L_Jt1hNfA'),
    bing: pick(env.PUBLIC_BING_SITE_VERIFICATION, 'CD3A1957B09FD3E7E1C6A7B1EE3495F8'),
    yandex: pick(env.PUBLIC_YANDEX_VERIFICATION, 'e42e49f806b19dec'),
    /** meta genérica name="verification" que existia no WP (origem não identificada) */
    generic: pick(env.PUBLIC_GENERIC_VERIFICATION, '6fd01052f503431ee42ee67c89084801'),
  },
};
