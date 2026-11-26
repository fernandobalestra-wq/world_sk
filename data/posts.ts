export type Post = {
  id: string;
  author: string;
  avatar: string;
  online?: boolean;
  time: string;
  media: string;
  ratio: number;
  video?: boolean;
  spot: string;
  spotIcon: 'pin' | 'compass';
  trick?: string;
  badge?: string;
  menu?: boolean;
  tags?: string[];
  warning?: string;
  text: string;
  likes: number;
  comments: number;
  following: boolean;
  liked?: boolean;
  spotId?: string;
  spotSaved?: boolean;
};

export const posts: Post[] = [
  {
    id: 'p1',
    author: 'Thiago "Drop" Luz',
    avatar:
      'https://assets.genvibe.app/figma/a59a828629c8bf36a06d22091d8e5ed303a8e6c517be2c1ab5d3bafd9a4d7f95.jpg',
    online: true,
    time: 'há 18 min',
    media:
      'https://assets.genvibe.app/figma/ba5780e958f7aa8a7f76bb59b6589f2cc041d3b93d72e5d5b513bf5f3eb107c8.jpg',
    ratio: 350 / 438,
    video: true,
    spot: 'Pista do Chuvisco',
    spotIcon: 'pin',
    trick: 'Kickflip',
    menu: true,
    text: 'O piso tá um espelho hoje à noite! Segunda tentativa do kickflip descendo o gap de quatro degraus encaixada. Somente agradece o rolê. 🛹⚡',
    likes: 148,
    comments: 24,
    following: false,
  },
  {
    id: 'p2',
    author: 'Marina "SkateHub"',
    avatar:
      'https://assets.genvibe.app/figma/e1b1a2c1b139c7807f5c692002480b073c0de52852907eb51b9c4f293ac71611.jpg',
    time: 'há 1h • Novo Spot',
    media:
      'https://assets.genvibe.app/figma/5cfd040d8ab40c7f8ab7255430586a84d0900ee2d5da394e1dbe07d566e8fffc.jpg',
    ratio: 350 / 219,
    spot: 'Corrimão da Paulista (Ibirapuera Park Sul)',
    spotIcon: 'compass',
    badge: 'Descoberta',
    tags: ['Corrimão Redondo', 'Mármore Liso'],
    warning: 'Sem Guarda',
    text: 'Acabou de liberar! Corrimão redondo em descida suave de 6 degraus com saída limpa pro asfalto. Ninguém embaçou até agora, pico perfeito pra sessão noturna.',
    likes: 92,
    comments: 11,
    following: true,
  },
];

export const drops: { id: string; uri: string; video: boolean }[] = [
  ['abb7684a88fe95e0e629fd0d0549f8ddd153af9d7d1ce02d4835f70c8b0feec0', true],
  ['2cac41c5012d834110e19289d263a83f8e5134c96df6f093b025fb88b65082e0', false],
  ['60b81f606e1fcde24c90c4a2215111ec53c7c161e1fbae2ccd632d08a61821f8', true],
  ['a4a2e52bbaf42dee98ce1b035199601f16935b6e3ffe9e96958611aa0719c229', false],
  ['321cd86af880b9d0377881b4da99ae280dd8d7d9a0d2bc3f5cb66cfd34f71ca8', true],
  ['34f48c8a1e989f595d629b3ab608c2a7b9bd29a89b95421e3a3587cf7f51b8a3', false],
  ['876091eacf64f127366fee14ba22aaf66bc62253768a6cb64c3f4f81e45c99dc', false],
  ['fdd4b2c3112b736b165d04da2c449c0ba2e85ff1ad6547240023c37206a16b3b', true],
  ['6e847708a9a76d03474b8209fae566aec63fd7d122d531b74b9652c44eec62b3', false],
].map(([hash, video], i) => ({
  id: `d${i + 1}`,
  uri: `https://assets.genvibe.app/figma/${hash}.jpg`,
  video: video as boolean,
}));
