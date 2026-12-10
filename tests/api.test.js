import { test } from "node:test";
import assert from "node:assert/strict";
import * as index from "../api/v1/index.js";
import * as communities from "../api/v1/communities.js";
import * as community from "../api/v1/community.js";
import * as spoilerCheck from "../api/v1/spoiler-check.js";
import * as spoilerBatch from "../api/v1/spoiler-check-batch.js";
import * as notFound from "../api/not-found.js";
import * as mcp from "../api/mcp.js";

const B = "https://web-prin.vercel.app";
const get = (path) => new Request(B + path);
const postJson = (path, body) =>
  new Request(B + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

test("GET /api/v1 → índice JSON", async () => {
  const res = index.GET(get("/api/v1"));
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.authentication, "none");
  assert.equal(body.endpoints.length, 4);
});

test("POST /api/v1/spoiler-check devuelve la Idempotency-Key recibida", async () => {
  const req = new Request(B + "/api/v1/spoiler-check", {
    method: "POST",
    headers: { "content-type": "application/json", "idempotency-key": "abc-123" },
    body: JSON.stringify({ game: "zelda-oot", progress: 0, text: "Hola" })
  });
  const res = await spoilerCheck.POST(req);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("idempotency-key"), "abc-123");
});

test("POST /api/v1/spoiler-check/batch comprueba varios mensajes y aísla los errores", async () => {
  const res = await spoilerBatch.POST(postJson("/api/v1/spoiler-check/batch", {
    checks: [
      { game: "zelda-oot", progress: 1, text: "El rancho es precioso" },
      { game: "zelda-oot", progress: 1, text: "La batalla final contra Ganon" },
      { game: "nope", progress: 1, text: "x" }
    ]
  }));
  assert.equal(res.status, 200);
  const { data } = await res.json();
  assert.equal(data.count, 3);
  assert.equal(data.spoilers, 1);
  assert.equal(data.errors, 1);
  assert.deepEqual(data.results.map((r) => r.ok), [true, true, false]);
  assert.equal(data.results[2].error.code, "unknown_game");
});

test("POST /api/v1/spoiler-check/batch valida el lote", async () => {
  const empty = await spoilerBatch.POST(postJson("/api/v1/spoiler-check/batch", { checks: [] }));
  assert.equal((await empty.json()).code, "missing_checks");
  const big = await spoilerBatch.POST(postJson("/api/v1/spoiler-check/batch", { checks: Array(51).fill({ game: "zelda-oot", progress: 0, text: "a" }) }));
  assert.equal((await big.json()).code, "batch_too_large");
});

test("GET /api/v1/communities lista y filtra", async () => {
  let body = await communities.GET(get("/api/v1/communities")).json();
  assert.equal(body.total, 6);
  body = await communities.GET(get("/api/v1/communities?platform=Nintendo%2064")).json();
  assert.equal(body.total, 3);
  body = await communities.GET(get("/api/v1/communities?q=pokemon")).json();
  assert.deepEqual(body.data.map((c) => c.id), ["pokemon-rb"]);
});

test("GET /api/v1/communities pagina con cursor", async () => {
  const p1 = await communities.GET(get("/api/v1/communities?limit=4")).json();
  assert.equal(p1.count, 4);
  assert.ok(p1.nextCursor);
  const p2 = await communities.GET(get(`/api/v1/communities?limit=4&cursor=${p1.nextCursor}`)).json();
  assert.equal(p2.count, 2);
  assert.equal(p2.nextCursor, null);
  const ids = [...p1.data, ...p2.data].map((c) => c.id);
  assert.equal(new Set(ids).size, 6);
});

test("GET /api/v1/communities rechaza un limit inválido con problem+json", () => {
  const res = communities.GET(get("/api/v1/communities?limit=0"));
  assert.equal(res.status, 400);
  assert.equal(res.headers.get("content-type"), "application/problem+json; charset=utf-8");
});

test("GET /api/v1/communities/{id}", async () => {
  const ok = community.GET(get("/api/v1/community?id=zelda-oot"));
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).data.platform, "Nintendo 64");
  const missing = community.GET(get("/api/v1/community?id=nope"));
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).code, "community_not_found");
});

