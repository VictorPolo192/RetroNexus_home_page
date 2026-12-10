# RetroNexus · Home Page

Plataforma de comunidades de videojuegos retro con **escudo anti-spoilers**: cada jugador indica por dónde va
en un juego y se filtran los mensajes e imágenes que revelan lo que aún no ha jugado.

Proyecto de DAW 2 hecho con **React 19 + Vite 6**, sin librerías de UI externas.

## Puesta en marcha

```bash
npm install      # solo la primera vez
npm run dev      # servidor de desarrollo (se abre en el navegador)
npm run build    # versión de producción en /dist (con HTML prerenderizado)
npm run preview  # previsualizar la versión de producción
npm test         # compila y ejecuta todos los tests (node:test, sin dependencias)
npm run test:unit  # solo los tests, sin recompilar
```

## Prerender (HTML completo sin JavaScript)

`npm run build` compila la web, renderiza la página con React en Node (`src/entry-server.jsx`) y mete ese
HTML dentro de `dist/index.html` (`scripts/prerender.js`). En el navegador, React "hidrata" ese HTML.
Así buscadores y agentes de IA leen todo el contenido sin ejecutar JavaScript.

Archivos para agentes y buscadores en `public/`: `llms.txt`, `sitemap.xml`, `robots.txt` y `404.html`.

## Estructura

```
src/
├── main.jsx                 Punto de entrada
├── App.jsx                  Composición de la página
├── styles/global.css        Tokens de diseño, botones, chips, formularios, animaciones
├── context/UIContext.jsx    Estado global: ventanas abiertas, avisos, comunidades unidas
├── hooks/                   useLocalStorage, useInView
├── utils/helpers.js         Búsqueda sin tildes, formato de números, scroll
├── data/                    Contenido de ejemplo (comunidades, demo, actividad, ranking)
└── components/
    ├── Navbar/              Barra de navegación + menú móvil + atajo Ctrl K
    ├── Hero/                Portada con televisor CRT animado
    ├── Communities/         Tarjetas cartucho, filtros y panel lateral de comunidad
    ├── SpoilerShield/       Demo interactiva del escudo anti-spoilers
    ├── HowItWorks/          Mapa de niveles con los tres pasos
    ├── Activity/            Publicaciones, tendencias y jugadores en línea
    ├── HallOfFame/          Ranking semanal con podio y retos
    ├── FinalCta/            Llamada final "Continue?"
    ├── Footer/              Pie de página y modal de normas
    ├── Explore/             Buscador global (Explorar)
    ├── Auth/                Iniciar sesión / Registrarse
    └── ui/                  Componentes reutilizables (Modal, Icon, Avatar, PixelCover...)
```

## Qué es real y qué es demo

Todavía no hay backend, así que:

- **Cuentas:** los formularios validan los datos, pero no se envía ni se guarda nada. La propia interfaz lo indica.
- **Unirse a comunidades, reacciones y retos aceptados:** se guardan solo en el `localStorage` del navegador.
- **Escudo anti-spoilers:** la clasificación se simula con palabras clave (`src/data/shield.js`).
  En la plataforma real la hará un modelo de IA.
- **Cifras, usuarios y publicaciones:** son datos de ejemplo de `src/data/`.

Cuando exista la API, basta con sustituir los ficheros de `src/data/` por llamadas al servidor y conectar
el envío de `AuthModal.jsx`.
