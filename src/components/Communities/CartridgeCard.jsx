import { useUI } from "../../context/UIContext";
import { formatNumber } from "../../utils/helpers";
import PixelCover from "../ui/PixelCover";
import Icon from "../ui/Icon";

export default function CartridgeCard({ community: c, index }) {
  const { openCommunity, joined, toggleJoin } = useUI();
  const isMember = joined.includes(c.id);

  return (
    <article className={`cart ${isMember ? "is-member" : ""}`} style={{ "--accent": c.accent, "--i": index }}>
      <div className="cart__shell" aria-hidden="true">
        <div className="cart__grip"><span /><span /><span /><span /><span /></div>
        <div className="cart__label">
          <PixelCover id={c.id} />
          <span className="cart__platform pixel">{c.platform}</span>
          {isMember && <span className="cart__member pixel"><Icon name="check" /> Unido</span>}
        </div>
      </div>

      <div className="cart__info">
        <p className="cart__meta">{c.genre} · {c.year}</p>
        <h3 className="cart__title">
          <button type="button" onClick={() => openCommunity(c.id)}>{c.name}</button>
        </h3>
        <p className="cart__blurb">{c.blurb}</p>
        <div className="cart__stats">
          <span><Icon name="users" /> {formatNumber(c.members)} miembros</span>
          <span><i className="live-dot" /> {formatNumber(c.online)} en línea</span>
        </div>
        <div className="cart__actions">
          <button type="button" className="btn btn--primary btn--sm" onClick={() => openCommunity(c.id)}>
            Ver comunidad
          </button>
          <button
            type="button"
            className={`btn btn--sm ${isMember ? "btn--mint" : ""}`}
            aria-pressed={isMember}
            onClick={() => toggleJoin(c.id)}
          >
            {isMember && <Icon name="check" />}
            {isMember ? "Unido" : "Unirme"}
            <span className="sr-only"> a {c.short}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
