import { test } from "node:test";
import assert from "node:assert/strict";
import middleware, { MARKDOWN_FILES, normalizePath } from "../middleware.js";

const SITE = "https://web-prin.vercel.app";
const call = (path, accept) =>
  middleware(new Request(SITE + path, { headers: accept === undefined ? {} : { accept } }));
const passesThrough = (res) => res.headers.get("x-middleware-next") === "1";

test("portada con Accept: text/markdown → 200 Markdown con Vary: Accept", async () => {
  const res = call("/", "text/markdown");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
  assert.equal(res.headers.get("vary"), "Accept");
  const body = await res.text();
  assert.match(body, /^# RetroNexus/);
  assert.ok(body.length > 500, "el cuerpo Markdown no puede estar vacío");
});

test("portada con Accept: text/html → sigue a la página HTML", () => {
  assert.ok(passesThrough(call("/", "text/html")));
  assert.ok(passesThrough(call("/", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8")));
  assert.ok(passesThrough(call("/", undefined)));
});

test("portada: q-values y empate", async () => {
  assert.ok(passesThrough(call("/", "text/markdown;q=0.5, text/html")));
  assert.equal(call("/", "text/html, text/markdown").headers.get("content-type"), "text/markdown; charset=utf-8");
});

test("portada con un tipo no soportado → 406 con Vary: Accept", () => {
  const res = call("/", "application/json");
  assert.equal(res.status, 406);
  assert.equal(res.headers.get("vary"), "Accept");
});

test("páginas interiores también negocian Markdown", async () => {
  for (const path of ["/about", "/contact", "/privacy", "/developers", "/about/", "/about.html"]) {
    const res = call(path, "text/markdown");
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8", path);
  }
});

test("ruta inexistente con Accept: text/markdown → 404 Markdown con enlaces útiles", async () => {
  const res = call("/no-existe-xyz", "text/markdown");
  assert.equal(res.status, 404);
  assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
  const body = await res.text();
  assert.ok(body.length >= 20);
  assert.match(body, /llms\.txt/);
  assert.match(body, /sitemap\.xml/);
});

test("ruta inexistente pedida como HTML → sigue a la página 404 HTML", () => {
  assert.ok(passesThrough(call("/no-existe-xyz", "text/html")));
});

test("los enlaces rel=alternate .md responden siempre en Markdown", async () => {
  assert.deepEqual(Object.keys(MARKDOWN_FILES).sort(), ["/about.md", "/contact.md", "/developers.md", "/index.md", "/privacy.md"]);
  for (const path of Object.keys(MARKDOWN_FILES)) {
    for (const accept of [undefined, "text/html", "*/*"]) {
      const res = call(path, accept);
      assert.equal(res.status, 200, `${path} (${accept})`);
      assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
    }
  }
});

test("archivos estáticos, MCP y .well-known no se tocan", () => {
  for (const path of ["/llms.txt", "/robots.txt", "/sitemap.xml", "/og-image.png", "/openapi.json", "/auth.md", "/mcp", "/.well-known/api-catalog"]) {
    assert.ok(passesThrough(call(path, "text/markdown")), path);
  }
});

test("normalizePath", () => {
  assert.equal(normalizePath("/"), "/");
  assert.equal(normalizePath("/index.html"), "/");
  assert.equal(normalizePath("/about/"), "/about");
  assert.equal(normalizePath("/about.html"), "/about");
});
