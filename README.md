# guiasanandres.info — Astro + Cloudflare Workers

Reconstrução do antigo WordPress do Guia San Andrés como portal trilíngue (PT-BR em `/`, ES-CO em `/es/`, EN em `/en/`) sobre as cinco regiões turísticas da Colômbia. Especificação: pasta **"Guia San Andrés & Colômbia — Hub do Projeto"** no Drive (handoff + planilha de redirects/GSC).

> Na Cloudflare, este projeto usa **Cloudflare Workers com Static Assets** (`wrangler.jsonc` + `@astrojs/cloudflare`). Deploy manual via `npm run deploy` ou contínuo via **Workers Builds** conectado ao GitHub.

## Comandos

```sh
npm install
npm run dev            # http://localhost:4321
npm run qa             # astro check + build + QA de redirects e links internos
npm run migrate        # reimporta posts/imagens da WP REST API (só enquanto o WP estiver no ar)
```

Node ≥ 22.18 (os scripts em `scripts/*.ts` rodam com type stripping nativo).

## Estrutura

| Caminho | O quê |
| --- | --- |
| `src/content/blog/{pt,es,en}/*.md` | 87 posts migrados + 11 traduções EN (as mesmas que existem em ES) (frontmatter validado por Zod em `src/content.config.ts`) |
| `src/content/pillars/{pt,es}/medellin.md` | texto pilar dos hubs `/medellin/` e `/es/medellin/` (ex-páginas "Guia de Medellín") |
| `src/i18n/ui.ts` | **todas** as strings da interface em PT, ES e EN (tipadas: faltar chave = erro de build) |
| `src/data/regions.ts` | regiões, cidades, slugs PT/ES, textos dos hubs, termos de busca dos afiliados |
| `src/data/guide.ts` | passeios, FAQ e passos da landing do guia em Medellín |
| `src/views/*` | páginas compartilhadas entre idiomas; `src/pages/` só faz o roteamento |
| `src/components/AffiliateBox.astro` | caixa de afiliados (Booking, Civitatis/GetYourGuide, Hostelworld, seguro) com aviso de afiliação |
| `src/components/PostCard.astro` | card 16:9 com fallback de imagem por região, tag e data no locale |
| `src/pages/api/reserva.ts` | endpoint serverless do formulário (webhook e/ou e-mail via Resend) |
| `src/data/tracking.ts` + `src/components/Tracking.astro` | tags herdadas do WP: Google tag `GT-M6X9ZQG` (GA4), AdSense `ca-pub-3499825448599461`, verificações Google/Bing/Yandex; `public/ads.txt` |
| `wrangler.jsonc` + `src/middleware.ts` + `public/_headers` | configuração do Cloudflare Worker, 301s legados (AMP, categorias, Medellín) e headers de cache/segurança |
| `scripts/migrate-wp.ts` | migração WP → Markdown com sanitização de spam |
| `scripts/check-redirects.ts` | simula os 301 para 189 URLs legadas + varre links internos quebrados; `--live <url>` confere em produção |
| `scripts/sanitize-report.txt` | relatório de cada link de spam removido |

## Rotas

PT: `/`, `/caribe/` (+ `/caribe/san-andres/`, `/caribe/cartagena/`, `/caribe/santa-marta/`), `/medellin/`, `/eixo-cafeeiro/` (+ `pereira/`, `salento/`), `/bogota/`, `/cali/`, `/dicas-colombia/`, `/passeios/`, `/guia-turistico-medellin/`, `/traslado-aeroporto-medellin/`, `/concierge-medellin/`, `/contato/`, `/artigos/`, `/politica-de-privacidade/`, posts em `/<slug>/` (Medellín em `/medellin/<slug>/`).

ES: mesmas páginas sob `/es/` (`/es/eje-cafetero/`, `/es/consejos-colombia/`, `/es/tours/`, `/es/contacto/`, `/es/articulos/`, `/es/politica-de-privacidad/`, `/es/traslado-aeropuerto-medellin/`, `/es/concierge-medellin/`).

API: `POST /api/reserva` (guia) e `POST /api/traslado` (traslado; recalcula preço no servidor e envia o `BookingRecord` pelo mesmo webhook/e-mail).

EN: `/en/` (`/en/caribbean/`, `/en/medellin/`, `/en/coffee-region/`, `/en/bogota/`, `/en/cali/`, `/en/colombia-tips/`, `/en/tours/`, `/en/medellin-tour-guide/`, `/en/contact/`, `/en/articles/`, `/en/privacy-policy/`, `/en/medellin-airport-transfer/`, `/en/concierge-medellin/`, `/en/emergency/`).

## Variáveis de ambiente (Cloudflare Workers)

Veja `.env.example`. Mínimo para produção:

- `PUBLIC_WHATSAPP_NUMBER` — sem ele o botão flutuante e os CTAs de WhatsApp não aparecem.
- `RESERVA_WEBHOOK_URL` **ou** `RESEND_API_KEY` + `RESERVA_EMAIL_TO` — sem um destino o formulário responde com erro (de propósito, para não perder pedidos em silêncio).
- IDs de afiliado (`PUBLIC_BOOKING_AID`, `PUBLIC_CIVITATIS_AID`, `PUBLIC_GYG_PARTNER_ID`, `PUBLIC_HOSTELWORLD_AFFILIATE`, URLs de seguro). Sem ID os links funcionam, mas não geram comissão.

## Premium Medellín (traslado, guia, concierge)

Sub-marca verde/dourada para os serviços pagos, visível em todo o site: faixa no topo, botão "Reservar traslado" no cabeçalho, cotação rápida na home, seção Premium na home, no hub de Medellín e em Passeios, e cartão fixo ao lado dos posts.

