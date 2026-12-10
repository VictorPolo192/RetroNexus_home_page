import { useEffect, useRef } from "react";
import "./Modal.css";

/* Contador global para bloquear el scroll de la página mientras haya ventanas abiertas */
let openCount = 0;

/**
 * Ventana modal basada en <dialog> nativo: trae foco atrapado y cierre con Escape.
 * variant: "center" | "drawer" | "sheet"
 */
export default function Modal({ open, onClose, labelledBy, variant = "center", className = "", children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    openCount += 1;
    document.documentElement.classList.add("is-locked");
    return () => {
      openCount -= 1;
      if (openCount <= 0) {
        openCount = 0;
        document.documentElement.classList.remove("is-locked");
      }
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={`modal modal--${variant} ${className}`}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose(); // clic fuera del panel
      }}
    >
      {open && children}
    </dialog>
  );
}
