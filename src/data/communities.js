/* Comunidades de ejemplo. Contenido local: todavía no hay API. */
export const COMMUNITIES = [
  {
    id: "zelda-oot",
    name: "The Legend of Zelda: Ocarina of Time",
    short: "Ocarina of Time",
    platform: "Nintendo 64",
    year: 1998,
    genre: "Aventura",
    members: 18240,
    online: 532,
    accent: "#4ee39a",
    blurb: "Mazmorras, melodías y teorías sobre Hyrule. El punto de encuentro de quien empieza su primer viaje y de quien va por la enésima partida.",
    topics: ["¿Qué mazmorra os costó más?", "Rutas para conseguir todas las botellas", "Fan art de la semana"],
    hasDemo: true
  },
  {
    id: "pokemon-rb",
    name: "Pokémon Rojo y Azul",
    short: "Pokémon R/A",
    platform: "Game Boy",
    year: 1996,
    genre: "RPG",
    members: 21480,
    online: 688,
    accent: "#ff4f64",
    blurb: "Intercambios, equipos y estrategias para los 151 originales. Encuentra con quién completar la Pokédex sin que te destripen la Liga.",
    topics: ["Mercadillo de intercambios", "Tu equipo con un solo tipo", "Retos Nuzlocke para novatos"],
    hasDemo: true
  },
  {
    id: "super-metroid",
    name: "Super Metroid",
    short: "Super Metroid",
    platform: "Super Nintendo",
    year: 1994,
    genre: "Acción y exploración",
    members: 11390,
    online: 274,
    accent: "#8b7bff",
    blurb: "Secretos, rutas alternativas y speedruns. Pregunta por un objeto escondido y recibirás pistas, no la solución.",
    topics: ["Pistas sin spoilers para el 100 %", "Técnicas de wall jump", "Tiempos de la semana"],
    hasDemo: true
  },
  {
    id: "banjo",
    name: "Banjo-Kazooie",
    short: "Banjo-Kazooie",
    platform: "Nintendo 64",
    year: 1998,
    genre: "Plataformas",
    members: 7820,
    online: 146,
    accent: "#ffcc33",
    blurb: "Notas, piezas de puzle y el humor más gamberro de los 90. Comparte tus mapas y presume de tu partida al 100 %.",
    topics: ["Mapas de notas hechos a mano", "Mundo favorito", "Curiosidades del desarrollo"],
    hasDemo: false
  },
  {
    id: "mario64",
    name: "Super Mario 64",
    short: "Mario 64",
    platform: "Nintendo 64",
    year: 1996,
    genre: "Plataformas",
    members: 16950,
    online: 471,
    accent: "#5ab8ff",
    blurb: "Estrellas, cuadros mágicos y el castillo más famoso de los 90. Rutas de 120 estrellas, trucos de movimiento y mucha nostalgia.",
    topics: ["Estrellas que más se resisten", "Retos sin saltos", "Recuerdos de vuestra primera N64"],
    hasDemo: false
  },
  {
    id: "mother3",
    name: "Mother 3",
    short: "Mother 3",
    platform: "Game Boy Advance",
    year: 2006,
    genre: "RPG",
    members: 8960,
    online: 203,
    accent: "#ff8bd1",
    blurb: "Una historia contada por capítulos que merece vivirse sin avisos. La comunidad más cuidadosa con los spoilers.",
    topics: ["Club de lectura: un capítulo por semana", "Banda sonora favorita", "Primeras impresiones"],
    hasDemo: false
  }
];

export const PLATFORMS = ["Todas", ...new Set(COMMUNITIES.map((c) => c.platform))];
export const GENRES = ["Todos", ...new Set(COMMUNITIES.map((c) => c.genre))];

export const getCommunity = (id) => COMMUNITIES.find((c) => c.id === id);
