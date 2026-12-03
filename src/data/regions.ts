import { langPrefix, type Lang } from '../i18n/ui';

export type RegionId = 'caribe' | 'medellin' | 'eixo-cafeeiro' | 'bogota' | 'cali' | 'colombia';
export type CityId = 'san-andres' | 'cartagena' | 'santa-marta' | 'pereira' | 'salento';

type L<T> = Record<Lang, T>;

export interface City {
  id: CityId;
  region: RegionId;
  slug: L<string>;
  name: string;
  intro: L<string>;
  image?: string;
  /** termo de busca usado nos links de afiliado */
  searchTerm: string;
  civitatisSlug?: string;
}

export interface Region {
  id: RegionId;
  slug: L<string>;
  name: L<string>;
  /** frase curta para cards */
  tagline: L<string>;
  intro: L<string>;
  places: string;
  image?: string;
  accent: string;
  searchTerm: string;
  civitatisSlug?: string;
  /** aparece no menu e na grade de regiões da home */
  isHub: boolean;
}

export const regions: Region[] = [
  {
    id: 'caribe',
    slug: { pt: 'caribe', es: 'caribe', en: 'caribbean' },
    name: { pt: 'Caribe & Costa', es: 'Caribe y Costa', en: 'Caribbean & Coast' },
    tagline: {
      pt: 'San Andrés, Cartagena, Santa Marta e Tayrona',
      es: 'San Andrés, Cartagena, Santa Marta y Tayrona',
      en: 'San Andrés, Cartagena, Santa Marta and Tayrona',
    },
    intro: {
      pt: 'O mar de sete cores de San Andrés, a cidade murada de Cartagena e as praias selvagens do Tayrona. Foi aqui que o Guia San Andrés nasceu, e é aqui que está a maior parte dos nossos guias: como chegar, onde ficar, quanto custa e o que não perder.',
      es: 'El mar de siete colores de San Andrés, la ciudad amurallada de Cartagena y las playas salvajes del Tayrona. Aquí nació la Guía San Andrés y aquí está la mayoría de nuestras guías: cómo llegar, dónde quedarse, cuánto cuesta y qué no perderse.',
      en: 'The seven-colored sea of San Andrés, the walled city of Cartagena and the wild beaches of Tayrona. This is where Guia San Andrés was born, and where most of our guides are: how to get there, where to stay, what it costs and what not to miss.',
    },
    places: 'San Andrés · Providencia · Cartagena · Santa Marta · Tayrona',
    image: '/images/blog/2021-06-praia-de-manzanillo.jpg',
    accent: '#0e7490',
    searchTerm: 'San Andres, Colombia',
    civitatisSlug: 'san-andres',
    isHub: true,
  },
  {
    id: 'medellin',
    slug: { pt: 'medellin', es: 'medellin', en: 'medellin' },
    name: { pt: 'Medellín', es: 'Medellín', en: 'Medellín' },
    tagline: { pt: 'Comuna 13, Guatapé e a cidade da eterna primavera', es: 'Comuna 13, Guatapé y la ciudad de la eterna primavera', en: 'Comuna 13, Guatapé and the city of eternal spring' },
    intro: {
      pt: 'Clima de primavera o ano todo, metrô com teleférico, Comuna 13 e bate-voltas para Guatapé. Medellín é a cidade onde passamos boa parte do ano, e onde fazemos passeios com guia em português.',
      es: 'Clima primaveral todo el año, metro con cable aéreo, Comuna 13 y paseos de un día a Guatapé. Medellín es la ciudad donde pasamos buena parte del año y donde hacemos tours guiados.',
      en: 'Spring weather all year, a metro with cable cars, Comuna 13 and day trips to Guatapé. Medellín is where we spend a good part of the year, and where we run guided tours.',
    },
    places: 'Medellín · Guatapé · Santa Fe de Antioquia · Jardín',
    image: '/images/blog/2023-01-medellin-colombia.jpg',
    accent: '#15803d',
    searchTerm: 'Medellin, Colombia',
    civitatisSlug: 'medellin',
    isHub: true,
  },
  {
    id: 'eixo-cafeeiro',
    slug: { pt: 'eixo-cafeeiro', es: 'eje-cafetero', en: 'coffee-region' },
    name: { pt: 'Eixo Cafeeiro', es: 'Eje Cafetero', en: 'Coffee Region' },
    tagline: { pt: 'Salento, Vale do Cocora e fazendas de café', es: 'Salento, Valle del Cocora y fincas cafeteras', en: 'Salento, Cocora Valley and coffee farms' },
    intro: {
      pt: 'Montanhas verdes, palmeiras de cera de até 60 metros no Vale do Cocora, vilarejos coloridos como Salento e Filandia e fazendas onde você acompanha o café do pé à xícara. A Paisagem Cultural Cafeeira é Patrimônio Mundial da UNESCO.',
      es: 'Montañas verdes, palmas de cera de hasta 60 metros en el Valle del Cocora, pueblos coloridos como Salento y Filandia y fincas donde sigues el café del cultivo a la taza. El Paisaje Cultural Cafetero es Patrimonio Mundial de la UNESCO.',
      en: 'Green mountains, wax palms up to 60 meters tall in the Cocora Valley, colorful villages like Salento and Filandia, and farms where you follow coffee from plant to cup. The Coffee Cultural Landscape is a UNESCO World Heritage Site.',
    },
    places: 'Pereira · Salento · Valle del Cocora · Filandia',
    accent: '#a16207',
    searchTerm: 'Salento, Quindio, Colombia',
    civitatisSlug: 'salento',
    isHub: true,
  },
  {
    id: 'bogota',
    slug: { pt: 'bogota', es: 'bogota', en: 'bogota' },
    name: { pt: 'Bogotá', es: 'Bogotá', en: 'Bogotá' },
    tagline: { pt: 'La Candelaria, Monserrate e bate-voltas', es: 'La Candelaria, Monserrate y paseos de un día', en: 'La Candelaria, Monserrate and day trips' },
    intro: {
      pt: 'A capital a 2.600 metros de altitude: o centro histórico de La Candelaria, o Museu do Ouro, a vista de Monserrate e uma das cenas gastronômicas mais interessantes da América Latina. Perto dali, a Catedral de Sal de Zipaquirá e a colonial Villa de Leyva.',
      es: 'La capital a 2.600 metros de altura: el centro histórico de La Candelaria, el Museo del Oro, la vista desde Monserrate y una de las escenas gastronómicas más interesantes de América Latina. Cerca, la Catedral de Sal de Zipaquirá y la colonial Villa de Leyva.',
      en: 'The capital at 2,600 meters: the historic center of La Candelaria, the Gold Museum, the view from Monserrate and one of the most interesting food scenes in Latin America. Nearby are the Salt Cathedral of Zipaquirá and colonial Villa de Leyva.',
    },
    places: 'Bogotá · Zipaquirá · Villa de Leyva',
    image: '/images/blog/2023-06-villa-de-leyva.jpg',
    accent: '#b91c1c',
    searchTerm: 'Bogota, Colombia',
    civitatisSlug: 'bogota',
    isHub: true,
  },
  {
    id: 'cali',
    slug: { pt: 'cali', es: 'cali', en: 'cali' },
    name: { pt: 'Cali', es: 'Cali', en: 'Cali' },
    tagline: { pt: 'Capital da salsa e porta do Pacífico', es: 'Capital de la salsa y puerta del Pacífico', en: 'Salsa capital and gateway to the Pacific' },
    intro: {
      pt: 'A capital mundial da salsa: aulas de dança, salsotecas, o bairro boêmio de San Antonio e a cultura afro do Pacífico colombiano, que aparece na música e na comida.',
      es: 'La capital mundial de la salsa: clases de baile, salsotecas, el barrio bohemio de San Antonio y la cultura afro del Pacífico colombiano, presente en la música y en la comida.',
      en: 'The world capital of salsa: dance classes, salsa clubs, the bohemian San Antonio neighborhood and the Afro-Colombian culture of the Pacific coast, which shows up in the music and the food.',
    },
    places: 'Cali · San Antonio · San Cipriano',
    accent: '#c2410c',
    searchTerm: 'Cali, Colombia',
    civitatisSlug: 'cali',
    isHub: true,
  },
  {
    id: 'colombia',
    slug: { pt: 'dicas-colombia', es: 'consejos-colombia', en: 'colombia-tips' },
    name: { pt: 'Dicas da Colômbia', es: 'Consejos de Colombia', en: 'Colombia Tips' },
    tagline: { pt: 'Documentos, moeda, idioma e o que levar', es: 'Documentos, moneda, idioma y qué llevar', en: 'Documents, currency, language and what to pack' },
    intro: {
      pt: 'O básico para qualquer roteiro: documentos para entrar no país, moeda e câmbio, idioma, comidas típicas e o que vale a pena comprar.',
      es: 'Lo básico para cualquier ruta: documentos para entrar al país, moneda y cambio, idioma, comidas típicas y qué vale la pena comprar.',
      en: 'The basics for any itinerary: documents to enter the country, currency and exchange, language, typical food and what is worth buying.',
    },
    places: 'Documentos · Moeda · Idioma · Comida',
    image: '/images/blog/2021-01-7-cidades-para-visitar-na-colombia.jpg',
    accent: '#1d4ed8',
    searchTerm: 'Colombia',
    isHub: false,
  },
];

