/* GET /api/v1/communities?platform=&q= */
import { json, listCommunities, preflight } from "../_lib/retronexus.js";

export function GET(request) {
  const params = new URL(request.url).searchParams;
  const data = listCommunities({ platform: params.get("platform"), q: params.get("q") });
  return json({ count: data.length, data });
}

export const OPTIONS = preflight;
