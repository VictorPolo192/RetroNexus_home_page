# RetroNexus · Home Page

Plataforma de comunidades de videojuegos retro con **escudo anti-spoilers**: cada jugador indica por dónde va
en un juego y se filtran los mensajes e imágenes que revelan lo que aún no ha jugado.

Proyecto de DAW 2 hecho con **React 19 + Vite 6**, sin librerías de UI externas, desplegado en **Vercel**.

- Web: https://web-prin.vercel.app
- API y MCP: https://web-prin.vercel.app/developers

## Puesta en marcha

```bash
npm install        # solo la primera vez
npm run dev        # servidor de desarrollo (se abre en el navegador)
npm run build      # versión de producción en /dist (con HTML prerenderizado)
npm run preview    # previsualizar la versión de producción
npm test           # compila y ejecuta todos los tests (node:test, sin dependencias)
npm run test:unit  # solo los tests, sin recompilar
```

Cada `git push` a `main` despliega automáticamente en Vercel.

## Estructura

```
src/                         Web (React)
├── main.jsx                 Punto de entrada (hidrata el HTML prerenderizado)
├── entry-server.jsx         Render en Node para el prerender
├── App.jsx                  Composición de la página
├── styles/global.css        Tokens de diseño, botones, chips, formularios, animaciones
├── context/UIContext.jsx    Estado global: ventanas abiertas, avisos, comunidades unidas
├── hooks/                   useLocalStorage, useInView, useWebMCP
├── utils/helpers.js         Búsqueda sin tildes, formato de números, scroll
├── data/                    Contenido de ejemplo (comunidades, demo, actividad, ranking)
└── components/              Navbar, Hero, Communities, SpoilerShield, HowItWorks, Activity,
                             HallOfFame, FinalCta, Footer, Explore, Auth y ui/ (reutilizables)

api/                         Funciones de Vercel (API pública y MCP)
├── _lib/retronexus.js       Lógica compartida y respuestas JSON / problem+json
├── v1/                      index, communities, community, spoiler-check, spoiler-check-batch
├── mcp.js                   Servidor MCP (Streamable HTTP) publicado en /mcp
└── not-found.js             404 en JSON para rutas de /api que no existen

agent/                       Contenido para agentes de IA
├── markdown.js              Versiones Markdown de las páginas
└── negotiate.js             Negociación HTML / Markdown según la cabecera Accept

middleware.js                Vercel Routing Middleware: Markdown, 406 y 404 en Markdown
scripts/prerender.js         Inserta el HTML renderizado en dist/index.html
public/                      Páginas estáticas y ficheros de descubrimiento (ver abajo)
tests/                       Tests con node:test
vercel.json                  Reescrituras (/mcp, /api) y cabeceras (Vary, Link, tipos MIME)
```

## Preparada para agentes de IA

- **HTML completo sin JavaScript:** `npm run build` renderiza la página con React en Node y mete ese HTML en
  `dist/index.html`; en el navegador React lo hidrata.
- **Negociación de Markdown:** `/`, `/about`, `/contact`, `/privacy` y `/developers` responden en Markdown con
  `Accept: text/markdown` (respetando los valores q), en HTML para navegadores y con 406 para tipos no
  soportados. Versiones fijas en `/index.md`, `/about.md`… Rutas inexistentes: 404 en HTML o en Markdown.
- **API REST pública** (solo lectura, sin autenticación): comunidades con paginación por cursor, comprobación
  de spoilers individual y por lotes, `Idempotency-Key` y errores RFC 9457. Especificación en `/openapi.json`.
- **Servidor MCP** en `/mcp`: herramientas `list_communities`, `get_community`, `check_spoiler`,
  `check_spoiler_batch`, `get_doc` y `search_docs`, y la documentación como recursos.
- **WebMCP** en la portada: formulario declarativo y herramientas en `navigator.modelContext`.
- **Ficheros de descubrimiento** en `public/`: `llms.txt`, `sitemap.xml`, `robots.txt`, `auth.md`,
  `openapi.json` y `.well-known/` (`api-catalog`, `ard.json`, `mcp.json`, `mcp/server-card.json`,
  `agent-skills/index.json`).
- **Datos estructurados** JSON-LD: WebSite, Organization, ItemList, WebAPI y WebApplication.
- **Páginas de confianza:** `/about`, `/contact`, `/privacy` y `/developers`.

## Qué es real y qué es demo

Todavía no hay backend de usuarios, así que:

- **Cuentas:** los formularios validan los datos, pero no se envía ni se guarda nada. La propia interfaz lo indica.
- **Unirse a comunidades, reacciones y retos aceptados:** se guardan solo en el `localStorage` del navegador.
- **Escudo anti-spoilers:** la clasificación se simula con palabras clave (`src/data/shield.js`), tanto en la
  web como en la API. En la plataforma final la hará un modelo de IA.
- **Cifras, usuarios y publicaciones:** son datos de ejemplo de `src/data/`, los mismos que sirve la API.

Cuando exista el backend, basta con sustituir los ficheros de `src/data/` por la base de datos y conectar el
envío de `AuthModal.jsx`.
