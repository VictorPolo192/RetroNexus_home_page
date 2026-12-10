import { useEffect, useState } from "react";
import { useUI } from "../../context/UIContext";
import { useInView } from "../../hooks/useInView";
import { prefersReducedMotion } from "../../utils/helpers";
import Icon from "../ui/Icon";
import "./FinalCta.css";

export default function FinalCta() {
  const { openAuth } = useUI();
  const [ref, inView] = useInView(0.4);
  const [count, setCount] = useState(9);

  // Cuenta atrás arcade "CONTINUE?" (solo cuando la sección está a la vista)
  useEffect(() => {
    if (!inView || prefersReducedMotion()) return;
    const id = setInterval(() => setCount((c) => (c === 0 ? 9 : c - 1)), 1000);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <section id="unete" className="final" aria-labelledby="final-title" ref={ref}>
      <div className="container">
        <div className="final__screen">
          <div className="final__arcade" aria-hidden="true">
            <span className="pixel final__continue">Continue?</span>
            <span key={count} className="pixel final__count">{count}</span>
          </div>
          <div className="final__copy">
            <h2 id="final-title">Tu próxima partida es mejor <span>en compañía</span></h2>
            <p>
              Crea tu cuenta, guarda tu progreso en cada juego y entra en comunidades donde nadie te arruinará
              el final. Insertar moneda no hace falta.
            </p>
            <div className="final__cta">
              <button type="button" className="btn btn--gold btn--lg" onClick={() => openAuth("register")}>
                <Icon name="coin" /> Crear mi cuenta
              </button>
              <button type="button" className="btn btn--ghost btn--lg" onClick={() => openAuth("login")}>
                Ya tengo cuenta
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
