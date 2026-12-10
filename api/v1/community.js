/* GET /api/v1/communities/{id}
   vercel.json reescribe esa ruta a /api/v1/community?id={id} */
import { findCommunity, json, preflight, problem } from "../_lib/retronexus.js";

export function GET(request) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") ?? decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() ?? "");
  const community = findCommunity(id);
  if (!community) return problem(404, "community_not_found", `No existe ninguna comunidad con id "${id}".`);
  return json({ data: community });
}

export const OPTIONS = preflight;
