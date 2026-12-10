import { useUI } from "../../context/UIContext";
import Icon from "../ui/Icon";
import CrtChat from "./CrtChat";
import "./Hero.css";

export default function Hero() {
  const { openAuth } = useUI();

  return (
    <section id="inicio" className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__glow hero__glow--a" />
        <div className="hero__glow hero__glow--b" />
        <div className="hero__floor" />
        {Array.from({ length: 7 }, (_, i) => <span key={i} className={`hero__star hero__star--${i + 1}`} />)}
      </div>

      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__pill">
            <span className="tag tag--mint">Nuevo</span>
            Escudo anti-spoilers con IA
          </p>
          <h1 id="hero-title">
            Vuelve a tus clásicos.{" "}
            <span className="hero__accent">Sin que nadie te cuente el final.</span>
          </h1>
          <p className="hero__lead">
            RetroNexus reúne a quienes siguen jugando a Zelda, Pokémon o Metroid. Marca tu partida guardada
            y la IA filtrará cada mensaje e imagen que vaya más allá de tu progreso.
          </p>
          <div className="hero__cta">
            <a className="btn btn--primary btn--lg" href="#comunidades">
              <Icon name="joystick" /> Explorar comunidades
            </a>
            <button type="button" className="btn btn--light btn--lg" onClick={() => openAuth("register")}>
              Crear mi cuenta
            </button>
          </div>
          <ul className="hero__perks">
            <li><Icon name="chat" /> Un chat por cada juego</li>
            <li><Icon name="shield" /> Filtra textos e imágenes</li>
            <li><Icon name="trophy" /> Retos con recompensas</li>
          </ul>
        </div>

        <div className="hero__visual">
          <CrtChat />
          <div className="save-slot" aria-hidden="true">
            <p className="save-slot__head pixel">Slot 1 · Guardado</p>
            <p className="save-slot__game">Ocarina of Time</p>
            <div className="save-slot__bar"><i /></div>
            <p className="save-slot__meta">Progreso: <strong>Primer tramo</strong></p>
          </div>
          <div className="shield-badge" aria-hidden="true">
            <Icon name="shield" />
            <span className="pixel">IA ON</span>
          </div>
        </div>
      </div>
    </section>
  );
}
