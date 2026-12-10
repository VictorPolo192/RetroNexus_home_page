/* Actividad de ejemplo de las comunidades */
export const POSTS = [
  {
    id: "p1", community: "pokemon-rb", user: "Entrenadora_Ana", time: "hace 3 min", type: "Intercambio",
    text: "Tengo varios Pidgey repetidos y busco un Abra. ¿Alguien conecta el cable este finde?",
    likes: 18, gg: 4, replies: 7
  },
  {
    id: "p2", community: "super-metroid", user: "SamusFan94", time: "hace 9 min", type: "Speedrun",
    text: "¡He bajado de 1:45! El chat me ayudó a pulir dos saltos. Os debo una.",
    likes: 64, gg: 31, replies: 15
  },
  {
    id: "p3", community: "mother3", user: "Girasol", time: "hace 16 min", type: "Debate",
    spoiler: "Capítulo 7",
    text: "Lo del capítulo 7 me ha roto. Esa escena en el tren, con la música de fondo...",
    likes: 41, gg: 2, replies: 23
  },
  {
    id: "p4", community: "zelda-oot", user: "NaviNoMolesta", time: "hace 22 min", type: "Pregunta",
    text: "¿Qué máscara de la tienda del pueblo os gusta más? Yo no supero la del conejo.",
    likes: 27, gg: 1, replies: 12
  },
  {
    id: "p5", community: "mario64", user: "TripleSalto", time: "hace 41 min", type: "Ayuda",
    text: "Me faltan 4 estrellas para las 120. Solo pistas, ¡nada de vídeos!",
    likes: 19, gg: 3, replies: 9
  },
  {
    id: "p6", community: "banjo", user: "Guga", time: "hace 1 h", type: "Guía", image: true,
    text: "Mapa de notas del pantano dibujado a mano. Sin jefes, sin sorpresas.",
    likes: 52, gg: 17, replies: 6
  }
];

export const TRENDING = [
  { tag: "#SinGuía", community: "zelda-oot", posts: 142 },
  { tag: "#Nuzlocke", community: "pokemon-rb", posts: 118 },
  { tag: "#Speedrun", community: "super-metroid", posts: 96 },
  { tag: "#120Estrellas", community: "mario64", posts: 71 }
];

export const PLAYING_NOW = [
  { user: "SamusFan94", community: "super-metroid" },
  { user: "Girasol", community: "mother3" },
  { user: "NaviNoMolesta", community: "zelda-oot" },
  { user: "TripleSalto", community: "mario64" },
  { user: "Entrenadora_Ana", community: "pokemon-rb" }
];
