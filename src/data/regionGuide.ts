/**
 * Guia básico de cada cluster: sobreviver, ficar seguro e se divertir.
 * Texto curto e prático; o detalhe fica nos artigos. Coordenadas servem
 * para o tempo e para a distância dos tremores.
 */
import type { Lang } from '../i18n/ui';
import type { RegionId } from './regions';

export interface GuideItem { icon: string; title: string; text: string }
export interface RegionGuide {
  place: string;
  lat: number;
  lon: number;
  survive: Record<Lang, GuideItem[]>;
  safety: Record<Lang, GuideItem[]>;
  fun: Record<Lang, GuideItem[]>;
}

const taxiPt: GuideItem = { icon: '🚕', title: 'Táxi por aplicativo', text: 'Peça por aplicativo (como DiDi, InDrive ou apps de táxi registrados) em vez de parar carro na rua, principalmente à noite.' };
const taxiEs: GuideItem = { icon: '🚕', title: 'Taxi por aplicación', text: 'Pídelo por app (como DiDi, InDrive o apps de taxi registrados) en vez de pararlo en la calle, sobre todo de noche.' };
const papayaPt: GuideItem = { icon: '📱', title: 'Não dê papaya', text: 'Expressão local para "não facilite": celular guardado na rua, nada de joias à mostra, bolsa na frente em lugares cheios.' };
const papayaEs: GuideItem = { icon: '📱', title: 'No des papaya', text: 'Celular guardado en la calle, nada de joyas a la vista y el bolso adelante en lugares llenos.' };
const datePt: GuideItem = { icon: '🍸', title: 'Encontros de aplicativo', text: 'Marque em lugar público, não deixe o copo sozinho e avise alguém onde está. Há golpes com drogas em bebidas (escopolamina).' };
const dateEs: GuideItem = { icon: '🍸', title: 'Citas por aplicación', text: 'Encuéntrate en un lugar público, no dejes el vaso solo y avisa a alguien dónde estás. Hay robos con drogas en bebidas (escopolamina).' };
const cashPt: GuideItem = { icon: '💵', title: 'Dinheiro', text: 'Saque pesos em caixas eletrônicos dentro de shoppings ou bancos, de dia. Leve notas pequenas para táxi, feira e gorjeta.' };
const cashEs: GuideItem = { icon: '💵', title: 'Dinero', text: 'Retira pesos en cajeros dentro de centros comerciales o bancos, de día. Lleva billetes pequeños para taxi, mercado y propina.' };

const taxiEn: GuideItem = { icon: '🚕', title: 'Taxi by app', text: 'Order through an app (like DiDi, InDrive or registered taxi apps) instead of hailing a car on the street, especially at night.' };
const papayaEn: GuideItem = { icon: '📱', title: 'Don’t give papaya', text: 'Local saying for "don’t make it easy": phone away on the street, no jewelry on show, bag in front in crowded places.' };
const dateEn: GuideItem = { icon: '🍸', title: 'App dates', text: 'Meet in a public place, never leave your drink alone and tell someone where you are. Drink-spiking robberies happen (scopolamine).' };
const cashEn: GuideItem = { icon: '💵', title: 'Cash', text: 'Withdraw pesos from ATMs inside malls or banks, during the day. Carry small bills for taxis, markets and tips.' };

