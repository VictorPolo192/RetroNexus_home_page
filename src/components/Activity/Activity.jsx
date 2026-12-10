import { useState } from "react";
import { useUI } from "../../context/UIContext";
import { POSTS, TRENDING, PLAYING_NOW } from "../../data/activity";
import { getCommunity } from "../../data/communities";
import Reveal from "../ui/Reveal";
import Avatar from "../ui/Avatar";
import Icon from "../ui/Icon";
import PostCard from "./PostCard";
import "./Activity.css";

const FEED_COMMUNITIES = [...new Set(POSTS.map((p) => p.community))];

export default function Activity() {
  const { openCommunity } = useUI();
  const [filter, setFilter] = useState("all");
  const posts = filter === "all" ? POSTS : POSTS.filter((p) => p.community === filter);

  return (
    <section id="actividad" className="section activity" aria-labelledby="act-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="kicker">En directo</p>
          <h2 id="act-title" className="section-title">Lo que se cuece en <em>las comunidades</em></h2>
          <p className="section-lead">
            Preguntas, logros, intercambios y debates. Y sí: aquí también los spoilers llegan filtrados.
          </p>
        </Reveal>

        <div className="activity__layout">
          <div className="activity__feed">
            <div className="chips" role="group" aria-label="Filtrar publicaciones por comunidad">
              <button type="button" className="chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Todo</button>
              {FEED_COMMUNITIES.map((id) => (
                <button key={id} type="button" className="chip" aria-pressed={filter === id} onClick={() => setFilter(id)}>
                  {getCommunity(id).short}
                </button>
              ))}
            </div>
            <ul className="feed">
              {posts.map((p) => <PostCard key={p.id} post={p} />)}
            </ul>
          </div>

          <aside className="activity__side" aria-label="Resumen de actividad">
            <Reveal className="side-card">
              <h3 className="side-card__title"><Icon name="flame" /> Temas en tendencia</h3>
              <ol className="trending">
                {TRENDING.map((t, i) => (
                  <li key={t.tag}>
                    <button type="button" onClick={() => setFilter(t.community)} aria-label={`Ver publicaciones de ${getCommunity(t.community).short} (${t.tag})`}>
                      <span className="trending__pos pixel">{i + 1}</span>
                      <span className="trending__text">
                        <b>{t.tag}</b>
                        <small>{getCommunity(t.community).short} · {t.posts} mensajes hoy</small>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal className="side-card" delay={100}>
              <h3 className="side-card__title"><i className="live-dot" /> Jugando ahora</h3>
              <ul className="playing">
                {PLAYING_NOW.map((p) => {
                  const c = getCommunity(p.community);
                  return (
                    <li key={p.user}>
                      <Avatar name={p.user} size="sm" />
                      <span className="playing__user">{p.user}</span>
                      <button type="button" className="playing__game" style={{ "--accent": c.accent }} onClick={() => openCommunity(c.id)}>
                        {c.short}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}
