import { useEffect, useRef, useState } from "react";

/**
 * useState que se guarda en localStorage (si el navegador lo permite).
 * El primer render usa siempre `initialValue` para que coincida con el HTML
 * prerenderizado; el valor guardado se carga justo después de montar.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw));
    } catch {
      /* Sin almacenamiento disponible: el valor vive solo en memoria */
    }
  }, [key]);

  useEffect(() => {
    // La primera vez no escribe: aún no se ha aplicado el valor leído
    if (!loaded.current) {
      loaded.current = true;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Sin almacenamiento disponible */
    }
  }, [key, value]);

  return [value, setValue];
}
