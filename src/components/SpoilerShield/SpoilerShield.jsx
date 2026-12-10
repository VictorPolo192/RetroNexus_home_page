import { useEffect, useRef, useState } from "react";
import { useUI } from "../../context/UIContext";
import { CHECKPOINTS, SHIELD_GAMES } from "../../data/shield";
import { getCommunity } from "../../data/communities";
import { normalize } from "../../utils/helpers";
import Reveal from "../ui/Reveal";
import Icon from "../ui/Icon";
import PixelCover from "../ui/PixelCover";
import ShieldMessage from "./ShieldMessage";
import ProgressTrack from "./ProgressTrack";
import "./SpoilerShield.css";

const GAME_IDS = Object.keys(SHIELD_GAMES);
const HINTS = {
  "super-metroid": "¿Cómo se vence a Ridley?",
  "zelda-oot": "La espada maestra está en…",
  "pokemon-rb": "El campeón de la Liga es…"
};

/** Simulación local: sitúa un texto en un checkpoint buscando palabras clave */
function classify(gameId, text) {
  const t = normalize(text);
  const kw = SHIELD_GAMES[gameId].keywords;
  for (let cp = kw.length - 1; cp > 0; cp--) {
    if (kw[cp].some((k) => t.includes(normalize(k)))) return cp;
  }
  return 0;
}

