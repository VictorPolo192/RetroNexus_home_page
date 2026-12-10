import { useRef, useState } from "react";
import { useUI } from "../../context/UIContext";
import { COMMUNITIES } from "../../data/communities";
import Modal from "../ui/Modal";
import Icon from "../ui/Icon";
import Logo from "../ui/Logo";
import "./Auth.css";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USER_RE = /^[A-Za-z0-9_]{3,16}$/;

function validate(mode, v) {
  const e = {};
  if (mode === "register") {
    if (!v.username.trim()) e.username = "Elige un nombre de jugador.";
    else if (!USER_RE.test(v.username.trim())) e.username = "De 3 a 16 caracteres: letras, números o guion bajo.";
  }
  if (!v.email.trim()) e.email = "Escribe tu correo electrónico.";
  else if (!EMAIL_RE.test(v.email.trim())) e.email = "Ese correo no parece válido. Ejemplo: nombre@correo.com";
  if (!v.password) e.password = "Escribe una contraseña.";
  else if (v.password.length < 8) e.password = "La contraseña necesita al menos 8 caracteres.";
  if (mode === "register" && !v.terms) e.terms = "Tienes que aceptar las normas para continuar.";
  return e;
}

const EMPTY = { username: "", email: "", password: "", game: "", terms: false };

function AuthForm({ mode, setMode }) {
  const { openRules } = useUI();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const formRef = useRef(null);
  const isRegister = mode === "register";

  const set = (field) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [field]: value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
  };

  const switchMode = (next) => {
    setMode(next);
    setErrors({});
    setResult(null);
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(mode, values);
    setErrors(found);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      formRef.current?.querySelector(`[name="${firstBad}"]`)?.focus();
      setResult(null);
      return;
    }
    // Todavía no hay servidor de cuentas: no se envía ni se guarda nada.
    setValues((v) => ({ ...v, password: "" }));
    setResult(
      isRegister
        ? `¡Todo correcto, ${values.username.trim()}! El registro aún no está conectado a un servidor, así que no se ha enviado ni guardado ningún dato.`
        : "Datos con formato correcto. El inicio de sesión aún no está conectado a un servidor, así que no se ha enviado ningún dato."
    );
  };

  const fieldProps = (name) => ({
    name,
    id: `auth-${name}`,
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `auth-${name}-error` : undefined
  });
  const error = (name) => errors[name] && <p id={`auth-${name}-error`} className="field__error">{errors[name]}</p>;

  return (
    <>
      <div className="auth__head">
        <Logo size={44} />
        <h2 id="auth-title">{isRegister ? "Crea tu cuenta" : "Bienvenido de nuevo"}</h2>
        <p>{isRegister ? "Únete a las comunidades retro sin spoilers." : "Continúa tu partida donde la dejaste."}</p>
      </div>

      <div className="auth__tabs" role="tablist" aria-label="Tipo de acceso">
        {[["login", "Iniciar sesión"], ["register", "Registrarse"]].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            aria-controls="auth-form"
            onClick={() => switchMode(id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                switchMode(mode === "login" ? "register" : "login");
              }
            }}
            tabIndex={mode === id ? 0 : -1}
          >
            {label}
          </button>
        ))}
      </div>

      <form id="auth-form" ref={formRef} className="auth__form" role="tabpanel" onSubmit={submit} noValidate>
        {isRegister && (
          <div className="field">
            <label htmlFor="auth-username">Nombre de jugador</label>
            <input className="input" type="text" autoComplete="username" maxLength={16} value={values.username} onChange={set("username")} {...fieldProps("username")} />
            {error("username") || <p className="field__hint">De 3 a 16 caracteres: letras, números o guion bajo.</p>}
          </div>
        )}

        <div className="field">
          <label htmlFor="auth-email">Correo electrónico</label>
          <input className="input" type="email" autoComplete="email" value={values.email} onChange={set("email")} {...fieldProps("email")} />
          {error("email")}
        </div>

        <div className="field">
          <label htmlFor="auth-password">Contraseña</label>
          <div className="auth__pass">
            <input
              className="input"
              type={showPass ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              value={values.password}
              onChange={set("password")}
              {...fieldProps("password")}
            />
            <button type="button" className="auth__toggle" onClick={() => setShowPass((s) => !s)} aria-pressed={showPass}>
              {showPass ? "Ocultar" : "Mostrar"}
            </button>
          </div>
          {error("password") || (isRegister && <p className="field__hint">Mínimo 8 caracteres.</p>)}
        </div>

        {isRegister && (
          <>
            <div className="field">
              <label htmlFor="auth-game">Tu juego retro favorito <span className="field__hint">(opcional)</span></label>
              <select className="input" value={values.game} onChange={set("game")} {...fieldProps("game")}>
                <option value="">Elige uno</option>
                {COMMUNITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="field field--check">
              <input type="checkbox" checked={values.terms} onChange={set("terms")} {...fieldProps("terms")} />
              <label htmlFor="auth-terms">
                Acepto las{" "}
                <button type="button" className="auth__link" onClick={openRules}>normas de la comunidad</button>
              </label>
              {error("terms")}
            </div>
          </>
        )}

        <button type="submit" className="btn btn--primary btn--block btn--lg">
          {isRegister ? "Crear cuenta" : "Entrar"}
        </button>

        {result && (
          <p className="auth__result" role="status">
            <Icon name="check" /> {result}
          </p>
        )}
      </form>

      <p className="auth__switch">
        {isRegister ? "¿Ya tienes cuenta?" : "¿Aún no tienes cuenta?"}{" "}
        <button type="button" className="auth__link" onClick={() => switchMode(isRegister ? "login" : "register")}>
          {isRegister ? "Inicia sesión" : "Regístrate gratis"}
        </button>
      </p>
    </>
  );
}

export default function AuthModal() {
  const { authMode, openAuth, closeAuth } = useUI();
  return (
    <Modal open={Boolean(authMode)} onClose={closeAuth} labelledBy="auth-title" className="auth">
      <div className="modal__panel">
        <button type="button" className="icon-btn modal__close" onClick={closeAuth} aria-label="Cerrar">
          <Icon name="close" />
        </button>
        <AuthForm mode={authMode} setMode={openAuth} />
      </div>
    </Modal>
  );
}
