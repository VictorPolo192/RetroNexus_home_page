import { useEffect, useState } from "react";

/** useState que se guarda en localStorage (si el navegador lo permite) */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Sin almacenamiento disponible: el valor vive solo en memoria */
    }
  }, [key, value]);

  return [value, setValue];
}
