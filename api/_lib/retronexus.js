/* Lógica compartida de la API pública de RetroNexus.
   Usa los mismos datos que la web (src/data). Los archivos de carpetas que
   empiezan por "_" no se publican como rutas en Vercel. */
import { COMMUNITIES, getCommunity } from "../../src/data/communities.js";
import { CHECKPOINTS, SHIELD_GAMES } from "../../src/data/shield.js";

export const API_VERSION = "1.0.0";
export const SITE = "https://web-prin.vercel.app";

const normalize = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Ficha pública de una comunidad */
export function serializeCommunity(c) {
  return {
    id: c.id,
    name: c.name,
    shortName: c.short,
    platform: c.platform,
    year: c.year,
    genre: c.genre,
    members: c.members,
    online: c.online,
    description: c.blurb,
    hotTopics: c.topics,
    spoilerShieldDemo: c.hasDemo,
    url: `${SITE}/#comunidades`
  };
}

/** Lista de comunidades con filtros opcionales */
export function listCommunities({ platform, q } = {}) {
  const query = q ? normalize(q.trim()) : "";
  return COMMUNITIES.filter(
    (c) =>
      (!platform || normalize(c.platform) === normalize(platform)) &&
      (!query || normalize(`${c.name} ${c.platform} ${c.genre}`).includes(query))
  ).map(serializeCommunity);
}

export function findCommunity(id) {
  const c = getCommunity(id);
  return c ? serializeCommunity(c) : null;
}

/** Juegos que tienen datos de spoilers */
export const SHIELD_GAME_IDS = Object.keys(SHIELD_GAMES);

/**
 * Comprueba si un texto sería spoiler para un jugador en un checkpoint.
 * Simulación por palabras clave (la misma que la demo de la web).
 * Devuelve { error } si los datos no son válidos.
 */
export function checkSpoiler({ game, progress, text }) {
  if (!game || !SHIELD_GAMES[game]) {
    return { error: { status: 400, code: "unknown_game", message: `"game" debe ser uno de: ${SHIELD_GAME_IDS.join(", ")}.` } };
  }
  const p = Number(progress);
  if (!Number.isInteger(p) || p < 0 || p >= CHECKPOINTS.length) {
    return { error: { status: 400, code: "invalid_progress", message: `"progress" debe ser un entero entre 0 y ${CHECKPOINTS.length - 1}.` } };
  }
  if (typeof text !== "string" || !text.trim()) {
    return { error: { status: 400, code: "missing_text", message: `"text" es obligatorio y no puede estar vacío.` } };
  }
  if (text.length > 1000) {
    return { error: { status: 400, code: "text_too_long", message: `"text" admite como máximo 1000 caracteres.` } };
  }

  const t = normalize(text);
  const kw = SHIELD_GAMES[game].keywords;
  let checkpoint = 0;
  let matched = [];
  for (let cp = kw.length - 1; cp > 0; cp--) {
    const hits = kw[cp].filter((k) => t.includes(normalize(k)));
    if (hits.length) {
      checkpoint = cp;
      matched = hits;
      break;
    }
  }

  return {
    result: {
      game,
      progress: { index: p, label: CHECKPOINTS[p] },
      detectedCheckpoint: { index: checkpoint, label: CHECKPOINTS[checkpoint] },
      isSpoiler: checkpoint > p,
      matchedKeywords: matched,
      method: "keywords",
      note: "Clasificación simulada por palabras clave. En la plataforma final la hará un modelo de IA."
    }
  };
}

export const CHECKPOINT_LIST = CHECKPOINTS.map((label, index) => ({ index, label }));

export const MAX_BATCH = 50;

/**
 * Comprueba varios mensajes de una vez. Cada elemento se valida por separado:
 * los válidos devuelven su resultado y los inválidos su error, sin que uno
 * falle por culpa de otro.
 */
export function checkSpoilerBatch(checks) {
  if (!Array.isArray(checks) || !checks.length) {
    return { error: { status: 400, code: "missing_checks", message: `"checks" debe ser un array con al menos un elemento.` } };
  }
  if (checks.length > MAX_BATCH) {
    return { error: { status: 400, code: "batch_too_large", message: `"checks" admite como máximo ${MAX_BATCH} elementos.` } };
  }
  const results = checks.map((input, index) => {
    const { result, error } = checkSpoiler(input ?? {});
    return error ? { index, ok: false, error: { code: error.code, message: error.message } } : { index, ok: true, data: result };
  });
  return {
    result: {
      count: results.length,
      spoilers: results.filter((r) => r.ok && r.data.isSpoiler).length,
      errors: results.filter((r) => !r.ok).length,
      results
    }
  };
}

/** Cabecera Idempotency-Key de la petición, devuelta tal cual en la respuesta.
    Las operaciones POST de esta API no tienen efectos secundarios, así que
    repetirlas con la misma clave da siempre el mismo resultado. */
export function idempotencyHeaders(request) {
  const key = request.headers.get("idempotency-key");
  return key ? { "Idempotency-Key": key.slice(0, 255) } : {};
}

/* ---------- Respuestas HTTP ---------- */
const BASE_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Idempotency-Key",
  "Access-Control-Expose-Headers": "Idempotency-Key, X-API-Version",
  "Cache-Control": "public, max-age=60",
  "X-API-Version": API_VERSION
};

export function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...BASE_HEADERS, ...extra }
  });
}

/** Error con formato estándar (RFC 9457, application/problem+json) */
export function problem(status, code, message) {
  return new Response(
    JSON.stringify({ type: `${SITE}/developers#errors`, title: code, status, detail: message, code }, null, 2),
    { status, headers: { "Content-Type": "application/problem+json; charset=utf-8", ...BASE_HEADERS } }
  );
}

export const preflight = () => new Response(null, { status: 204, headers: BASE_HEADERS });
