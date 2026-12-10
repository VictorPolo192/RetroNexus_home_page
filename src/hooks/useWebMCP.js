import { useEffect } from "react";
import { COMMUNITIES, getCommunity } from "../data/communities";
import { SHIELD_GAMES, CHECKPOINTS } from "../data/shield";
import { normalize } from "../utils/helpers";

/**
 * WebMCP: expone herramientas de la página a los agentes de IA del navegador
 * (navigator.modelContext). Si el navegador no lo soporta, no hace nada.
 */
export function useWebMCP({ openCommunity, goToShield }) {
  useEffect(() => {
    const mc = typeof navigator !== "undefined" ? navigator.modelContext : undefined;
    if (!mc) return;

    const text = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });

    const tools = [
      {
        name: "search_communities",
        description: "Busca comunidades de videojuegos retro en RetroNexus por texto (nombre o género) y/o consola.",
        inputSchema: {
          type: "object",
          properties: {
            query: { type: "string", description: "Texto a buscar, p. ej. \"zelda\" o \"RPG\"." },
            platform: { type: "string", description: "Consola, p. ej. \"Nintendo 64\"." }
          }
        },
        annotations: { readOnlyHint: true },
        async execute({ query = "", platform = "" } = {}) {
          const q = normalize(query);
          const results = COMMUNITIES.filter(
            (c) =>
              (!platform || normalize(c.platform) === normalize(platform)) &&
              (!q || normalize(`${c.name} ${c.genre} ${c.platform}`).includes(q))
          ).map((c) => ({ id: c.id, name: c.name, platform: c.platform, year: c.year, genre: c.genre }));
          return text({ count: results.length, results });
        }
      },
      {
        name: "open_community",
        description: "Abre en pantalla la ficha de una comunidad de RetroNexus por su id (p. ej. \"zelda-oot\").",
        inputSchema: {
          type: "object",
          properties: { id: { type: "string", enum: COMMUNITIES.map((c) => c.id) } },
          required: ["id"]
        },
        async execute({ id }) {
          if (!getCommunity(id)) return text({ error: `No existe la comunidad "${id}".` });
          openCommunity(id);
          return text({ opened: id });
        }
      },
      {
        name: "try_spoiler_shield",
        description: `Lleva al usuario a la demo del escudo anti-spoilers con un juego seleccionado. Checkpoints disponibles: ${CHECKPOINTS.join(", ")}.`,
        inputSchema: {
          type: "object",
          properties: { game: { type: "string", enum: Object.keys(SHIELD_GAMES) } },
          required: ["game"]
        },
        async execute({ game }) {
          if (!SHIELD_GAMES[game]) return text({ error: `Juego sin demo: "${game}".` });
          goToShield(game);
          return text({ shownGame: game });
        }
      }
    ];

    const cleanups = [];
    try {
      if (typeof mc.registerTool === "function") {
        for (const tool of tools) {
          const handle = mc.registerTool(tool);
          if (typeof handle?.unregister === "function") cleanups.push(() => handle.unregister());
          else if (typeof mc.unregisterTool === "function") cleanups.push(() => mc.unregisterTool(tool.name));
        }
      } else if (typeof mc.provideContext === "function") {
        mc.provideContext({ tools });
        if (typeof mc.clearContext === "function") cleanups.push(() => mc.clearContext());
      }
    } catch {
      /* API experimental: si cambia o falla, la página sigue funcionando igual */
    }
    return () => cleanups.forEach((fn) => { try { fn(); } catch { /* nada */ } });
  }, [openCommunity, goToShield]);
}
