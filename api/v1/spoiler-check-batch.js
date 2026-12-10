/* POST /api/v1/spoiler-check/batch  { checks: [{ game, progress, text }, ...] }
   vercel.json reescribe esa ruta a este archivo. Útil para revisar de una vez
   todos los mensajes de un chat. */
import { checkSpoilerBatch, idempotencyHeaders, json, preflight, problem } from "../_lib/retronexus.js";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return problem(400, "invalid_json", "El cuerpo debe ser JSON: { \"checks\": [{ \"game\", \"progress\", \"text\" }] }.");
  }
  const { result, error } = checkSpoilerBatch(body?.checks);
  if (error) return problem(error.status, error.code, error.message);
  return json({ data: result }, 200, idempotencyHeaders(request));
}

export function GET() {
  return problem(405, "method_not_allowed", "Usa POST con { \"checks\": [...] }.");
}

export const OPTIONS = preflight;
