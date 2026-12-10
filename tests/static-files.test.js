import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("llms.txt: título, resumen y sección «When to use» con cómo llamar", () => {
  const llms = read("public/llms.txt");
  assert.match(llms, /^# RetroNexus\n/);
  assert.match(llms, /^> /m, "llms.txt necesita un resumen en blockquote");
  const section = llms.split(/^## /m).find((s) => /^When to use/i.test(s));
  assert.ok(section, "falta la sección «When to use»");
  assert.match(section, /api\/v1|\/mcp/, "la sección debe explicar cómo llamar a RetroNexus");
});

test("robots.txt permite el rastreo y apunta al sitemap", () => {
  const robots = read("public/robots.txt");
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /^Sitemap: https:\/\/web-prin\.vercel\.app\/sitemap\.xml$/m);
});

test("sitemap.xml lista las páginas con lastmod", () => {
  const sitemap = read("public/sitemap.xml");
  for (const path of ["/", "/about", "/contact", "/privacy", "/developers"]) {
    assert.ok(sitemap.includes(`<loc>https://web-prin.vercel.app${path}</loc>`), path);
  }
  assert.equal((sitemap.match(/<url>/g) || []).length, (sitemap.match(/<lastmod>/g) || []).length);
});

test("ficheros JSON públicos válidos", () => {
  for (const f of ["openapi.json", ".well-known/api-catalog", ".well-known/mcp.json", ".well-known/ard.json", ".well-known/mcp/server-card.json", ".well-known/agent-skills/index.json"]) {
    assert.doesNotThrow(() => JSON.parse(read(`public/${f}`)), f);
  }
  const openapi = JSON.parse(read("public/openapi.json"));
  assert.equal(openapi.openapi, "3.1.0");
  assert.ok(openapi.paths["/api/v1/communities/{id}"]);
  assert.ok(openapi.paths["/api/v1/spoiler-check/batch"]);
  assert.ok(openapi.components.parameters.IdempotencyKey);
});

test("ard.json: cada entrada con trustManifest e identidad en el propio dominio", () => {
  const ard = JSON.parse(read("public/.well-known/ard.json"));
  for (const e of ard.entries) {
    assert.match(e.identifier, /^urn:air:web-prin\.vercel\.app:/);
    assert.match(e.trustManifest.identity, /^https:\/\/web-prin\.vercel\.app\//);
    assert.ok(e.representativeQueries.length >= 2 && e.representativeQueries.length <= 5);
  }
});

test("vercel.json: la reescritura del lote va antes que la genérica de /api", () => {
  const sources = JSON.parse(read("vercel.json")).rewrites.map((r) => r.source);
  assert.ok(sources.indexOf("/api/v1/spoiler-check/batch") < sources.indexOf("/api/(.*)"));
});

test("index.html: JSON-LD con identidad de la aplicación y enlace alternate a Markdown", () => {
  const html = read("index.html");
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const app = ld["@graph"].find((n) => n["@type"] === "WebApplication");
  assert.ok(app, "falta WebApplication (subtipo de SoftwareApplication)");
  for (const key of ["name", "description", "url", "offers"]) assert.ok(app[key], key);
  const org = ld["@graph"].find((n) => n["@type"] === "Organization");
  assert.ok(org?.sameAs?.length);
  assert.match(html, /<link rel="alternate" type="text\/markdown" href="\/index\.md"/);
  assert.match(html, /<html lang="es">/);
});

test("vercel.json: Vary: Accept en la portada y orden correcto de reescrituras", () => {
  const cfg = JSON.parse(read("vercel.json"));
  const home = cfg.headers.find((h) => h.source === "/");
  assert.ok(home.headers.some((h) => h.key === "Vary" && h.value === "Accept"));
  const sources = cfg.rewrites.map((r) => r.source);
  assert.ok(sources.indexOf("/api/v1/communities/:id") < sources.indexOf("/api/(.*)"), "la reescritura específica debe ir antes que la genérica");
});

test("existe la página 404 HTML con enlaces de vuelta", () => {
  assert.ok(existsSync(new URL("../public/404.html", import.meta.url)));
  assert.match(read("public/404.html"), /href="\/"/);
});
