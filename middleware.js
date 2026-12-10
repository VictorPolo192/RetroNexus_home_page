/* Vercel Routing Middleware: negociación de contenido para agentes de IA.
   - Páginas (/, /about, /contact, /privacy, /developers): según la cabecera
     Accept se sirve HTML (sigue su camino normal), Markdown o un 406.
   - /index.md, /about.md…: siempre Markdown (son los rel="alternate").
   - Rutas inexistentes pedidas en Markdown: 404 con cuerpo Markdown.
   La lógica de negociación está en agent/negotiate.js. */
import { MARKDOWN_PAGES, NOT_FOUND_MD } from "./agent/markdown.js";
import { negotiate } from "./agent/negotiate.js";

export const config = {
  // No hace falta pasar por aquí para los archivos de la compilación ni para la API
  matcher: "/((?!assets/|api/).*)"
};

/* Archivos estáticos de /public que siguen su camino normal */
const STATIC_FILES = new Set([
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/favicon.svg",
  "/og-image.png",
  "/pages.css",
  "/openapi.json",
  "/auth.md",
  "/404.html"
]);
/* Rutas que nunca se negocian (MCP y ficheros de descubrimiento) */
const PASSTHROUGH_PREFIXES = ["/mcp", "/.well-known/"];

/* Versiones Markdown publicadas como archivo: /index.md, /about.md… */
export const MARKDOWN_FILES = Object.fromEntries(
  Object.entries(MARKDOWN_PAGES).map(([path, body]) => [path === "/" ? "/index.md" : `${path}.md`, body])
);

const VARY = { Vary: "Accept" };

const markdown = (body, status = 200) =>
  new Response(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      ...VARY,
      "Cache-Control": "public, max-age=0, must-revalidate"
    }
  });

const notAcceptable = () =>
  new Response("406 Not Acceptable. Tipos disponibles: text/html, text/markdown.\n", {
    status: 406,
    headers: { "Content-Type": "text/plain; charset=utf-8", ...VARY }
  });

/** Igual que next() de @vercel/functions: deja pasar la petición */
const next = () => new Response(null, { headers: { "x-middleware-next": "1" } });

/** "/about/", "/about.html" → "/about"; "/index.html" → "/" */
export function normalizePath(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return path.replace(/\.html$/, "").replace(/^\/index$/, "/");
}

export default function middleware(request) {
  const rawPath = new URL(request.url).pathname;
  if (PASSTHROUGH_PREFIXES.some((p) => rawPath === p || rawPath.startsWith(p.endsWith("/") ? p : `${p}/`))) {
    return next();
  }

  if (MARKDOWN_FILES[rawPath]) return markdown(MARKDOWN_FILES[rawPath]);
  if (STATIC_FILES.has(rawPath)) return next();

  const decision = negotiate(request.headers.get("accept"));
  const path = normalizePath(rawPath);

  if (MARKDOWN_PAGES[path]) {
    if (decision === "markdown") return markdown(MARKDOWN_PAGES[path]);
    if (decision === "not-acceptable") return notAcceptable();
    return next(); // HTML (Vary: Accept lo añade vercel.json)
  }

  // Ruta que no existe: 404 en Markdown si el agente lo pide; si no, la página 404 HTML
  if (decision === "markdown") return markdown(NOT_FOUND_MD, 404);
  return next();
}
