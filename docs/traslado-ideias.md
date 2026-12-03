# Traslado Premium Medellín — ideias, riscos e próximos passos

Estado atual (branch `claude/traslado-medellin`): fluxo de reserva em 4 passos funcionando em PT e ES,
preço calculado no navegador e recalculado no servidor, pedido enviado por webhook/e-mail
(`RESERVA_WEBHOOK_URL` / Resend). Página em **beta**: `transferConfig.launched = false` → `noindex`,
aviso de valores simulados, nenhuma cobrança.

## O que já está implementado do documento original
- Fluxo: trajeto e voo → carro e preferências → revisão → confirmação.
- 60 min de espera grátis contados do pouso real + 30 min de tolerância (texto e `waitPolicy` no registro).
- Preferência de motorista mulher como pedido "sujeito a disponibilidade": validamos antes de cobrar;
  se não houver, o cliente escolhe aceitar outro motorista ou cancelar sem custo.
- Pedágio do Túnel de Oriente incluído no preço; se fechado, rota por Las Palmas/Santa Elena sem custo extra (aviso de 25–40 min).
- Consentimento de WhatsApp com data/hora e finalidade gravados (`conciergeOptInAt`, `conciergeOptInPurpose`).
- Pagamento só depois da confirmação da frota (`status: pending_fleet_check`, `payment: unpaid`).
- Cancelamento grátis até 24 h antes (`cancellationDeadline`).
- Concierge fora do checkout, em página própria, segmentado por tipo de hospedagem e noites (`?hosp=airbnb&noites=5`).
- Serviço de segurança excluído.

## Ideias para melhorar antes de lançar

### Produto
1. **Placa com nome + foto do motorista no WhatsApp** 2 h antes do pouso (nome, placa, foto do carro, ponto de encontro com foto do portão do MDE).
2. **Ponto de encontro fixo** e fotografado no desembarque nacional e internacional — o maior medo do viajante é "onde está o motorista".
3. **Kit de chegada opcional**: água, chip/eSIM ativado, carregador USB-C, pesos colombianos trocados (valor pequeno, margem alta).
4. **Parada no caminho**: mercado (Éxito/Carulla) ou casa de câmbio, com preço fixo por parada de até 20 min.
5. **Pacote "ida e volta + 1 passeio"** com desconto — liga o traslado ao guia particular, que é o produto de maior ticket.
6. **Hora extra de espera** vendida por bloco (ex.: 30 min) em vez de cobrar no susto.
7. **Cadeirinha infantil e bagagem especial** (bicicleta, prancha, carrinho) como itens com preço — hoje só contamos.
8. **Grupo maior que 4**: oferecer 2 carros automaticamente em vez de recusar.
9. **Parceria com anfitriões de Airbnb e hotéis boutique**: link com código (`?ref=`) e comissão; o anfitrião manda o link no check-in.
10. **Avaliação pós-viagem** no WhatsApp 2 h depois do desembarque → depoimentos reais na página (prova social que hoje falta).

### Preço e pagamento
- Validar a tabela por zona com 2–3 orçamentos reais de frota elétrica; hoje os valores em `src/data/transfer.ts` são **simulados**.
- Definir moeda de cobrança (COP via Wompi/Mercado Pago Colômbia, ou BRL via Pix para brasileiros). Pix reduz atrito do público principal.
- Link de pagamento enviado só depois da confirmação da frota (já previsto no fluxo).
- Política de no-show e de voo cancelado (reagendamento grátis? taxa?).

### Operação
- Planilha/Notion recebendo o webhook com o `BookingRecord` como fonte única da verdade.
- Acompanhamento de voo automático (FlightAware/AeroDataBox) para ajustar a busca — começa manual.
- SLA de resposta no WhatsApp (ex.: confirmação em até 2 h entre 7h e 22h).
- Motorista reserva + carro reserva para picos (dezembro, Feria de las Flores em agosto).

### Site
- Inglês (EN) — previsto no documento, ainda não implementado; precisa de rotas `/en/` e textos.
- FAQ com schema `FAQPage` na página do traslado (espera, bagagem, túnel, cancelamento).
- Depoimentos e fotos reais do carro e dos motoristas (hoje usamos foto de banco do blog).
- Evento de analytics por passo do funil (`transfer_step_1..4`) para ver onde as pessoas desistem.

## Riscos a resolver antes do lançamento
- **Habilitação legal**: transporte de passageiros por terceiros na Colômbia exige empresa habilitada em
  *transporte especial* (Ministerio de Transporte) ou parceria com uma. Operar com carro particular pode gerar multa e
  apreensão do veículo. Recomendação: operar como intermediário de uma frota habilitada.
- **Seguros**: SOAT + responsabilidade civil contratual e extracontratual da empresa de transporte.
- **Dados pessoais**: Lei 1581/2012 (Colômbia) e LGPD (Brasil) — política de privacidade já existe, incluir a finalidade do traslado.
- **Promessa de motorista mulher**: nunca garantir; manter como pedido validado antes de cobrar (já está assim).

## Decisões em aberto para os sócios
1. Preço final por zona e margem.
2. Frota parceira (qual empresa habilitada) e modelo do carro.
3. Meio de pagamento e moeda.
4. Quem atende o WhatsApp e em que horário.
5. Data de lançamento → mudar `transferConfig.launched` para `true` (remove o `noindex` e o aviso de beta).