export default function SpoilerShield() {
  const { demoGame, setDemoGame } = useUI();
  const [progress, setProgress] = useState(0);
  const [shieldOn, setShieldOn] = useState(true);
  const [revealed, setRevealed] = useState(() => new Set());
  const [extra, setExtra] = useState({});
  const [scanKey, setScanKey] = useState(0);
  const [draft, setDraft] = useState("");
  const [feedback, setFeedback] = useState(null);
  const scrollRef = useRef(null);
  const scrollToEnd = useRef(false);

  // Cada cambio de juego, progreso o escudo vuelve a "analizar" el chat
  useEffect(() => {
    setRevealed(new Set());
    setScanKey((k) => k + 1);
  }, [demoGame, progress, shieldOn]);

  const messages = [...SHIELD_GAMES[demoGame].messages, ...(extra[demoGame] ?? [])];

  useEffect(() => {
    if (scrollToEnd.current && scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      scrollToEnd.current = false;
    }
  }, [messages.length]);

  const rows = messages.map((m, i) => {
    const key = `${demoGame}-${i}`;
    const ahead = m.cp > progress;
    const hidden = shieldOn && ahead && !revealed.has(key);
    const decision = !ahead ? "Visible" : !shieldOn ? "Sin filtrar" : hidden ? "Filtrado" : "Revelado por ti";
    return { m, key, ahead, hidden, decision };
  });
  const hiddenCount = rows.filter((r) => r.hidden).length;

  const setReveal = (key, value) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      value ? next.add(key) : next.delete(key);
      return next;
    });

  const send = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) {
      setFeedback({ type: "error", text: "Escribe un mensaje antes de enviarlo." });
      return;
    }
    const cp = classify(demoGame, text);
    setExtra((prev) => ({ ...prev, [demoGame]: [...(prev[demoGame] ?? []), { user: "Tú", text, cp, mine: true }] }));
    setDraft("");
    scrollToEnd.current = true;
    setFeedback(
      cp === 0
        ? { type: "ok", text: "Sin spoilers detectados: lo verá todo el mundo." }
        : { type: "warn", text: `El escudo lo sitúa en «${CHECKPOINTS[cp]}». Quien no haya llegado ahí lo verá filtrado.` }
    );
  };

  const game = getCommunity(demoGame);

  return (
    <section id="escudo" className="section shield" aria-labelledby="shield-title">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <p className="kicker">La función estrella</p>
          <h2 id="shield-title" className="section-title">El escudo <em>anti-spoilers</em></h2>
          <p className="section-lead">
            Pruébalo tú: elige un juego, mueve tu progreso y mira cómo reacciona el chat. Todo lo que ocurra
            más adelante queda filtrado, también las imágenes.
          </p>
        </Reveal>

        <Reveal className="shield__console" delay={100}>
          {/* ----- Controles ----- */}
          <div className="shield__controls">
            <fieldset className="ctrl">
              <legend className="ctrl__label"><span className="ctrl__step pixel">1</span> Elige un juego</legend>
              <div className="game-picker">
                {GAME_IDS.map((id) => {
                  const c = getCommunity(id);
                  return (
                    <label key={id} className="game-picker__item">
                      <input type="radio" name="shield-game" value={id} checked={demoGame === id} onChange={() => setDemoGame(id)} />
                      <span className="game-picker__card">
                        <PixelCover id={id} />
                        <span>{c.short}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="ctrl">
              <p className="ctrl__label" id="progress-label"><span className="ctrl__step pixel">2</span> ¿Hasta dónde has llegado?</p>
              <ProgressTrack value={progress} onChange={setProgress} labelledBy="progress-label" />
            </div>

            <div className="ctrl ctrl--row">
              <p className="ctrl__label" id="switch-label"><span className="ctrl__step pixel">3</span> Escudo anti-spoilers</p>
              <button
                type="button"
                role="switch"
                aria-checked={shieldOn}
                aria-labelledby="switch-label"
                className="switch"
                onClick={() => setShieldOn((v) => !v)}
              >
                <span className="switch__thumb" />
                <span className="switch__text pixel">{shieldOn ? "ON" : "OFF"}</span>
              </button>
            </div>

            <dl className="shield__stats">
              <div><dt>Mensajes visibles</dt><dd className="pixel">{messages.length - hiddenCount}</dd></div>
              <div className="is-filtered"><dt>Spoilers filtrados</dt><dd className="pixel">{hiddenCount}</dd></div>
            </dl>
          </div>

          {/* ----- Chat ----- */}
          <div className="shield__chat">
            <div className="chat__bar">
              <span className="chat__title">
                <span className="chat__hash pixel">#</span>general · {game.short}
              </span>
              <span className={`tag ${shieldOn ? "tag--mint" : "tag--cherry"}`}>
                <Icon name="shield" /> {shieldOn ? "Escudo activo" : "Escudo apagado"}
              </span>
            </div>

            <div className="chat__scroll" ref={scrollRef}>
              <span key={scanKey} className="chat__scan" aria-hidden="true" />
              <ul className="chat__list">
                {rows.map((r) => (
                  <ShieldMessage
                    key={r.key}
                    message={r.m}
                    gameId={demoGame}
                    ahead={r.ahead}
                    hidden={r.hidden}
                    shieldOn={shieldOn}
                    onReveal={() => setReveal(r.key, true)}
                    onHide={() => setReveal(r.key, false)}
                  />
                ))}
              </ul>
            </div>

            <p className="sr-only" aria-live="polite">
              {hiddenCount === 1 ? "1 mensaje filtrado" : `${hiddenCount} mensajes filtrados`} para el progreso {CHECKPOINTS[progress]}.
            </p>

            <form className="chat__composer" onSubmit={send}>
              <label htmlFor="shield-input" className="sr-only">Escribe un mensaje de prueba</label>
              <input
                id="shield-input"
                className="input"
                maxLength={160}
                autoComplete="off"
                placeholder={`Prueba: «${HINTS[demoGame]}»`}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" className="btn btn--primary">
                <Icon name="send" /> <span className="chat__send-text">Enviar</span>
                <span className="sr-only"> mensaje</span>
              </button>
            </form>
            {feedback && <p className={`chat__feedback is-${feedback.type}`} role="status">{feedback.text}</p>}
          </div>

          {/* ----- Registro de decisiones ----- */}
          <div className="shield__log">
            <div className="log__head">
              <h3 className="pixel">Así decide el escudo</h3>
              <p>Tu partida: <strong>{CHECKPOINTS[progress]}</strong></p>
            </div>
            <div className="log__table-wrap">
              <table className="log__table">
                <thead>
                  <tr><th scope="col">Autor</th><th scope="col">Habla de</th><th scope="col">Decisión</th></tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key}>
                      <td>{r.m.user}</td>
                      <td>{CHECKPOINTS[r.m.cp]}</td>
                      <td><span className={`decision decision--${r.decision === "Visible" ? "ok" : r.decision === "Filtrado" ? "block" : "warn"}`}>{r.decision}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="log__note">
              Demo local: la clasificación se simula con palabras clave. En RetroNexus la hará un modelo de IA
              que analizará texto e imágenes.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