test("POST /api/v1/spoiler-check detecta spoilers según el progreso", async () => {
  const spoiler = await (await spoilerCheck.POST(postJson("/api/v1/spoiler-check", { game: "zelda-oot", progress: 1, text: "La batalla final contra Ganon" }))).json();
  assert.equal(spoiler.data.isSpoiler, true);
  assert.equal(spoiler.data.detectedCheckpoint.index, 4);

  const safe = await (await spoilerCheck.POST(postJson("/api/v1/spoiler-check", { game: "zelda-oot", progress: 4, text: "La batalla final contra Ganon" }))).json();
  assert.equal(safe.data.isSpoiler, false);
});

test("POST /api/v1/spoiler-check valida la entrada", async () => {
  for (const [body, code] of [
    [{ game: "x", progress: 1, text: "a" }, "unknown_game"],
    [{ game: "zelda-oot", progress: 9, text: "a" }, "invalid_progress"],
    [{ game: "zelda-oot", progress: 1, text: "  " }, "missing_text"]
  ]) {
    const res = await spoilerCheck.POST(postJson("/api/v1/spoiler-check", body));
    assert.equal(res.status, 400);
    assert.equal((await res.json()).code, code);
  }
  const badJson = await spoilerCheck.POST(new Request(B + "/api/v1/spoiler-check", { method: "POST", body: "{no" }));
  assert.equal((await badJson.json()).code, "invalid_json");
});

test("rutas de /api inexistentes → 404 problem+json", async () => {
  const res = notFound.GET(get("/api/v9/nada"));
  assert.equal(res.status, 404);
  assert.equal(res.headers.get("content-type"), "application/problem+json; charset=utf-8");
});

test("MCP: initialize, tools/list y tools/call", async () => {
  const rpc = async (msg) => mcp.POST(postJson("/mcp", msg));

  const init = await (await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } } })).json();
  assert.equal(init.result.protocolVersion, "2025-06-18");
  assert.equal(init.result.serverInfo.name, "retronexus");

  const notification = await rpc({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(notification.status, 202);

  const list = await (await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" })).json();
  assert.deepEqual(list.result.tools.map((t) => t.name), [
    "list_communities", "get_community", "check_spoiler", "check_spoiler_batch", "get_doc", "search_docs"
  ]);
  assert.ok(init.result.capabilities.resources, "el servidor anuncia recursos");

  const call = await (await rpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "check_spoiler", arguments: { game: "pokemon-rb", progress: 0, text: "El campeón es tu rival" } } })).json();
  assert.equal(call.result.structuredContent.isSpoiler, true);

  const unknown = await (await rpc({ jsonrpc: "2.0", id: 4, method: "nope" })).json();
  assert.equal(unknown.error.code, -32601);
});

test("MCP: documentación por herramientas y recursos", async () => {
  const rpc = async (msg) => (await mcp.POST(postJson("/mcp", msg))).json();

  const doc = await rpc({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_doc", arguments: { page: "developers" } } });
  assert.match(doc.result.content[0].text, /^# API pública de RetroNexus/);

  const search = await rpc({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "search_docs", arguments: { query: "idempotency" } } });
  assert.ok(search.result.structuredContent.count >= 1);

  const batch = await rpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "check_spoiler_batch", arguments: { checks: [{ game: "super-metroid", progress: 0, text: "Ridley en Norfair" }] } } });
  assert.equal(batch.result.structuredContent.spoilers, 1);

  const resources = await rpc({ jsonrpc: "2.0", id: 4, method: "resources/list" });
  assert.equal(resources.result.resources.length, 5);
  const uri = resources.result.resources.find((r) => r.name === "home").uri;
  const read = await rpc({ jsonrpc: "2.0", id: 5, method: "resources/read", params: { uri } });
  assert.equal(read.result.contents[0].mimeType, "text/markdown");
  assert.match(read.result.contents[0].text, /^# RetroNexus/);

  const missing = await rpc({ jsonrpc: "2.0", id: 6, method: "resources/read", params: { uri: "https://x/nada.md" } });
  assert.equal(missing.error.code, -32002);
});
