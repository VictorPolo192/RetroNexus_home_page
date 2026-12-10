import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App";

/** Genera el HTML de la página en tiempo de compilación (prerender) */
export function render() {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