export const regionGuides: Partial<Record<RegionId, RegionGuide>> = {
  medellin: {
    place: 'Medellín',
    lat: 6.2442,
    lon: -75.5812,
    survive: {
      pt: [
        { icon: '🚇', title: 'Metrô e Metrocable', text: 'O metrô é limpo, barato e liga os teleféricos (Comuna 13, Parque Arví). Compre o cartão Cívica para não enfrentar fila.' },
        { icon: '🌦️', title: 'Clima', text: 'Primavera o ano todo, a 1.500 m de altitude. Casaco leve para a noite e guarda-chuva para a tarde.' },
        { icon: '🚰', title: 'Água', text: 'A água da torneira na cidade é tratada e potável. Em sítios e no interior, prefira água engarrafada.' },
        cashPt,
      ],
      es: [
        { icon: '🚇', title: 'Metro y Metrocable', text: 'El metro es limpio, barato y conecta los cables (Comuna 13, Parque Arví). Compra la tarjeta Cívica para evitar filas.' },
        { icon: '🌦️', title: 'Clima', text: 'Primavera todo el año, a 1.500 m de altura. Chaqueta liviana para la noche y paraguas para la tarde.' },
        { icon: '🚰', title: 'Agua', text: 'El agua del grifo en la ciudad es tratada y potable. En fincas y pueblos, mejor agua embotellada.' },
        cashEs,
      ],
      en: [
        { icon: '🚇', title: 'Metro and Metrocable', text: 'The metro is clean, cheap and connects to the cable cars (Comuna 13, Parque Arví). Buy a Cívica card to skip the lines.' },
        { icon: '🌦️', title: 'Weather', text: 'Spring all year round, at 1,500 m. A light jacket for the evening and an umbrella for the afternoon.' },
        { icon: '🚰', title: 'Water', text: 'Tap water in the city is treated and safe to drink. On farms and in small towns, stick to bottled water.' },
        cashEn,
      ],
    },
    safety: {
      pt: [papayaPt, taxiPt, datePt, { icon: '🗺️', title: 'Onde andar à noite', text: 'Provenza, Parque Lleras e Laureles são os mais movimentados. No Centro, vá de dia e volte antes de escurecer.' }],
      es: [papayaEs, taxiEs, dateEs, { icon: '🗺️', title: 'Dónde salir de noche', text: 'Provenza, Parque Lleras y Laureles son los más movidos. Al Centro ve de día y regresa antes de que oscurezca.' }],
      en: [papayaEn, taxiEn, dateEn, { icon: '🗺️', title: 'Where to go out at night', text: 'Provenza, Parque Lleras and Laureles are the liveliest. Visit Downtown by day and head back before dark.' }],
    },
    fun: {
      pt: [
        { icon: '🎨', title: 'Comuna 13', text: 'Grafite, escadas rolantes e hip-hop, melhor com guia local.' },
        { icon: '🪨', title: 'Guatapé', text: 'Os 740 degraus da Piedra del Peñol e a cidade colorida, em bate-volta.' },
        { icon: '💃', title: 'Noite', text: 'Salsa em Laureles, reggaeton em Provenza e mirantes em Las Palmas.' },
      ],
      es: [
        { icon: '🎨', title: 'Comuna 13', text: 'Grafiti, escaleras eléctricas y hip-hop, mejor con guía local.' },
        { icon: '🪨', title: 'Guatapé', text: 'Los 740 escalones de la Piedra del Peñol y el pueblo de colores, en un día.' },
        { icon: '💃', title: 'Noche', text: 'Salsa en Laureles, reguetón en Provenza y miradores en Las Palmas.' },
      ],
      en: [
        { icon: '🎨', title: 'Comuna 13', text: 'Graffiti, outdoor escalators and hip-hop, best with a local guide.' },
        { icon: '🪨', title: 'Guatapé', text: 'The 740 steps of El Peñol Rock and the colorful town, as a day trip.' },
        { icon: '💃', title: 'Nightlife', text: 'Salsa in Laureles, reggaeton in Provenza and viewpoints in Las Palmas.' },
      ],
    },
  },
  bogota: {
    place: 'Bogotá',
    lat: 4.711,
    lon: -74.0721,
    survive: {
      pt: [
        { icon: '⛰️', title: 'Altitude', text: 'A cidade fica a 2.600 m. Nos primeiros dias, beba água, pegue leve no álcool e suba Monserrate sem pressa.' },
        { icon: '🧥', title: 'Frio e chuva', text: 'Faz de 8 °C a 19 °C quase o ano todo e o tempo muda rápido: roupa em camadas e capa de chuva.' },
        { icon: '🚌', title: 'TransMilenio', text: 'O ônibus rápido cobre a cidade, mas lota no horário de pico. Fora dele, é a forma mais barata de circular.' },
        cashPt,
      ],
      es: [
        { icon: '⛰️', title: 'Altura', text: 'La ciudad está a 2.600 m. Los primeros días toma agua, modera el alcohol y sube a Monserrate sin prisa.' },
        { icon: '🧥', title: 'Frío y lluvia', text: 'Hace entre 8 °C y 19 °C casi todo el año y el clima cambia rápido: ropa en capas e impermeable.' },
        { icon: '🚌', title: 'TransMilenio', text: 'Cubre la ciudad, pero se llena en hora pico. Fuera de ella es la forma más barata de moverse.' },
        cashEs,
      ],
      en: [
        { icon: '⛰️', title: 'Altitude', text: 'The city sits at 2,600 m. For the first few days, drink water, go easy on alcohol and take Monserrate slowly.' },
        { icon: '🧥', title: 'Cold and rain', text: 'It is 8 °C to 19 °C almost all year and the weather changes fast: dress in layers and bring a rain jacket.' },
        { icon: '🚌', title: 'TransMilenio', text: 'The rapid bus covers the city but gets packed at rush hour. Outside it, it is the cheapest way to get around.' },
        cashEn,
      ],
    },
    safety: {
      pt: [papayaPt, taxiPt, datePt, { icon: '🗺️', title: 'La Candelaria', text: 'O centro histórico é para o dia. À noite, prefira Usaquén, Zona T e Chapinero.' }],
      es: [papayaEs, taxiEs, dateEs, { icon: '🗺️', title: 'La Candelaria', text: 'El centro histórico es para el día. De noche, mejor Usaquén, Zona T y Chapinero.' }],
      en: [papayaEn, taxiEn, dateEn, { icon: '🗺️', title: 'La Candelaria', text: 'The historic center is for daytime. At night, go to Usaquén, Zona T or Chapinero.' }],
    },
    fun: {
      pt: [
        { icon: '🏛️', title: 'Museu do Ouro', text: 'O acervo de ourivesaria pré-colombiana mais famoso do país.' },
        { icon: '🚡', title: 'Monserrate', text: 'Teleférico ou funicular até o mirante sobre a cidade.' },
        { icon: '🍽️', title: 'Comer bem', text: 'A cena gastronômica mais forte da Colômbia, entre Zona G e Usaquén.' },
      ],
      es: [
        { icon: '🏛️', title: 'Museo del Oro', text: 'La colección de orfebrería prehispánica más famosa del país.' },
        { icon: '🚡', title: 'Monserrate', text: 'Teleférico o funicular hasta el mirador sobre la ciudad.' },
        { icon: '🍽️', title: 'Comer bien', text: 'La escena gastronómica más fuerte de Colombia, entre la Zona G y Usaquén.' },
      ],
      en: [
        { icon: '🏛️', title: 'Gold Museum', text: 'The most famous collection of pre-Columbian goldwork in the country.' },
        { icon: '🚡', title: 'Monserrate', text: 'Cable car or funicular up to the viewpoint over the city.' },
        { icon: '🍽️', title: 'Eat well', text: 'Colombia’s strongest food scene, between Zona G and Usaquén.' },
      ],
    },
  },
  cali: {
    place: 'Cali',
    lat: 3.4516,
    lon: -76.532,
    survive: {
      pt: [
        { icon: '☀️', title: 'Calor', text: 'Faz calor o ano todo. Roupa leve, protetor solar e água sempre à mão.' },
        { icon: '🚌', title: 'MIO', text: 'O sistema de ônibus da cidade funciona com cartão recarregável; para a noite, use aplicativo.' },
        { icon: '🚰', title: 'Água', text: 'Se você tem estômago sensível, prefira água engarrafada nos primeiros dias.' },
        cashPt,
      ],
      es: [
        { icon: '☀️', title: 'Calor', text: 'Hace calor todo el año. Ropa liviana, bloqueador y agua siempre a mano.' },
        { icon: '🚌', title: 'MIO', text: 'El sistema de buses funciona con tarjeta recargable; de noche, usa app.' },
        { icon: '🚰', title: 'Agua', text: 'Si tienes estómago sensible, mejor agua embotellada los primeros días.' },
        cashEs,
      ],
      en: [
        { icon: '☀️', title: 'Heat', text: 'It is hot all year. Light clothes, sunscreen and water always at hand.' },
        { icon: '🚌', title: 'MIO', text: 'The city bus system runs on a rechargeable card; at night, use an app.' },
        { icon: '🚰', title: 'Water', text: 'If you have a sensitive stomach, stick to bottled water for the first few days.' },
        cashEn,
      ],
    },
    safety: {
      pt: [papayaPt, taxiPt, datePt, { icon: '🗺️', title: 'Onde ficar', text: 'San Antonio, Granada e El Peñón concentram hotéis e restaurantes e são os mais tranquilos para o visitante.' }],
      es: [papayaEs, taxiEs, dateEs, { icon: '🗺️', title: 'Dónde quedarse', text: 'San Antonio, Granada y El Peñón concentran hoteles y restaurantes y son los más tranquilos para el visitante.' }],
      en: [papayaEn, taxiEn, dateEn, { icon: '🗺️', title: 'Where to stay', text: 'San Antonio, Granada and El Peñón have most hotels and restaurants and are the calmest areas for visitors.' }],
    },
    fun: {
      pt: [
        { icon: '💃', title: 'Salsa', text: 'Cali é a capital mundial da salsa: aula à tarde, salsateca à noite.' },
        { icon: '⛪', title: 'San Antonio', text: 'Bairro colonial com mirante para o pôr do sol.' },
        { icon: '🌿', title: 'Natureza', text: 'Bate-volta para o rio Pance e para o Km 18, na serra.' },
      ],
      es: [
        { icon: '💃', title: 'Salsa', text: 'Cali es la capital mundial de la salsa: clase en la tarde, salsoteca en la noche.' },
        { icon: '⛪', title: 'San Antonio', text: 'Barrio colonial con mirador para el atardecer.' },
        { icon: '🌿', title: 'Naturaleza', text: 'Paseo al río Pance y al Km 18, en la montaña.' },
      ],
      en: [
        { icon: '💃', title: 'Salsa', text: 'Cali is the world capital of salsa: a class in the afternoon, a salsa club at night.' },
        { icon: '⛪', title: 'San Antonio', text: 'Colonial neighborhood with a sunset viewpoint.' },
        { icon: '🌿', title: 'Nature', text: 'Day trips to the Pance river and to Km 18, up in the hills.' },
      ],
    },
  },
  caribe: {
    place: 'San Andrés',
    lat: 12.5847,
    lon: -81.7006,
    survive: {
      pt: [
        { icon: '🎫', title: 'Cartão de turista', text: 'Para entrar em San Andrés é obrigatório pagar o cartão de turismo da ilha, normalmente antes do embarque.' },
        { icon: '☀️', title: 'Sol e calor', text: 'Protetor solar, chapéu e muita água. O sol do Caribe queima mesmo com céu nublado.' },
        { icon: '🚰', title: 'Água', text: 'Nas ilhas e na costa, beba água engarrafada.' },
        cashPt,
      ],
      es: [
        { icon: '🎫', title: 'Tarjeta de turismo', text: 'Para entrar a San Andrés es obligatorio pagar la tarjeta de turismo de la isla, normalmente antes de embarcar.' },
        { icon: '☀️', title: 'Sol y calor', text: 'Bloqueador, sombrero y mucha agua. El sol del Caribe quema aunque esté nublado.' },
        { icon: '🚰', title: 'Agua', text: 'En las islas y en la costa, toma agua embotellada.' },
        cashEs,
      ],
      en: [
        { icon: '🎫', title: 'Tourist card', text: 'To enter San Andrés you must pay the island tourist card, usually before boarding.' },
        { icon: '☀️', title: 'Sun and heat', text: 'Sunscreen, a hat and plenty of water. The Caribbean sun burns even on cloudy days.' },
        { icon: '🚰', title: 'Water', text: 'On the islands and the coast, drink bottled water.' },
        cashEn,
      ],
    },
    safety: {
      pt: [papayaPt, taxiPt, { icon: '🏖️', title: 'Praia e vendedores', text: 'Combine o preço antes de aceitar massagem, passeio de barco ou comida na praia. Nada de "depois a gente vê".' }, { icon: '🌊', title: 'Mar', text: 'Respeite as bandeiras e não nade sozinho em praias sem salva-vidas.' }],
      es: [papayaEs, taxiEs, { icon: '🏖️', title: 'Playa y vendedores', text: 'Acuerda el precio antes de aceptar masajes, paseos en lancha o comida en la playa.' }, { icon: '🌊', title: 'Mar', text: 'Respeta las banderas y no nades solo en playas sin salvavidas.' }],
      en: [papayaEn, taxiEn, { icon: '🏖️', title: 'Beach vendors', text: 'Agree on the price before accepting a massage, boat trip or food on the beach.' }, { icon: '🌊', title: 'The sea', text: 'Respect the flags and don’t swim alone on beaches without lifeguards.' }],
    },
    fun: {
      pt: [
        { icon: '🐠', title: 'Mar de sete cores', text: 'Snorkel no Acuario e em Johnny Cay, em San Andrés.' },
        { icon: '🏰', title: 'Cartagena', text: 'Cidade murada, Getsemaní e Ilhas do Rosário.' },
        { icon: '🌴', title: 'Santa Marta', text: 'Parque Tayrona e Minca, entre o mar e a serra.' },
      ],
      es: [
        { icon: '🐠', title: 'Mar de siete colores', text: 'Snorkel en el Acuario y en Johnny Cay, en San Andrés.' },
        { icon: '🏰', title: 'Cartagena', text: 'Ciudad amurallada, Getsemaní e Islas del Rosario.' },
        { icon: '🌴', title: 'Santa Marta', text: 'Parque Tayrona y Minca, entre el mar y la sierra.' },
      ],
      en: [
        { icon: '🐠', title: 'Sea of seven colors', text: 'Snorkeling at El Acuario and Johnny Cay, in San Andrés.' },
        { icon: '🏰', title: 'Cartagena', text: 'The walled city, Getsemaní and the Rosario Islands.' },
        { icon: '🌴', title: 'Santa Marta', text: 'Tayrona Park and Minca, between the sea and the mountains.' },
      ],
    },
  },
  'eixo-cafeeiro': {
    place: 'Pereira',
    lat: 4.8133,
    lon: -75.6961,
    survive: {
      pt: [
        { icon: '🛣️', title: 'Estradas de serra', text: 'Curvas e neblina: viaje de dia e conte com mais tempo do que o mapa indica.' },
        { icon: '🌧️', title: 'Chuva', text: 'Chove muito na região. Bota ou tênis com boa sola para as trilhas e capa de chuva.' },
        { icon: '💵', title: 'Dinheiro vivo', text: 'Nos povoados como Salento há poucos caixas eletrônicos; saque na cidade antes de subir.' },
      ],
      es: [
        { icon: '🛣️', title: 'Carreteras de montaña', text: 'Curvas y neblina: viaja de día y calcula más tiempo del que marca el mapa.' },
        { icon: '🌧️', title: 'Lluvia', text: 'Llueve mucho en la región. Botas o tenis con buena suela para senderos e impermeable.' },
        { icon: '💵', title: 'Efectivo', text: 'En pueblos como Salento hay pocos cajeros; retira en la ciudad antes de subir.' },
      ],
      en: [
        { icon: '🛣️', title: 'Mountain roads', text: 'Curves and fog: travel by day and allow more time than the map says.' },
        { icon: '🌧️', title: 'Rain', text: 'It rains a lot here. Boots or sneakers with good grip for the trails, plus a rain jacket.' },
        { icon: '💵', title: 'Cash', text: 'Towns like Salento have few ATMs; withdraw money in the city before heading up.' },
      ],
    },
    safety: {
      pt: [papayaPt, { icon: '🥾', title: 'Trilhas', text: 'No Vale do Cocora, comece cedo, siga a trilha sinalizada e volte antes de escurecer.' }, taxiPt],
      es: [papayaEs, { icon: '🥾', title: 'Senderos', text: 'En el Valle del Cocora, empieza temprano, sigue el sendero señalizado y regresa antes de que oscurezca.' }, taxiEs],
      en: [papayaEn, { icon: '🥾', title: 'Trails', text: 'In the Cocora Valley, start early, follow the marked trail and return before dark.' }, taxiEn],
    },
    fun: {
      pt: [
        { icon: '🌴', title: 'Vale do Cocora', text: 'As palmeiras de cera, árvore nacional, as mais altas do mundo.' },
        { icon: '☕', title: 'Fazendas de café', text: 'Do pé à xícara, com degustação.' },
        { icon: '♨️', title: 'Termas', text: 'Águas termais de Santa Rosa de Cabal para fechar o dia.' },
      ],
      es: [
        { icon: '🌴', title: 'Valle del Cocora', text: 'Las palmas de cera, árbol nacional, las más altas del mundo.' },
        { icon: '☕', title: 'Fincas cafeteras', text: 'Del cultivo a la taza, con degustación.' },
        { icon: '♨️', title: 'Termales', text: 'Aguas termales de Santa Rosa de Cabal para cerrar el día.' },
      ],
      en: [
        { icon: '🌴', title: 'Cocora Valley', text: 'The wax palms, Colombia’s national tree and the tallest palms in the world.' },
        { icon: '☕', title: 'Coffee farms', text: 'From plant to cup, with tasting.' },
        { icon: '♨️', title: 'Hot springs', text: 'The Santa Rosa de Cabal hot springs to end the day.' },
      ],
    },
  },
};
