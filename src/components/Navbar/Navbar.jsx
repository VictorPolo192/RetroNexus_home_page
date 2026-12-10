import { useEffect, useState } from "react";
import { useUI } from "../../context/UIContext";
import Logo from "../ui/Logo";
import Icon from "../ui/Icon";
import "./Navbar.css";

const LINKS = [
  { id: "comunidades", label: "Comunidades" },
  { id: "como-funciona", label: "Cómo funciona" }
];
const SPY_IDS = ["inicio", "comunidades", "escudo", "como-funciona", "actividad", "salon", "unete"];

export default function Navbar() {
  const { openAuth, openExplore } = useUI();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");

  // Sombra de la barra al hacer scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Sección activa (scroll spy)
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    SPY_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  // Menú móvil: Escape para cerrar, bloqueo de scroll y cierre al ensanchar la ventana
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    const mq = window.matchMedia("(min-width: 1081px)");
    const onMq = (e) => e.matches && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    document.documentElement.classList.add("is-locked");
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      document.documentElement.classList.remove("is-locked");
    };
  }, [menuOpen]);

  // Atajo Ctrl/Cmd + K para Explorar
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openExplore();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openExplore]);

  const close = () => setMenuOpen(false);
  const current = (id) => (active === id ? "page" : undefined);

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "is-open" : ""}`}>
      <div className="container nav__inner">
        <a href="#inicio" className="nav__logo" onClick={close} aria-label="RetroNexus, ir al inicio">
          <Logo />
          <span className="nav__brand">Retro<span>Nexus</span></span>
        </a>

        <nav id="menu-principal" className="nav__menu" aria-label="Principal">
          <ul className="nav__links">
            <li><a href="#inicio" aria-current={current("inicio")} onClick={close}>Inicio</a></li>
            <li>
              <button type="button" className="nav__explore" onClick={() => { close(); openExplore(); }}>
                <Icon name="search" /> Explorar <kbd>Ctrl K</kbd>
              </button>
            </li>
            {LINKS.map((l) => (
              <li key={l.id}>
                <a href={`#${l.id}`} aria-current={current(l.id)} onClick={close}>{l.label}</a>
              </li>
            ))}
          </ul>
          <div className="nav__actions">
            <button type="button" className="btn btn--ghost" onClick={() => { close(); openAuth("login"); }}>
              Iniciar sesión
            </button>
            <button type="button" className="btn btn--primary" onClick={() => { close(); openAuth("register"); }}>
              Registrarse
            </button>
          </div>
        </nav>

        <button
          type="button"
          className="icon-btn nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="menu-principal"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMenuOpen((o) => !o)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}
