import { useRef, useState } from "react";
import Icon from "./Icon";

const HOLD_MS = 700;

/**
 * Botón para ver un spoiler. Con ratón o dedo hay que mantenerlo pulsado
 * (evita destapar algo por accidente). Con teclado basta con Enter o Espacio.
 */
export default function HoldToReveal({ onReveal, label = "Mantén pulsado para ver" }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);

  const start = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      onReveal();
    }, HOLD_MS);
  };
  const cancel = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };

  return (
    <button
      type="button"
      className={`hold ${holding ? "is-holding" : ""}`}
      style={{ "--hold-ms": `${HOLD_MS}ms` }}
      onPointerDown={start}
      onPointerUp={cancel}
      onPointerLeave={cancel}
      onPointerCancel={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        if (e.detail === 0) onReveal(); // activado con teclado
      }}
      aria-label="Mostrar spoiler"
    >
      <span className="hold__fill" aria-hidden="true" />
      <Icon name="eye" />
      <span>{label}</span>
    </button>
  );
}
