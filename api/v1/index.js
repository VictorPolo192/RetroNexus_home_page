/* GET /api/v1 → índice de la API */
import { API_VERSION, SITE, json, preflight } from "../_lib/retronexus.js";

export function GET() {
  return json({
    name: "RetroNexus API",
    version: API_VERSION,
    status: "ok",
    authentication: "none",
    docs: `${SITE}/developers`,
    openapi: `${SITE}/openapi.json`,
    mcp: `${SITE}/mcp`,
    endpoints: [
      { method: "GET", path: "/api/v1/communities", description: "Lista de comunidades (filtros platform, q; paginación limit, cursor)." },
      { method: "GET", path: "/api/v1/communities/{id}", description: "Ficha de una comunidad." },
      { method: "POST", path: "/api/v1/spoiler-check", description: "¿Es spoiler este texto para un checkpoint?" },
      { method: "POST", path: "/api/v1/spoiler-check/batch", description: "Hasta 50 comprobaciones de spoiler en una petición." }
    ],
    idempotency: "Las operaciones POST no tienen efectos secundarios y aceptan la cabecera Idempotency-Key.",
    sandbox: "Toda la API es de solo lectura con datos de ejemplo: se puede probar aquí mismo sin riesgo."
  });
}

export const OPTIONS = preflight;
