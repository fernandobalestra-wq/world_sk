export type Spot = {
  id: string;
  name: string;
  kind: string;
  area: string;
  address: string;
  rating: number;
  reviews: number;
  distance: string;
  surface: string;
  extra: string;
  image: string;
  categories: string[];
  pin: { x: number; y: number };
  trending: boolean;
};

export const CATEGORIES = ['Todas', 'Street', 'Bowl', 'Mini Ramp', 'Plaza'];

export const ACTIVE_COUNT: Record<string, number> = {
  Todas: 18,
  Street: 9,
  Bowl: 4,
  'Mini Ramp': 2,
  Plaza: 3,
};

export const spots: Spot[] = [
  {
    id: 'pista-do-o',
    name: 'Pista do Ó',
    kind: 'Bowl & Street',
    area: 'Freguesia do Ó',
    address: 'Av. Inajar de Souza • Freguesia do Ó, SP',
    rating: 4.9,
    reviews: 512,
    distance: '1.2 km',
    surface: 'Concreto liso',
    extra: 'Iluminada',
    image:
      'https://assets.genvibe.app/figma/a15536792cae710f26f6683eed0ed7db71462634faf476da1d0cc96908d70816.jpg',
    categories: ['Bowl', 'Street'],
    pin: { x: 48, y: 230 },
    trending: false,
  },
  {
    id: 'praca-roosevelt',
    name: 'Praça Roosevelt',
    kind: 'Street & Ledges',
    area: 'Centro',
    address: 'Praça Franklin Roosevelt • Consolação, SP',
    rating: 4.8,
    reviews: 340,
    distance: '3.8 km',
    surface: 'Granito polido',
    extra: 'Movimentada',
    image:
      'https://assets.genvibe.app/figma/43e821aa564c332c758a5f9c84864e10ff9d381b574358a7effb4a08e1158dd6.jpg',
    categories: ['Street', 'Plaza'],
    pin: { x: 77, y: 150 },
    trending: true,
  },
  {
    id: 'chacara-jockey',
    name: 'Chácara Jockey',
    kind: 'Bowl & Plaza',
    area: 'Butantã',
    address: 'Av. Waldemar Ferreira • Butantã, SP',
    rating: 4.7,
    reviews: 198,
    distance: '5.4 km',
    surface: 'Concreto',
    extra: 'Iluminada',
    image:
      'https://assets.genvibe.app/figma/9ece665f7450d34bdafd618dc342fef66133a912b10606ac9626f32337f815ba.jpg',
    categories: ['Bowl', 'Plaza'],
    pin: { x: 20, y: 175 },
    trending: true,
  },
];
