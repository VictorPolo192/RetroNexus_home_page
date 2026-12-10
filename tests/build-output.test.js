/* Comprueba el HTML prerenderizado. Necesita una compilación previa:
   `npm test` ya ejecuta `npm run build` antes de los tests. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const distIndex = new URL("../dist/index.html", import.meta.url);
const hasBuild = existsSync(distIndex);
const html = hasBuild ? readFileSync(distIndex, "utf8") : "";
const root = hasBuild ? html.match(/<div id="root">([\s\S]*)<\/div>\s*<\/body>/)?.[1] ?? "" : "";
const opts = { skip: hasBuild ? false : "Ejecuta `npm run build` antes (npm test lo hace solo)" };

const textOf = (markup) =>
  markup
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<svg[\s\S]*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

test("el contenedor #root viene relleno en el HTML (sin JavaScript)", opts, () => {
  assert.ok(root.length > 1000);
});

test("hay al menos 500 caracteres de contenido real en el HTML inicial", opts, () => {
  const text = textOf(root);
  assert.ok(text.length >= 500, `solo ${text.length} caracteres`);
  for (const phrase of ["Vuelve a tus clásicos", "Elige tu", "El escudo", "Así funciona", "Salón de la fama"]) {
    assert.ok(text.includes(phrase), phrase);
  }
});

test("un único H1 y niveles de encabezado consecutivos", opts, () => {
  const levels = [...root.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  assert.equal(levels[0], 1, "el primer encabezado debe ser H1");
  assert.equal(levels.filter((l) => l === 1).length, 1, "solo puede haber un H1");
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i] <= levels[i - 1] + 1, `salto de H${levels[i - 1]} a H${levels[i]} (posición ${i})`);
  }
});

test("el HTML de producción conserva los metadatos y el JSON-LD", opts, () => {
  assert.match(html, /<link rel="canonical" href="https:\/\/web-prin\.vercel\.app\/"/);
  assert.match(html, /<meta property="og:image"/);
  assert.match(html, /application\/ld\+json/);
});
