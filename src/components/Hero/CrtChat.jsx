import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../../utils/helpers";

/* Conversación que se reproduce en bucle dentro de la tele del hero */
const SCRIPT = [
  { user: "Kai", text: "¿Alguien más jugando Ocarina este finde?" },
  { user: "Mía", text: "¡Yo! Acabo de llegar al rancho." },
  { user: "Leo", text: "Esperad a ver lo que pasa en el templo del...", spoiler: true },
  { user: "Kai", text: "Gracias, escudo. Prefiero descubrirlo yo." },
  { user: "Mía", text: "¿Partida conjunta el sábado?" }
];

export default function CrtChat() {
  // Empieza igual en servidor y navegador; la animación arranca al montar
  const [count, setCount] = useState(1);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(SCRIPT.length);
      return;
    }
    const id = setInterval(() => setCount((c) => (c >= SCRIPT.length + 2 ? 1 : c + 1)), 1500);
    return () => clearInterval(id);
  }, []);

  const visible = SCRIPT.slice(0, Math.min(count, SCRIPT.length));

  return (
    <div className="crt" role="img" aria-label="Televisor retro con el chat de una comunidad en el que un mensaje con spoiler aparece tapado por el escudo">
      <div className="crt__antenna" />
      <div className="crt__body">
        <div className="crt__screen">
          <div className="crt__header pixel">
            <span>#general</span>
            <span><i className="live-dot" /> 532 online</span>
          </div>
          <ul className="crt__chat">
            {visible.map((m, i) => (
              <li key={i} className={`crt__msg ${m.spoiler ? "is-spoiler" : ""}`}>
                <b className="pixel">{m.user}</b>
                <span className="crt__text">{m.text}</span>
                {m.spoiler && <em className="crt__stamp pixel">Spoiler filtrado</em>}
              </li>
            ))}
          </ul>
          <span className="crt__cursor pixel">▌</span>
        </div>
        <div className="crt__panel">
          <span className="crt__brand pixel">RetroNexus</span>
          <span className="crt__grill" />
          <span className="crt__knob" />
          <span className="crt__knob" />
          <span className="crt__led" />
        </div>
      </div>
      <div className="crt__feet"><span /><span /></div>
    </div>
  );
}
