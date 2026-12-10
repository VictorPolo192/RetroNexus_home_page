import { useRef, useState } from "react";
import { useUI } from "../../context/UIContext";
import { LEADERBOARD, QUESTS } from "../../data/hallOfFame";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import { formatNumber } from "../../utils/helpers";
import Reveal from "../ui/Reveal";
import Icon from "../ui/Icon";
import "./HallOfFame.css";

const TABS = [
  { id: "communities", label: "Comunidades" },
  { id: "players", label: "Jugadores" }
];

function Trend({ value }) {
  if (value > 0) return <span className="trend trend--up" title={`Sube ${value}`}>▲ {value}<span className="sr-only"> puestos arriba</span></span>;
  if (value < 0) return <span className="trend trend--down" title={`Baja ${-value}`}>▼ {-value}<span className="sr-only"> puestos abajo</span></span>;
  return <span className="trend trend--same" title="Se mantiene">=<span className="sr-only"> se mantiene</span></span>;
}

export default function HallOfFame() {
  const { toast } = useUI();
  const [tab, setTab] = useState("communities");
  const [accepted, setAccepted] = useLocalStorage("rn:quests", []);
  const tabRefs = useRef([]);

  const rows = LEADERBOARD[tab];
  const podium = [rows[1], rows[0], rows[2]]; // 2º · 1º · 3º
  const rest = rows.slice(3);
  const max = rows[0].points;
  const pointsInPlay = QUESTS.filter((q) => accepted.includes(q.id)).reduce((s, q) => s + q.points, 0);

  const onTabKey = (e, i) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  const toggleQuest = (q) => {
    const isOn = accepted.includes(q.id);
    setAccepted(isOn ? accepted.filter((id) => id !== q.id) : [...accepted, q.id]);
    if (!isOn) toast(`Reto aceptado: ${q.title} (+${q.points} pts).`);
  };

  return (
    <section id="salon" className="section hall" aria-labelledby="hall-title">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <p className="kicker">High score</p>
          <h2 id="hall-title" className="section-title">Salón de la fama <em>y retos</em></h2>
          <p className="section-lead">
            Cada semana premiamos a las comunidades y jugadores más activos. Suma puntos con los retos y canjéalos
            por insignias, marcos de perfil y temas pixel para tu chat.
          </p>
        </Reveal>

        <div className="hall__grid">
          {/* ----- Ranking ----- */}
          <Reveal className="board">
            <div className="board__top">
              <h3 className="board__title"><Icon name="trophy" /> Ranking semanal</h3>
              <div className="segmented" role="tablist" aria-label="Tipo de ranking">
                {TABS.map((t, i) => (
                  <button
                    key={t.id}
                    ref={(el) => (tabRefs.current[i] = el)}
                    role="tab"
                    id={`tab-${t.id}`}
                    aria-selected={tab === t.id}
                    aria-controls="board-panel"
                    tabIndex={tab === t.id ? 0 : -1}
                    onClick={() => setTab(t.id)}
                    onKeyDown={(e) => onTabKey(e, i)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div id="board-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab} className="board__panel">
              <ol className="podium" aria-label="Podio">
                {podium.map((r) => {
                  const pos = rows.indexOf(r) + 1;
                  return (
                    <li key={r.name} className={`podium__item podium__item--${pos}`}>
                      <span className="podium__crown" aria-hidden="true">{pos === 1 && <Icon name="star" />}</span>
                      <span className="podium__name">{r.name}</span>
                      <span className="podium__points pixel">{formatNumber(r.points)}</span>
                      <span className="podium__block pixel"><span className="sr-only">Puesto </span>{pos}</span>
                    </li>
                  );
                })}
              </ol>

              <ol className="board__list" start={4}>
                {rest.map((r, i) => (
                  <li key={r.name}>
                    <span className="board__pos pixel">{i + 4}</span>
                    <span className="board__name">
                      {r.name}
                      <span className="board__bar" aria-hidden="true"><i style={{ width: `${(r.points / max) * 100}%` }} /></span>
                    </span>
                    <Trend value={r.trend} />
                    <span className="board__points">{formatNumber(r.points)} pts</span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* ----- Retos ----- */}
          <Reveal className="quests" delay={100}>
            <div className="quests__top">
              <h3 className="board__title"><Icon name="star" /> Retos de la semana</h3>
              <p className="wallet" aria-live="polite">
                <Icon name="sparkle" />
                <span className="pixel">{formatNumber(pointsInPlay)}</span>
                <span className="wallet__label">pts en juego</span>
              </p>
            </div>
            <ul className="quests__list">
              {QUESTS.map((q) => {
                const on = accepted.includes(q.id);
                return (
                  <li key={q.id} className={`quest ${on ? "is-on" : ""}`}>
                    <span className="quest__icon"><Icon name={q.icon} /></span>
                    <div className="quest__body">
                      <p className="quest__title">{q.title} <span className={`quest__level quest__level--${q.level.toLowerCase()}`}>{q.level}</span></p>
                      <p className="quest__desc">{q.desc}</p>
                    </div>
                    <span className="quest__points pixel">+{q.points}</span>
                    <button
                      type="button"
                      className={`btn btn--sm ${on ? "btn--mint" : ""}`}
                      aria-pressed={on}
                      onClick={() => toggleQuest(q)}
                    >
                      {on && <Icon name="check" />}
                      {on ? "En curso" : "Aceptar"}
                      <span className="sr-only">: {q.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="quests__note">Los retos aceptados se guardan en este navegador hasta que haya cuentas de usuario.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
