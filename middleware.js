/* Vercel Routing Middleware: negociación de contenido para agentes de IA.
   - Si la petición pide "Accept: text/markdown", las páginas principales
     responden en Markdown y las rutas inexistentes con un 404 en Markdown.
   - El resto de peticiones (navegadores) siguen su camino normal. */
import { MARKDOWN_PAGES, NOT_FOUND_MD } from "./agent/markdown.js";

export const config = {
  // No hace falta pasar por aquí para los archivos de la compilación ni para la API
  matcher: "/((?!assets/|api/).*)"
};

/* Archivos estáticos que existen en /public y no deben dar 404 */
const STATIC_FILES = new Set([
  "/llms.txt",
  "/robots.txt",
  "/sitemap.xml",
  "/favicon.svg",
  "/og-image.png",
  "/pages.css",
  "/openapi.json",
  "/auth.md"
]);
/* Rutas que nunca se convierten a Markdown (API, MCP y descubrimiento) */
const PASSTHROUGH_PREFIXES = ["/mcp", "/.well-known/"];

const markdown = (body, status = 200) =>
  new Response(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      "Cache-Control": "public, max-age=0, must-revalidate"
    }
  });

/** Igual que next() de @vercel/functions: deja pasar la petición */
const next = () => new Response(null, { headers: { "x-middleware-next": "1" } });

export function wantsMarkdown(accept = "") {
  return /\btext\/markdown\b/i.test(accept);
}

export default function middleware(request) {
  if (!wantsMarkdown(request.headers.get("accept") ?? "")) return next();

  const rawPath = new URL(request.url).pathname;
  if (PASSTHROUGH_PREFIXES.some((p) => rawPath === p || rawPath.startsWith(p.endsWith("/") ? p : `${p}/`))) return next();

  let path = rawPath.replace(/\/+$/, "") || "/";
  path = path.replace(/\.html$/, "").replace(/^\/index$/, "/");

  if (MARKDOWN_PAGES[path]) return markdown(MARKDOWN_PAGES[path]);
  if (STATIC_FILES.has(path)) return next();
  return markdown(NOT_FOUND_MD, 404);
}