- Parâmetros do traslado (preços por zona, margem, desconto de volta, adicional noturno, políticas): `src/data/transfer.ts`. **Os preços são simulados.**
- Lógica (validação, preço, `BookingRecord`): `src/lib/transfer.ts`, usada no navegador e na API.
- Enquanto `transferConfig.launched` for `false`, a página do traslado sai com `noindex` e aviso de beta.
- Ideias, riscos legais e decisões em aberto: `docs/traslado-ideias.md`.

## Operação do traslado (agenda + voo)

1. A reserva chega por webhook/e-mail com `confirmarUrl` (link assinado com `BOOKING_SECRET`).
2. A operação abre o link, informa motorista/carro e o site grava cada trecho na agenda Google "Traslados" (conta de serviço: `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_SERVICE_ACCOUNT_KEY`, `GOOGLE_CALENDAR_ID`).
3. Os motoristas assinam essa agenda no celular com notificação padrão de **2 h antes**.
4. `GET /api/cron/voos/` (cabeçalho `Authorization: Bearer CRON_SECRET`, a cada 15 min via cron-job.org ou Vercel Cron no plano Pro) consulta o voo na AeroDataBox (`AERODATABOX_API_KEY`). Chegada atrasada/adiantada: o evento se move junto (e o aviso de 2 h também). Saída com decolagem alterada ou voo cancelado: o evento é marcado e a operação recebe alerta.

## Clusters: guia básico, agora, embaixadas e tremores

- `src/data/regionGuide.ts`: sobreviver / segurança / diversão + coordenadas de cada cluster.
- `src/data/embassies.ts`: telefones com fonte oficial e data de conferência (revisar a cada 6 meses).
- `src/content/avisos/{pt,es}/*.md`: avisos para o viajante por região, com `until` para expirar.
- `/api/clima/?r=<região>` (MET Norway) e `/api/sismos/` (USGS), com cache na CDN.
- `src/data/partners.ts`: guia de hostels e mapa "Onde encontrar" de charlesdesena.com.br, desligados (`enabled: false`) até a página abrir e aceitar ser embutida.

## Decisões da migração

- **Spam**: o problema ia além do "Pramil". 50 links injetados (apostas, anabolizantes, farmácias, SEO de terceiros) foram removidos de 42 posts (PT e ES); 3 posts inteiros fora do tema (estoque de segurança, receitas de janta, chatbot) e 1 duplicado (`…-10-dicas-para-seu-roteiro-2`, cópia do post de idioma) não foram migrados e redirecionam para a home / post original.
- **Conflito handoff × planilha**: `/guia-de-medellin/` segue a planilha (→ `/medellin/`), e a landing `/guia-turistico-medellin/` passou a existir (fim do 404). Posts saem das categorias para a raiz (`/dicas-pt/x/` → `/x/`), como no handoff — inclusive `sea-colors-hotel`, que a planilha queria manter no caminho antigo.
- **Região "colombia"**: o enum ganhou `colombia` para dicas gerais (moeda, idioma, documentos), que não pertencem a nenhum dos 5 hubs.
- `/dicas-pt/qual-o-melhor-celular-…/` (está no GSC, mas já dava 404 no WP) → `/como-habilitar-o-celular-para-viagem-internacional/`.
- Posts de Medellín de novembro/2026 continuam sem foto própria: usam a ilustração da região até alguém subir fotos.

## Antes de publicar

1. Revisar textos da landing (`src/data/guide.ts`): passeios, durações e FAQ foram escritos a partir dos posts; preços estão "sob consulta".
2. Preencher as variáveis de ambiente acima.
3. Conectar o domínio na Cloudflare, rodar `node scripts/check-redirects.ts --live https://www.guiasanandres.info` e enviar `sitemap-index.xml` no Search Console.

## Apoio 24h: emergência, contatos oficiais e assistente

O site se posiciona como apoio ao turista: não é delegacia nem embaixada; ajuda a resolver, encaminha e acompanha até a pessoa chegar e sair em segurança.

- **123 sempre visível**: botão vermelho no cabeçalho de todas as páginas, no rodapé, no botão "Ajuda 24h" e na página `/emergencia/` (`/es/emergencia/`).
- **Apoio oficial por cidade** (`src/data/support.ts`): alcaldías, Polícia de Turismo e pontos de informação turística, cada um com fonte oficial e data. Onde não há embaixada nem telefone oficial verificado, o cartão mostra o 123 e a denúncia online da Polícia Nacional. Para incluir um número, adicione com a fonte.
- **Assistente 24h** (`/api/assistente/`, widget em `src/components/HelpDock.astro`, abre também por qualquer `[data-open-assistant]`):
  - usa a Claude API (`ANTHROPIC_API_KEY`) com saída estruturada: resposta, categoria, urgência, encaminhamento (`respondido`, `equipe_gsa`, `autoridade`, `emergencia_123`) e resumo para a equipe;
  - o prompt é montado com os mesmos dados do site (`src/lib/assistant/knowledge.ts`), então o assistente só cita números publicados aqui;
  - quando a equipe precisa agir, pede o WhatsApp e abre um chamado `SUP-AAMMDD-XXXXX` pelos destinos do `notify` (webhook/e-mail), com 🚨 no assunto se for crítico;
  - palavras de emergência mostram na hora a faixa "ligue 123", antes de qualquer resposta;
  - sem chave, vira formulário de chamado (modo `offline`); se a API falhar, responde com 123 + WhatsApp e ainda abre o chamado;
  - fallback de modelo do lado do servidor ativado (`fallbacks: 'default'`); limite de 20 mensagens por IP a cada 10 min por instância. Para tráfego alto, adicione uma regra de rate limit no Firewall da Vercel para `/api/assistente/`.
