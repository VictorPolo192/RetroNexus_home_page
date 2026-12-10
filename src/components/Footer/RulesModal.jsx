import { useUI } from "../../context/UIContext";
import Modal from "../ui/Modal";
import Icon from "../ui/Icon";

const RULES = [
  { title: "Marca tus spoilers", text: "Si hablas de algo que pasa más adelante, indica el checkpoint. El escudo hace el resto, pero tu ayuda cuenta." },
  { title: "Pistas antes que soluciones", text: "Cuando alguien esté atascado, ofrece primero una pista. Deja que descubra el juego por sí mismo." },
  { title: "Respeto ante todo", text: "Nada de insultos, acoso ni discriminación. Todo el mundo empezó alguna vez su primera partida." },
  { title: "Juego legal", text: "No compartas enlaces a ROMs ni a contenido pirata. Hablamos de juegos, no los distribuimos." },
  { title: "Avisa si algo falla", text: "Si ves un spoiler sin filtrar o un comportamiento inadecuado, repórtalo al equipo de moderación." }
];

export default function RulesModal() {
  const { rulesOpen, closeRules } = useUI();

  return (
    <Modal open={rulesOpen} onClose={closeRules} labelledBy="rules-title" className="rules">
      <div className="modal__panel">
        <button type="button" className="icon-btn modal__close" onClick={closeRules} aria-label="Cerrar">
          <Icon name="close" />
        </button>
        <p className="kicker">Reglas del juego</p>
        <h2 id="rules-title" className="rules__title">Normas de la comunidad</h2>
        <ol className="rules__list">
          {RULES.map((r, i) => (
            <li key={r.title}>
              <span className="pixel">{i + 1}</span>
              <div>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn--primary btn--block" onClick={closeRules}>Entendido</button>
      </div>
    </Modal>
  );
}
