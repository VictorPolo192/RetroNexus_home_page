import { useMemo, useState } from "react";
import { COMMUNITIES, PLATFORMS } from "../../data/communities";
import { normalize } from "../../utils/helpers";
import Reveal from "../ui/Reveal";
import Icon from "../ui/Icon";
import CartridgeCard from "./CartridgeCard";
import "./Communities.css";

export default function Communities() {
  const [platform, setPlatform] = useState("Todas");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = normalize(query.trim());
    return COMMUNITIES.filter(
      (c) =>
        (platform === "Todas" || c.platform === platform) &&
        (!q || normalize(`${c.name} ${c.platform} ${c.genre}`).includes(q))
    );
  }, [platform, query]);

  return (
    <section id="comunidades" className="section communities" aria-labelledby="com-title">
      <div className="container">
        <Reveal className="communities__head">
          <div className="section-head">
            <p className="kicker">Biblioteca</p>
            <h2 id="com-title" className="section-title">Elige tu <em>cartucho</em></h2>
            <p className="section-lead">
              Cada juego tiene su propia comunidad con chat, guías y retos. Entra en la tuya o descubre una nueva.
            </p>
          </div>
        </Reveal>

        <Reveal className="communities__tools" delay={80}>
          <div className="chips" role="group" aria-label="Filtrar por consola">
            {PLATFORMS.map((p) => (
              <button key={p} type="button" className="chip" aria-pressed={platform === p} onClick={() => setPlatform(p)}>
                {p}
              </button>
            ))}
          </div>
          {/* toolname/tooldescription: WebMCP declarativo, para que los agentes del navegador sepan usar este buscador */}
          <form
            className="communities__search"
            role="search"
            toolname="search_communities"
            tooldescription="Busca comunidades de videojuegos retro de RetroNexus por nombre del juego, consola o género."
            onSubmit={(e) => e.preventDefault()}
          >
            <Icon name="search" />
            <label htmlFor="community-search" className="sr-only">Buscar comunidad</label>
            <input
              id="community-search"
              name="q"
              type="search"
              className="input"
              placeholder="Buscar juego o género…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </form>
        </Reveal>

        <p className="sr-only" aria-live="polite">
          {list.length === 1 ? "1 comunidad encontrada" : `${list.length} comunidades encontradas`}
        </p>

        {list.length > 0 ? (
          <div className="communities__grid">
            {list.map((c, i) => (
              <CartridgeCard key={c.id} community={c} index={i} />
            ))}
          </div>
        ) : (
          <div className="communities__empty">
            <p className="pixel">Game over</p>
            <p>No hay comunidades que coincidan con tu búsqueda.</p>
            <button type="button" className="btn btn--sm" onClick={() => { setQuery(""); setPlatform("Todas"); }}>
              Ver todas
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