export const cities: City[] = [
  {
    id: 'san-andres',
    region: 'caribe',
    slug: { pt: 'san-andres', es: 'san-andres', en: 'san-andres' },
    name: 'San Andrés',
    intro: {
      pt: 'Ilha colombiana no meio do Caribe, mais perto da Nicarágua do que do continente. Mar de sete cores, cayos de areia branca, mergulho barato e cultura raizal com idioma próprio. Reunimos aqui tudo o que escrevemos sobre a ilha e sobre Providencia.',
      es: 'Isla colombiana en medio del Caribe, más cerca de Nicaragua que del continente. Mar de siete colores, cayos de arena blanca, buceo económico y una cultura raizal con idioma propio. Aquí reunimos todo lo que escribimos sobre la isla y sobre Providencia.',
      en: 'A Colombian island in the middle of the Caribbean, closer to Nicaragua than to the mainland. A seven-colored sea, white-sand cays, cheap diving and a Raizal culture with its own language. Here we gather everything we have written about the island and about Providencia.',
    },
    image: '/images/blog/2020-04-onde-fica-san-andres-mar-de-7-cores-1.jpg',
    searchTerm: 'San Andres, Colombia',
    civitatisSlug: 'san-andres',
  },
  {
    id: 'cartagena',
    region: 'caribe',
    slug: { pt: 'cartagena', es: 'cartagena', en: 'cartagena' },
    name: 'Cartagena',
    intro: {
      pt: 'A cidade murada, Patrimônio da UNESCO, com sacadas floridas, o Castelo de San Felipe, a arte de rua de Getsemaní e as Ilhas do Rosário a uma lancha de distância.',
      es: 'La ciudad amurallada, Patrimonio de la UNESCO, con balcones floridos, el Castillo de San Felipe, el arte urbano de Getsemaní y las Islas del Rosario a una lancha de distancia.',
      en: 'The walled city, a UNESCO World Heritage Site, with flower-covered balconies, the San Felipe Castle, the street art of Getsemaní and the Rosario Islands a boat ride away.',
    },
    image: '/images/blog/2023-06-torre-do-relogio-cartagena.jpg',
    searchTerm: 'Cartagena, Colombia',
    civitatisSlug: 'cartagena-de-indias',
  },
  {
    id: 'santa-marta',
    region: 'caribe',
    slug: { pt: 'santa-marta', es: 'santa-marta', en: 'santa-marta' },
    name: 'Santa Marta e Tayrona',
    intro: {
      pt: 'A cidade mais antiga da Colômbia é a base para o Parque Nacional Tayrona, Minca e a trilha da Cidade Perdida. Nossos guias desta região estão em produção.',
      es: 'La ciudad más antigua de Colombia es la base para el Parque Nacional Tayrona, Minca y el trek a Ciudad Perdida. Nuestras guías de esta región están en preparación.',
      en: 'The oldest city in Colombia is the base for Tayrona National Park, Minca and the Lost City trek. Our guides for this area are in the works.',
    },
    searchTerm: 'Santa Marta, Colombia',
    civitatisSlug: 'santa-marta',
  },
  {
    id: 'pereira',
    region: 'eixo-cafeeiro',
    slug: { pt: 'pereira', es: 'pereira', en: 'pereira' },
    name: 'Pereira',
    intro: {
      pt: 'Porta de entrada aérea do Eixo Cafeeiro, com termas de Santa Rosa de Cabal a meia hora e conexões rápidas para Salento e Filandia. Guias em produção.',
      es: 'Puerta de entrada aérea del Eje Cafetero, con los termales de Santa Rosa de Cabal a media hora y conexiones rápidas a Salento y Filandia. Guías en preparación.',
      en: 'The main airport gateway to the Coffee Region, with the Santa Rosa de Cabal hot springs half an hour away and quick connections to Salento and Filandia. Guides in the works.',
    },
    searchTerm: 'Pereira, Colombia',
    civitatisSlug: 'pereira',
  },
  {
    id: 'salento',
    region: 'eixo-cafeeiro',
    slug: { pt: 'salento', es: 'salento', en: 'salento' },
    name: 'Salento',
    intro: {
      pt: 'Vilarejo de casas coloridas e ponto de partida para o Vale do Cocora e as fazendas de café da região. Guias em produção.',
      es: 'Pueblo de casas coloridas y punto de partida hacia el Valle del Cocora y las fincas cafeteras de la región. Guías en preparación.',
      en: 'A village of colorful houses and the starting point for the Cocora Valley and the coffee farms of the region. Guides in the works.',
    },
    searchTerm: 'Salento, Quindio, Colombia',
    civitatisSlug: 'salento',
  },
];

export const hubRegions = regions.filter((r) => r.isHub);
export const getRegion = (id: RegionId) => regions.find((r) => r.id === id)!;
export const getCity = (id: CityId) => cities.find((c) => c.id === id)!;
export const citiesOf = (region: RegionId) => cities.filter((c) => c.region === region);

export const regionPath = (lang: Lang, id: RegionId) => {
  const slug = getRegion(id).slug[lang];
  return `${langPrefix[lang]}/${slug}/`;
};
export const cityPath = (lang: Lang, id: CityId) => {
  const city = getCity(id);
  return `${regionPath(lang, city.region)}${city.slug[lang]}/`;
};
