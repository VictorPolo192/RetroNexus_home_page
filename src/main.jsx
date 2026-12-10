import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
// Los estilos globales van primero para que los de cada componente puedan sobrescribirlos
import "./styles/global.css";
import App from "./App";

const container = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// En producción el HTML ya viene prerenderizado: React solo lo "hidrata".
// En desarrollo (npm run dev) el contenedor está vacío y se renderiza desde cero.
if (container.hasChildNodes()) hydrateRoot(container, app);
else createRoot(container).render(app);
