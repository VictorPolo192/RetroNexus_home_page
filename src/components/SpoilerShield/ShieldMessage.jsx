import { CHECKPOINTS } from "../../data/shield";
import Avatar from "../ui/Avatar";
import Icon from "../ui/Icon";
import PixelCover from "../ui/PixelCover";
import HoldToReveal from "../ui/HoldToReveal";

export default function ShieldMessage({ message: m, gameId, ahead, hidden, shieldOn, onReveal, onHide }) {
  const exposed = ahead && !shieldOn;

  return (
    <li className={`smsg ${m.mine ? "is-mine" : ""} ${exposed ? "is-exposed" : ""}`}>
      <Avatar name={m.user} />
      <div className="smsg__main">
        <div className="smsg__head">
          <b>{m.user}</b>
          <span className={`cp-chip ${ahead ? "is-ahead" : ""}`}>
            {ahead && <Icon name="lock" />}
            {CHECKPOINTS[m.cp]}
          </span>
        </div>

        <div className={`shielded ${hidden ? "is-hidden" : ""}`}>
          <div className="shielded__content" aria-hidden={hidden || undefined}>
            <p>{m.text}</p>
            {m.image && (
              <div className="smsg__image">
                <PixelCover id={gameId} />
              </div>
            )}
          </div>
          {hidden && (
            <span className="shielded__label pixel">
              <Icon name="shield" /> Filtrado {m.image ? "· texto e imagen" : ""}
            </span>
          )}
        </div>

        {ahead && shieldOn && (
          <div className="smsg__actions">
            {hidden ? (
              <HoldToReveal onReveal={onReveal} />
            ) : (
              <button type="button" className="rehide" onClick={onHide}>Volver a ocultar</button>
            )}
          </div>
        )}
        {exposed && <p className="smsg__warning"><Icon name="flame" /> Sin escudo: este mensaje revela algo que aún no has jugado.</p>}
      </div>
    </li>
  );
}
