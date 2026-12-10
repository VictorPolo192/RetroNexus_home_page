export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Desplaza la página hasta la sección con ese id */
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

/** Minúsculas y sin tildes, para búsquedas */
export const normalize = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** 12480 -> "12.480" */
export const formatNumber = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/** Color estable para el avatar de un usuario */
const AVATAR_COLORS = ["#6a55ff", "#22a565", "#ff4f64", "#ffcc33", "#3d8bd4", "#c46bff", "#ff8a3d"];
export function avatarColor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}
