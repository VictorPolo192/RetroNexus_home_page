/* POST /api/v1/spoiler-check  { game, progress, text }
   GET  /api/v1/spoiler-check?game=&progress=&text=  (misma operación, para pruebas rápidas) */
import { CHECKPOINT_LIST, SHIELD_GAME_IDS, checkSpoiler, json, preflight, problem } from "../_lib/retronexus.js";

function respond(input) {
  const { result, error } = checkSpoiler(input);
  if (error) return problem(error.status, error.code, error.message);
  return json({ data: result });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return problem(400, "invalid_json", "El cuerpo debe ser JSON: { \"game\", \"progress\", \"text\" }.");
  }
  return respond(body ?? {});
}

export function GET(request) {
  const p = new URL(request.url).searchParams;
  if (!p.has("text")) {
    // Sin parámetros: describe cómo usar el endpoint
    return json({
      usage: "POST /api/v1/spoiler-check con { game, progress, text }",
      games: SHIELD_GAME_IDS,
      checkpoints: CHECKPOINT_LIST
    });
  }
  return respond({ game: p.get("game"), progress: p.get("progress"), text: p.get("text") });
}

export const OPTIONS = preflight;
