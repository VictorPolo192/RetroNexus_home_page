import { useUI } from "../../context/UIContext";
import { getCommunity } from "../../data/communities";
import { CHECKPOINTS } from "../../data/shield";
import { formatNumber } from "../../utils/helpers";
import Modal from "../ui/Modal";
import PixelCover from "../ui/PixelCover";
import Icon from "../ui/Icon";

export default function CommunityDrawer() {
  const { communityId, closeCommunity, joined, toggleJoin, goToShield } = useUI();
  const c = communityId ? getCommunity(communityId) : null;
  const isMember = c && joined.includes(c.id);

  return (
    <Modal open={Boolean(c)} onClose={closeCommunity} variant="drawer" labelledBy="drawer-title">
      {c && (
        <div className="modal__panel drawer" style={{ "--accent": c.accent }}>
          <button type="button" className="icon-btn modal__close" onClick={closeCommunity} aria-label="Cerrar">
            <Icon name="close" />
          </button>
          <div className="drawer__cover">
            <PixelCover id={c.id} />
          </div>

          <div className="drawer__body">
            <div className="drawer__tags">
              <span className="tag">{c.platform}</span>
              <span className="tag tag--gold">{c.year}</span>
              <span className="tag tag--mint">{c.genre}</span>
            </div>
            <h2 id="drawer-title" className="drawer__title">{c.name}</h2>
            <p className="drawer__blurb">{c.blurb}</p>

            <dl className="drawer__stats">
              <div><dt>Miembros</dt><dd>{formatNumber(c.members)}</dd></div>
              <div><dt>En línea</dt><dd><i className="live-dot" /> {formatNumber(c.online)}</dd></div>
              <div><dt>Chat</dt><dd>#general</dd></div>
            </dl>

            <h3 className="drawer__sub pixel">Temas calientes</h3>
            <ul className="drawer__topics">
              {c.topics.map((t) => (
                <li key={t}><Icon name="flame" /> {t}</li>
              ))}
            </ul>

            <h3 className="drawer__sub pixel">Checkpoints de progreso</h3>
            <p className="drawer__note">Elige uno al entrar y el escudo filtrará todo lo que ocurra después.</p>
            <ol className="drawer__checkpoints">
              {CHECKPOINTS.map((cp, i) => (
                <li key={cp}><span className="pixel">{i + 1}</span>{cp}</li>
              ))}
            </ol>

            <div className="drawer__actions">
              <button type="button" className={`btn ${isMember ? "btn--mint" : "btn--primary"}`} onClick={() => toggleJoin(c.id)}>
                {isMember ? <><Icon name="check" /> Ya eres miembro · Salir</> : "Unirme a la comunidad"}
              </button>
              {c.hasDemo && (
                <button type="button" className="btn btn--light" onClick={() => goToShield(c.id)}>
                  <Icon name="shield" /> Probar el escudo con este juego
                </button>
              )}
            </div>
            <p className="drawer__fine">
              Mientras no exista el servidor de cuentas, unirte a una comunidad se guarda solo en este navegador.
            </p>
          </div>
        </div>
      )}
    </Modal>
  );
}
