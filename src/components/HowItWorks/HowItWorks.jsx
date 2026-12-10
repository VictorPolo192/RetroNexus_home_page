import { useInView } from "../../hooks/useInView";
import Icon from "../ui/Icon";
import Reveal from "../ui/Reveal";
import "./HowItWorks.css";

const LEVELS = [
  {
    world: "1-1",
    icon: "joystick",
    title: "Elige tu videojuego",
    text: "Busca entre las comunidades y entra en la de tu clásico favorito. Puedes unirte a todas las que quieras.",
    color: "var(--violet)"
  },
  {
    world: "1-2",
    icon: "map",
    title: "Indica tu progreso",
    text: "Marca en qué punto de la partida estás. Cuando avances, lo actualizas en un segundo.",
    color: "var(--gold)"
  },
  {
    world: "1-3",
    icon: "shield",
    title: "Participa sin miedo",
    text: "La IA filtra los mensajes e imágenes posteriores a tu progreso. Tú solo tienes que charlar y disfrutar.",
    color: "var(--mint)"
  }
];

export default function HowItWorks() {
  const [mapRef, inView] = useInView(0.3);

  return (
    <section id="como-funciona" className="section how" aria-labelledby="how-title">
      <div className="container">
        <Reveal className="section-head section-head--center">
          <p className="kicker">Tutorial</p>
          <h2 id="how-title" className="section-title">Así funciona, en <em>tres niveles</em></h2>
          <p className="section-lead">Sin manuales ni configuraciones raras. En un par de minutos estás dentro.</p>
        </Reveal>

        <div ref={mapRef} className={`how__map ${inView ? "is-playing" : ""}`}>
          <div className="how__path" aria-hidden="true">
            <span className="how__runner" />
          </div>
          <ol className="how__levels">
            {LEVELS.map((l, i) => (
              <li key={l.world} className="level" style={{ "--level-color": l.color, "--delay": `${i * 160}ms` }}>
                <span className="level__node pixel" aria-hidden="true">{i + 1}</span>
                <div className="level__card">
                  <p className="level__world pixel">World {l.world}</p>
                  <span className="level__icon"><Icon name={l.icon} /></span>
                  <h3>{l.title}</h3>
                  <p>{l.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="how__goal pixel" aria-hidden="true">
            <Icon name="star" /> ¡Partida guardada!
          </p>
        </div>

        <div className="how__cta">
          <a href="#comunidades" className="btn btn--primary">Empezar por el nivel 1</a>
          <a href="#escudo" className="btn">Probar el escudo</a>
        </div>
      </div>
    </section>
  );
}
