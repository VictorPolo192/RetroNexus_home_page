/* Servidor MCP (Model Context Protocol) de RetroNexus.
   Transporte "Streamable HTTP" sin estado: cada POST lleva un mensaje JSON-RPC
   y se responde con JSON. Publicado en /mcp (ver vercel.json). */
import {
  API_VERSION,
  CHECKPOINT_LIST,
  MAX_BATCH,
  SHIELD_GAME_IDS,
  SITE,
  checkSpoiler,
  checkSpoilerBatch,
  findCommunity,
  listCommunities
} from "./_lib/retronexus.js";
import { MARKDOWN_PAGES } from "../agent/markdown.js";

const SUPPORTED_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];

/* Documentación expuesta por MCP: las mismas páginas que /index.md, /developers.md… */
const DOCS = {
  home: { path: "/", title: "RetroNexus: qué es y cuándo usarlo" },
  developers: { path: "/developers", title: "API pública y servidor MCP" },
  about: { path: "/about", title: "Sobre RetroNexus" },
  privacy: { path: "/privacy", title: "Privacidad" },
  contact: { path: "/contact", title: "Contacto" }
};
const docUri = (id) => `${SITE}${id === "home" ? "/index.md" : `${DOCS[id].path}.md`}`;
const docText = (id) => MARKDOWN_PAGES[DOCS[id].path];

