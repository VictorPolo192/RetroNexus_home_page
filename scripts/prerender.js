/* Inserta el HTML renderizado por React dentro de dist/index.html.
   Así la página tiene todo su contenido aunque no se ejecute JavaScript
   (buscadores, agentes de IA, lectores sin JS...). */
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const serverEntry = resolve(root, "dist-server/entry-server.js");
const indexPath = resolve(root, "dist/index.html");

const { render } = await import(pathToFileURL(serverEntry).href);
const appHtml = render();

const template = readFileSync(indexPath, "utf8");
if (!template.includes('<div id="root"></div>')) {
  throw new Error('No se encontró <div id="root"></div> en dist/index.html');
}
writeFileSync(indexPath, template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`));

// El bundle de servidor solo se necesitaba para generar el HTML
rmSync(resolve(root, "dist-server"), { recursive: true, force: true });

console.log(`Prerender listo: ${(appHtml.length / 1024).toFixed(1)} KB de HTML en dist/index.html`);
