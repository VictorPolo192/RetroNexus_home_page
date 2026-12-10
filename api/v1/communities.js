/* GET /api/v1/communities?platform=&q=&limit=&cursor= */
import { json, listCommunities, preflight, problem } from "../_lib/retronexus.js";

const MAX_LIMIT = 50;

export function GET(request) {
  const params = new URL(request.url).searchParams;
  const all = listCommunities({ platform: params.get("platform"), q: params.get("q") });

  // Paginación por cursor: el cursor es la posición de inicio codificada en base64url
  const limit = params.has("limit") ? Number(params.get("limit")) : 20;
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
    return problem(400, "invalid_limit", `"limit" debe ser un entero entre 1 y ${MAX_LIMIT}.`);
  }
  let start = 0;
  if (params.get("cursor")) {
    start = Number(Buffer.from(params.get("cursor"), "base64url").toString("utf8"));
    if (!Number.isInteger(start) || start < 0) return problem(400, "invalid_cursor", "\"cursor\" no es válido.");
  }

  const data = all.slice(start, start + limit);
  const end = start + data.length;
  const nextCursor = end < all.length ? Buffer.from(String(end)).toString("base64url") : null;

  return json({ count: data.length, total: all.length, data, nextCursor });
}

export const OPTIONS = preflight;