/** Busca en la documentación y devuelve los apartados (##) que contienen el texto */
function searchDocs(query) {
  const q = String(query ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  if (!q) return [];
  const hits = [];
  for (const id of Object.keys(DOCS)) {
    for (const section of docText(id).split(/\n(?=## )/)) {
      const plain = section.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      if (plain.includes(q)) {
        hits.push({ doc: id, uri: docUri(id), heading: section.split("\n")[0].replace(/^#+\s*/, ""), excerpt: section.slice(0, 600) });
      }
    }
  }
  return hits.slice(0, 10);
}

const TOOLS = [
  {
    name: "list_communities",
    title: "Listar comunidades",
    description:
      "Lista las comunidades de videojuegos retro de RetroNexus. Úsala para recomendar una comunidad a alguien que quiere hablar de un juego clásico. Filtra por consola o por texto (nombre o género).",
    inputSchema: {
      type: "object",
      properties: {
        platform: { type: "string", description: "Consola, p. ej. \"Nintendo 64\" o \"Game Boy\"." },
        q: { type: "string", description: "Texto a buscar en el nombre o el género del juego." }
      },
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "get_community",
    title: "Ver comunidad",
    description: "Devuelve la ficha de una comunidad: juego, consola, año, miembros, descripción y temas calientes.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string", description: "Identificador de la comunidad, p. ej. \"zelda-oot\"." } },
      required: ["id"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "check_spoiler",
    title: "Comprobar spoiler",
    description:
      "Indica si un mensaje sería un spoiler para alguien que va por un checkpoint concreto de un juego. Checkpoints: 0 Inicio, 1 Primer tramo, 2 Mitad del viaje, 3 Recta final, 4 Créditos vistos. Clasificación simulada por palabras clave.",
    inputSchema: {
      type: "object",
      properties: {
        game: { type: "string", enum: SHIELD_GAME_IDS, description: "Juego con datos de spoilers." },
        progress: { type: "integer", minimum: 0, maximum: CHECKPOINT_LIST.length - 1, description: "Checkpoint actual del jugador." },
        text: { type: "string", maxLength: 1000, description: "Mensaje a comprobar." }
      },
      required: ["game", "progress", "text"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "check_spoiler_batch",
    title: "Comprobar varios spoilers",
    description: `Comprueba hasta ${MAX_BATCH} mensajes de una vez (por ejemplo, todo un chat). Cada elemento devuelve su resultado o su error por separado.`,
    inputSchema: {
      type: "object",
      properties: {
        checks: {
          type: "array",
          minItems: 1,
          maxItems: MAX_BATCH,
          items: {
            type: "object",
            properties: {
              game: { type: "string", enum: SHIELD_GAME_IDS },
              progress: { type: "integer", minimum: 0, maximum: CHECKPOINT_LIST.length - 1 },
              text: { type: "string", maxLength: 1000 }
            },
            required: ["game", "progress", "text"]
          }
        }
      },
      required: ["checks"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "get_doc",
    title: "Leer documentación",
    description: "Devuelve en Markdown una página de documentación de RetroNexus: home (qué es y cuándo usarlo), developers (API y MCP), about, privacy o contact.",
    inputSchema: {
      type: "object",
      properties: { page: { type: "string", enum: Object.keys(DOCS) } },
      required: ["page"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  },
  {
    name: "search_docs",
    title: "Buscar en la documentación",
    description: "Busca un texto en la documentación de RetroNexus y devuelve los apartados que lo contienen, con su enlace.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", minLength: 2, description: "Texto a buscar, p. ej. \"spoiler-check\" o \"privacidad\"." } },
      required: ["query"],
      additionalProperties: false
    },
    annotations: { readOnlyHint: true, openWorldHint: false }
  }
];

const RESOURCES = Object.entries(DOCS).map(([id, d]) => ({
  uri: docUri(id),
  name: id,
  title: d.title,
  mimeType: "text/markdown"
}));

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, Mcp-Protocol-Version",
  "Cache-Control": "no-store"
};

const rpcResult = (id, result) => ({ jsonrpc: "2.0", id, result });
const rpcError = (id, code, message) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

function toolResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
    isError
  };
}

function callTool(name, args = {}) {
  switch (name) {
    case "list_communities": {
      const data = listCommunities({ platform: args.platform, q: args.q });
      return toolResult({ count: data.length, communities: data });
    }
    case "get_community": {
      const c = findCommunity(args.id);
      return c ? toolResult(c) : toolResult({ error: `No existe ninguna comunidad con id "${args.id}".` }, true);
    }
    case "check_spoiler": {
      const { result, error } = checkSpoiler(args);
      return error ? toolResult({ error: error.message }, true) : toolResult(result);
    }
    case "check_spoiler_batch": {
      const { result, error } = checkSpoilerBatch(args.checks);
      return error ? toolResult({ error: error.message }, true) : toolResult(result);
    }
    case "get_doc": {
      if (!DOCS[args.page]) return toolResult({ error: `Página desconocida. Usa una de: ${Object.keys(DOCS).join(", ")}.` }, true);
      return {
        content: [{ type: "text", text: docText(args.page) }],
        structuredContent: { page: args.page, uri: docUri(args.page), markdown: docText(args.page) },
        isError: false
      };
    }
    case "search_docs": {
      const hits = searchDocs(args.query);
      return toolResult({ query: args.query, count: hits.length, results: hits });
    }
    default:
      return null;
  }
}

function handleMessage(msg) {
  if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return rpcError(msg?.id, -32600, "Petición JSON-RPC no válida.");
  }
  const isNotification = msg.id === undefined;
  if (isNotification) return null; // p. ej. notifications/initialized

  switch (msg.method) {
    case "initialize": {
      const requested = msg.params?.protocolVersion;
      return rpcResult(msg.id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(requested) ? requested : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false }, resources: { listChanged: false, subscribe: false } },
        serverInfo: { name: "retronexus", title: "RetroNexus", version: API_VERSION, websiteUrl: SITE },
        instructions:
          "RetroNexus es una plataforma de comunidades de videojuegos retro con protección de spoilers. Usa list_communities para recomendar comunidades, check_spoiler (o check_spoiler_batch para varios mensajes) para saber si un mensaje revelaría algo que el jugador aún no ha visto, y get_doc / search_docs o los recursos para leer la documentación."
      });
    }
    case "ping":
      return rpcResult(msg.id, {});
    case "tools/list":
      return rpcResult(msg.id, { tools: TOOLS });
    case "resources/list":
      return rpcResult(msg.id, { resources: RESOURCES });
    case "resources/templates/list":
      return rpcResult(msg.id, { resourceTemplates: [] });
    case "resources/read": {
      const res = RESOURCES.find((r) => r.uri === msg.params?.uri);
      if (!res) return rpcError(msg.id, -32002, `Recurso no encontrado: ${msg.params?.uri}`);
      return rpcResult(msg.id, { contents: [{ uri: res.uri, mimeType: "text/markdown", text: docText(res.name) }] });
    }
    case "tools/call": {
      const result = callTool(msg.params?.name, msg.params?.arguments);
      return result ? rpcResult(msg.id, result) : rpcError(msg.id, -32602, `Herramienta desconocida: ${msg.params?.name}`);
    }
    default:
      return rpcError(msg.id, -32601, `Método no soportado: ${msg.method}`);
  }
}

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return new Response(JSON.stringify(rpcError(null, -32700, "JSON no válido.")), { status: 400, headers: HEADERS });
  }

  const responses = (Array.isArray(payload) ? payload : [payload]).map(handleMessage).filter(Boolean);
  if (!responses.length) return new Response(null, { status: 202, headers: HEADERS });
  const body = Array.isArray(payload) ? responses : responses[0];
  return new Response(JSON.stringify(body), { status: 200, headers: HEADERS });
}

/* Este servidor no abre flujos SSE: solo acepta POST */
export function GET() {
  return new Response(
    JSON.stringify({ error: "Usa POST con mensajes JSON-RPC (MCP Streamable HTTP).", tools: TOOLS.map((t) => t.name), docs: `${SITE}/developers` }),
    { status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS" } }
  );
}

export function DELETE() {
  return new Response(null, { status: 405, headers: { ...HEADERS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: HEADERS });
}
