/* Iconos pixel art (rejilla 16x16) */
const PATHS = {
  shield: "M4 1h8v1h2v7h-1v2h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V2h2zm1 3v5h1v1h1v1h2v-1h1V9h1V4z",
  search: "M4 1h5v1h1v1h1v5h-1v1H9v1H4V9H3V8H2V3h1V2h1zm1 2v1H4v3h1v1h3V7h1V4H8V3zm5 7h2v1h1v1h1v2h-2v-1h-1v-1h-1z",
  menu: "M1 3h14v2H1zm0 4h14v2H1zm0 4h14v2H1z",
  close: "M3 2h2v1h1v1h1v1h2V4h1V3h1V2h2v2h-1v1h-1v1h-1v1H9v2h1v1h1v1h1v1h1v2h-2v-1h-1v-1H9v-1H7v1H6v1H5v1H3v-2h1v-1h1v-1h1V9h1V7H6V6H5V5H4V4H3z",
  heart: "M3 2h3v1h1v1h2V3h1V2h3v1h1v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3V9H2V8H1V4h1V3h1z",
  chat: "M2 2h12v1h1v7h-1v1H8v1H7v1H6v1H4v-3H2v-1H1V3h1z",
  star: "M7 1h2v3h1v1h5v2h-1v1h-2v1h1v3h1v2h-2v-1h-2v-1H7v1H5v1H3v-2h1V9h1V8H3V7H1V5h5V4h1z",
  trophy: "M3 1h10v1h2v4h-1v1h-2v1h-1v1H9v2h2v1h1v3H4v-3h1v-1h2V9H6V8H5V7H3V6H2V5H1V2h2zm0 2v2h1V3zm9 0v2h1V3z",
  users: "M4 2h3v1h1v3H7v1H4V6H3V3h1zm6 1h2v1h1v2h-1v1h-2V6H9V4h1zM2 9h7v1h1v4H1v-4h1zm9 0h3v1h1v3h-4z",
  "arrow-up": "M7 1h2v1h1v1h1v1h1v1h1v1h1v2H9v7H7V8H2V6h1V5h1V4h1V3h1V2h1z",
  send: "M1 1h2v1h2v1h2v1h2v1h2v1h2v1h2v2h-2v1h-2v1H9v1H7v1H5v1H3v1H1V9h7V7H1z",
  check: "M13 3h2v2h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H8v1H7v1H5v-1H4v-1H3V9H2V8H1V6h2v1h1v1h1v1h2V8h1V7h1V6h1V5h1V4h1V3z",
  joystick: "M6 1h4v1h1v3h-1v1H9v3h4v1h1v4h-1v1H3v-1H2v-4h1V9h4V6H6V5H5V2h1zM4 11v1h3v-1z",
  map: "M1 3h3v1h2V3h4v1h2V3h3v11h-3v-1h-2v1H6v-1H4v1H1zm5 2v7h4V5z",
  flame: "M7 1h2v2h1v1h1v1h1v2h1v4h-1v2h-1v1h-1v1H6v-1H5v-1H4v-2H3V7h1V6h1v2h1V5h1z",
  lock: "M5 1h6v1h1v4h1v9H3V6h1V2h1zm1 2v3h4V3zm1 6v3h2V9z",
  eye: "M5 3h6v1h2v1h1v1h1v4h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1V6h1V5h1V4h2zm2 3v1H6v2h1v1h2V9h1V7H9V6z",
  coin: "M5 1h6v1h2v2h1v8h-1v2h-2v1H5v-1H3v-2H2V4h1V2h2zm2 3v8h2V4z",
  gg: "M1 4h5v2H3v4h2V9H4V8h3v4H1zm8 0h5v2h-3v4h2V9h-1V8h3v4H9z",
  sparkle: "M7 0h2v4h1v1h1v1h4v2h-4v1h-1v1H9v4H7v-4H6V9H5V8H1V6h4V5h1V4h1z",
  external: "M9 1h6v6h-2V5h-1v1h-1v1h-1v1H9v1H8V8H7V7h1V6h1V5h1V4h1V3H9zM1 3h6v2H3v8h8V9h2v6H1z"
};

export default function Icon({ name, size, className = "", title }) {
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-hidden={title ? undefined : "true"}
      role={title ? "img" : undefined}
      fillRule="evenodd"
      shapeRendering="crispEdges"
    >
      {title && <title>{title}</title>}
      <path d={PATHS[name]} />
    </svg>
  );
}
