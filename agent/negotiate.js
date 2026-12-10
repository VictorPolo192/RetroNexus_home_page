/* Negociación de contenido HTML / Markdown según la cabecera Accept
   (RFC 9110 §12.5.1 y las comprobaciones de acceptmarkdown.com):
   - se respetan los valores q;
   - un tipo concreto pesa más que un comodín (text/markdown > text/* > *\/*);
   - Markdown solo se sirve si se pide explícitamente (text/markdown);
   - si Markdown empata con HTML, gana Markdown;
   - si no se acepta ninguno de los dos, la respuesta es 406. */

const MARKDOWN_TYPES = ["text/markdown", "text/x-markdown"];
const HTML_TYPES = ["text/html", "application/xhtml+xml"];

/** "text/html;q=0.8, text/markdown" → [{ type, q }] */
export function parseAccept(header = "") {
  return header
    .split(",")
    .map((part) => {
      const [rawType, ...params] = part.trim().split(";");
      const type = rawType.trim().toLowerCase();
      if (!type) return null;
      let q = 1;
      for (const p of params) {
        const [k, v] = p.trim().split("=");
        if (k?.trim().toLowerCase() === "q") {
          const n = Number(v);
          q = Number.isFinite(n) ? Math.min(Math.max(n, 0), 1) : 0;
        }
      }
      return { type, q };
    })
    .filter(Boolean);
}

/** Peso efectivo de un tipo: el rango más específico que lo cubra */
function qualityFor(ranges, types) {
  const [main] = types[0].split("/");
  let best = { specificity: -1, q: 0 };
  for (const r of ranges) {
    let specificity = -1;
    if (types.includes(r.type)) specificity = 2;
    else if (r.type === `${main}/*`) specificity = 1;
    else if (r.type === "*/*") specificity = 0;
    if (specificity < 0) continue; // este rango no cubre el tipo
    if (specificity > best.specificity || (specificity === best.specificity && r.q > best.q)) {
      best = { specificity, q: r.q };
    }
  }
  return best.q;
}

/**
 * Decide qué representación servir para una página.
 * @returns {"markdown" | "html" | "not-acceptable"}
 */
export function negotiate(acceptHeader) {
  if (!acceptHeader || !acceptHeader.trim()) return "html";
  const ranges = parseAccept(acceptHeader);
  if (!ranges.length) return "html";

  const qHtml = qualityFor(ranges, HTML_TYPES);
  const qMarkdown = qualityFor(ranges, MARKDOWN_TYPES);
  const explicitMarkdown = ranges.some((r) => MARKDOWN_TYPES.includes(r.type) && r.q > 0);

  if (explicitMarkdown && qMarkdown >= qHtml) return "markdown";
  if (qHtml > 0) return "html";
  if (qMarkdown > 0) return "markdown";
  return "not-acceptable";
}
