import { test } from "node:test";
import assert from "node:assert/strict";
import * as index from "../api/v1/index.js";
import * as communities from "../api/v1/communities.js";
import * as community from "../api/v1/community.js";
import * as spoilerCheck from "../api/v1/spoiler-check.js";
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
  assert.equal(body.endpoints.length, 3);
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
  assert.deepEqual(list.result.tools.map((t) => t.name), ["list_communities", "get_community", "check_spoiler"]);

  const call = await (await rpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "check_spoiler", arguments: { game: "pokemon-rb", progress: 0, text: "El campeón es tu rival" } } })).json();
  assert.equal(call.result.structuredContent.isSpoiler, true);

  const unknown = await (await rpc({ jsonrpc: "2.0", id: 4, method: "nope" })).json();
  assert.equal(unknown.error.code, -32601);
});
