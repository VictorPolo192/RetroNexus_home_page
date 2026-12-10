/* Ranking semanal y retos de ejemplo */
export const LEADERBOARD = {
  communities: [
    { name: "Ocarina of Time", points: 3120, trend: 2 },
    { name: "Pokémon R/A", points: 2980, trend: 0 },
    { name: "Super Metroid", points: 2410, trend: -1 },
    { name: "Mario 64", points: 2240, trend: 1 },
    { name: "Mother 3", points: 1890, trend: -2 },
    { name: "Banjo-Kazooie", points: 1530, trend: 0 }
  ],
  players: [
    { name: "SamusFan94", points: 4210, trend: 0 },
    { name: "Girasol", points: 3870, trend: 3 },
    { name: "NaviNoMolesta", points: 3550, trend: -1 },
    { name: "Entrenadora_Ana", points: 3010, trend: 1 },
    { name: "TripleSalto", points: 2760, trend: -2 },
    { name: "Guga", points: 2390, trend: 0 }
  ]
};

export const QUESTS = [
  { id: "sin-guia", title: "Sin mapa ni guía", desc: "Termina un juego sin consultar guías externas.", points: 300, level: "Difícil", icon: "map" },
  { id: "samaritano", title: "Buen samaritano", desc: "Resuelve las dudas de 5 jugadores atascados.", points: 150, level: "Fácil", icon: "chat" },
  { id: "coleccionista", title: "Coleccionista", desc: "Consigue todos los objetos de un juego.", points: 500, level: "Experto", icon: "star" },
  { id: "fotografo", title: "Fotógrafo prudente", desc: "Comparte 3 capturas marcadas correctamente.", points: 80, level: "Fácil", icon: "shield" },
  { id: "maraton", title: "Maratón retro", desc: "Participa 7 días seguidos en una comunidad.", points: 200, level: "Media", icon: "flame" }
];
