/* Datos de la demo del escudo anti-spoilers.
   cp = checkpoint (índice de CHECKPOINTS) del que habla cada mensaje.
   keywords[i] = palabras que, en esta simulación local, sitúan un mensaje en el checkpoint i.
   En la plataforma real esta clasificación la hará la IA. */

export const CHECKPOINTS = ["Inicio", "Primer tramo", "Mitad del viaje", "Recta final", "Créditos vistos"];

export const SHIELD_GAMES = {
  "super-metroid": {
    messages: [
      { user: "Marta", text: "La música del planeta al aterrizar es una pasada. ¡Qué ambiente!", cp: 0 },
      { user: "Pablo", text: "¿Alguna pista para encontrar los primeros misiles? Sin decirme dónde, porfa.", cp: 0 },
      { user: "Dani", text: "Las súper bombas abren un pasaje escondido cerca del ascensor rosa.", cp: 1 },
      { user: "Sara", text: "Con el traje Varia, Norfair deja de quemar. Cambia el juego por completo.", cp: 2 },
      { user: "Héctor", text: "El jefe del pantano de Maridia me ha tenido una hora atascado.", cp: 3 },
      { user: "Lucía", text: "Lo que pasa justo antes de la huida final me dejó sin palabras.", cp: 4 },
      { user: "Iván", text: "Mi captura del último combate.", cp: 4, image: true }
    ],
    keywords: [
      [],
      ["brinstar", "super bomba", "kraid", "ascensor rosa"],
      ["norfair", "varia", "speed booster", "crocomire"],
      ["maridia", "draygon", "ridley", "pantano"],
      ["tourian", "mother brain", "huida", "final", "creditos", "ultimo combate"]
    ]
  },
  "zelda-oot": {
    messages: [
      { user: "Nerea", text: "Acabo de salir del bosque y el campo de Hyrule es enorme.", cp: 0 },
      { user: "Álex", text: "¿Qué escudo compráis primero? Voy justo de rupias.", cp: 0 },
      { user: "Hugo", text: "En el rancho aprendes una melodía que luego viene genial.", cp: 1 },
      { user: "Clara", text: "Lo de despertar años después me voló la cabeza.", cp: 2 },
      { user: "Leo", text: "El templo del agua es una tortura, pero merece la pena.", cp: 3 },
      { user: "Irene", text: "La pelea final bajo la lluvia es de lo mejor de la saga.", cp: 4 },
      { user: "Óscar", text: "Captura de la última escena.", cp: 4, image: true }
    ],
    keywords: [
      [],
      ["rancho", "lon lon", "dodongo", "jabu", "epona"],
      ["anos despues", "siete anos", "espada maestra", "adulto", "sheik"],
      ["templo del agua", "templo de las sombras", "templo del espiritu"],
      ["ganon", "pelea final", "batalla final", "creditos", "final", "ultima escena"]
    ]
  },
  "pokemon-rb": {
    messages: [
      { user: "Rubén", text: "Me quedé con el inicial de planta y el primer gimnasio fue un paseo.", cp: 0 },
      { user: "Marina", text: "¿Dónde compro más Poké Balls al principio?", cp: 0 },
      { user: "Inés", text: "En la cueva de la montaña te toca elegir entre dos fósiles.", cp: 1 },
      { user: "Teo", text: "La torre del pueblo Lavanda me dio miedo de verdad.", cp: 2 },
      { user: "Vera", text: "El edificio de Azafrán es un laberinto de teletransportes.", cp: 3 },
      { user: "Noa", text: "No me esperaba para nada quién era el campeón.", cp: 4 },
      { user: "Gael", text: "Mi equipo en el Salón de la Fama.", cp: 4, image: true }
    ],
    keywords: [
      [],
      ["monte moon", "mt. moon", "fosil", "misty", "ss anne", "segundo gimnasio"],
      ["lavanda", "torre pokemon", "snorlax", "pokeflauta"],
      ["azafran", "silph", "koga", "safari", "sabrina"],
      ["campeon", "liga", "alto mando", "salon de la fama", "mewtwo", "final"]
    ]
  }
};
