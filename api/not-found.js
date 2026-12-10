/* Cualquier ruta de /api que no exista llega aquí por la reescritura de vercel.json:
   error 404 en JSON (RFC 9457), nunca una página HTML. */
import { problem, preflight } from "./_lib/retronexus.js";

const notFound = (request) =>
  problem(404, "endpoint_not_found", `No existe el endpoint ${new URL(request.url).pathname}. Consulta /openapi.json.`);

export const GET = notFound;
export const POST = notFound;
export const PUT = notFound;
export const PATCH = notFound;
export const DELETE = notFound;
export const OPTIONS = preflight;
