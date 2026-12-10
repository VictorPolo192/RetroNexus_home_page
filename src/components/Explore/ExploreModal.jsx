import { useEffect, useMemo, useRef, useState } from "react";
import { useUI } from "../../context/UIContext";
import { COMMUNITIES, PLATFORMS, GENRES } from "../../data/communities";
import { formatNumber, normalize, scrollToId } from "../../utils/helpers";
import Modal from "../ui/Modal";
import Icon from "../ui/Icon";
import PixelCover from "../ui/PixelCover";
import "./Explore.css";

const SHORTCUTS = [
  { id: "escudo", label: "Escudo anti-spoilers", icon: "shield" },
  { id: "como-funciona", label: "Cómo funciona", icon: "map" },
  { id: "actividad", label: "Actividad reciente", icon: "chat" },
  { id: "salon", label: "Ranking y retos", icon: "trophy" }
];

function ExploreContent() {
  const { closeExplore, openCommunity } = useUI();
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState("Todas");
  const [genre, setGenre] = useState("Todos");
  const inputRef = useRef(null);

  useEffect(() => inputRef.current?.focus(), []);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return COMMUNITIES.filter(
      (c) =>
        (platform === "Todas" || c.platform === platform) &&
        (genre === "Todos" || c.genre === genre) &&
        (!q || normalize(`${c.name} ${c.platform} ${c.genre} ${c.year}`).includes(q))
    );
  }, [query, platform, genre]);

  const goSection = (id) => {
    closeExplore();
    setTimeout(() => scrollToId(id), 60);
  };

  return (
    <div className="modal__panel explore">
      <form
        className="explore__search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (results[0]) openCommunity(results[0].id);
        }}
      >
        <Icon name="search" />
        <label htmlFor="explore-input" className="sr-only">Buscar en RetroNexus</label>
        <input
          id="explore-input"
          ref={inputRef}
          type="search"
          placeholder="Busca un juego, una consola o un género…"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="button" className="icon-btn" onClick={closeExplore} aria-label="Cerrar">
          <Icon name="close" />
        </button>
      </form>

      <div className="explore__body">
        <h2 id="explore-title" className="sr-only">Explorar RetroNexus</h2>
        <div className="explore__filters">
          <div className="chips" role="group" aria-label="Consola">
            {PLATFORMS.map((p) => (
              <button key={p} type="button" className="chip" aria-pressed={platform === p} onClick={() => setPlatform(p)}>{p}</button>
            ))}
          </div>
          <div className="chips" role="group" aria-label="Género">
            {GENRES.map((g) => (
              <button key={g} type="button" className="chip" aria-pressed={genre === g} onClick={() => setGenre(g)}>{g}</button>
            ))}
          </div>
        </div>

        <p className="explore__count" aria-live="polite">
          {results.length === 1 ? "1 comunidad" : `${results.length} comunidades`}
          {query && results.length > 0 && <span> · pulsa Enter para abrir la primera</span>}
        </p>

        {results.length > 0 ? (
          <ul className="explore__results">
            {results.map((c) => (
              <li key={c.id}>
                <button type="button" className="explore__item" style={{ "--accent": c.accent }} onClick={() => openCommunity(c.id)}>
                  <span className="explore__thumb"><PixelCover id={c.id} /></span>
                  <span className="explore__info">
                    <b>{c.name}</b>
                    <small>{c.platform} · {c.genre} · {formatNumber(c.members)} miembros</small>
                  </span>
                  <Icon name="arrow-up" className="explore__arrow" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="explore__empty">Ningún cartucho coincide. Prueba con otra búsqueda o quita algún filtro.</p>
        )}

        <h3 className="explore__sub pixel">Atajos</h3>
        <ul className="explore__shortcuts">
          {SHORTCUTS.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => goSection(s.id)}>
                <Icon name={s.icon} /> {s.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function ExploreModal() {
  const { exploreOpen, closeExplore } = useUI();
  return (
    <Modal open={exploreOpen} onClose={closeExplore} variant="sheet" labelledBy="explore-title">
      <ExploreContent />
    </Modal>
  );
}
