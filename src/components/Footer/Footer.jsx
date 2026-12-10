import { useUI } from "../../context/UIContext";
import Logo from "../ui/Logo";
import Icon from "../ui/Icon";
import "./Footer.css";

/* Perfiles de ejemplo: enlazan a la portada de cada red */
const SOCIAL = [
  { name: "Discord", short: "DC", href: "https://discord.com" },
  { name: "YouTube", short: "YT", href: "https://www.youtube.com" },
  { name: "Instagram", short: "IG", href: "https://www.instagram.com" },
  { name: "Twitch", short: "TW", href: "https://www.twitch.tv" }
];

export default function Footer() {
  const { openAuth, openExplore, openRules } = useUI();

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <a href="#inicio" className="footer__logo"><Logo size={32} /><span className="pixel">Retro<span>Nexus</span></span></a>
          <p>La plataforma de comunidades de videojuegos retro donde puedes hablar de tus clásicos sin miedo a los spoilers.</p>
          <ul className="footer__social" aria-label="Redes sociales">
            {SOCIAL.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" title={s.name}>
                  <span className="pixel" aria-hidden="true">{s.short}</span>
                  <span className="sr-only">{s.name} (perfil de ejemplo, se abre en otra pestaña)</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="footer__fine">Redes de ejemplo: de momento enlazan a la portada de cada plataforma.</p>
        </div>

        <nav aria-label="Plataforma" className="footer__col">
          <h3 className="pixel">Plataforma</h3>
          <ul>
            <li><a href="#comunidades">Comunidades</a></li>
            <li><a href="#escudo">Escudo anti-spoilers</a></li>
            <li><a href="#actividad">Actividad</a></li>
            <li><a href="#salon">Ranking y retos</a></li>
            <li><a href="/developers">API para desarrolladores</a></li>
          </ul>
        </nav>

        <nav aria-label="Ayuda" className="footer__col">
          <h3 className="pixel">Ayuda</h3>
          <ul>
            <li><a href="#como-funciona">Cómo funciona</a></li>
            <li><button type="button" onClick={openRules}>Normas de la comunidad</button></li>
            <li><button type="button" onClick={openExplore}>Explorar catálogo</button></li>
            <li><a href="/about">Sobre RetroNexus</a></li>
            <li><a href="/contact">Contacto</a></li>
            <li><a href="/privacy">Privacidad</a></li>
          </ul>
        </nav>

        <nav aria-label="Cuenta" className="footer__col">
          <h3 className="pixel">Cuenta</h3>
          <ul>
            <li><button type="button" onClick={() => openAuth("register")}>Crear cuenta</button></li>
            <li><button type="button" onClick={() => openAuth("login")}>Iniciar sesión</button></li>
          </ul>
        </nav>
      </div>

      <div className="container footer__bottom">
        <p>© {new Date().getFullYear()} RetroNexus · Proyecto de DAW 2</p>
        <p>
          <Icon name="joystick" /> Hecho por fans de los juegos retro. Los nombres de los juegos pertenecen a sus respectivos propietarios.
        </p>
      </div>
    </footer>
  );
}
