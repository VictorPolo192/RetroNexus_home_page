import { useState } from "react";
import { useUI } from "../../context/UIContext";
import { getCommunity } from "../../data/communities";
import { useLocalStorage } from "../../hooks/useLocalStorage";
import Avatar from "../ui/Avatar";
import Icon from "../ui/Icon";
import PixelCover from "../ui/PixelCover";
import HoldToReveal from "../ui/HoldToReveal";

export default function PostCard({ post: p }) {
  const { openCommunity } = useUI();
  const c = getCommunity(p.community);
  const [reactions, setReactions] = useLocalStorage(`rn:post:${p.id}`, { like: false, gg: false });
  const [revealed, setRevealed] = useState(false);
  const hidden = Boolean(p.spoiler) && !revealed;

  const toggle = (type) => setReactions((r) => ({ ...r, [type]: !r[type] }));
  const likes = p.likes + (reactions.like ? 1 : 0);
  const ggs = p.gg + (reactions.gg ? 1 : 0);

  return (
    <li className="post" style={{ "--accent": c.accent }}>
      <div className="post__head">
        <Avatar name={p.user} size="lg" />
        <div className="post__who">
          <b>{p.user}</b>
          <span>
            en{" "}
            <button type="button" className="post__community" onClick={() => openCommunity(c.id)}>{c.short}</button>
            {" · "}{p.time}
          </span>
        </div>
        <span className={`tag ${p.spoiler ? "tag--cherry" : ""}`}>{p.spoiler ? `Spoiler · ${p.spoiler}` : p.type}</span>
      </div>

      <div className={`shielded ${hidden ? "is-hidden" : ""}`}>
        <div className="shielded__content" aria-hidden={hidden || undefined}>
          <p className="post__text">{p.text}</p>
          {p.image && (
            <div className="post__image">
              <PixelCover id={p.community} />
            </div>
          )}
        </div>
      </div>
      {p.spoiler && (
        <div className="post__spoiler">
          {hidden ? (
            <>
              <span><Icon name="shield" /> Filtrado: habla del {p.spoiler.toLowerCase()}.</span>
              <HoldToReveal onReveal={() => setRevealed(true)} />
            </>
          ) : (
            <button type="button" className="rehide" onClick={() => setRevealed(false)}>Volver a ocultar</button>
          )}
        </div>
      )}

      <div className="post__actions">
        <button
          type="button"
          className="react react--like"
          aria-pressed={reactions.like}
          aria-label={`Me gusta, ${likes}`}
          onClick={() => toggle("like")}
        >
          <Icon name="heart" /> {likes}
        </button>
        <button
          type="button"
          className="react react--gg"
          aria-pressed={reactions.gg}
          aria-label={`GG, ${ggs}`}
          onClick={() => toggle("gg")}
        >
          <Icon name="gg" /> {ggs}
        </button>
        <span className="react react--static"><Icon name="chat" /> {p.replies} respuestas</span>
      </div>
    </li>
  );
}
