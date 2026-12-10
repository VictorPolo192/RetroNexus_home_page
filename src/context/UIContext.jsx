import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useWebMCP } from "../hooks/useWebMCP";
import { getCommunity } from "../data/communities";
import { scrollToId } from "../utils/helpers";

/* Estado global de la interfaz: ventanas abiertas, avisos y comunidades a las que te has unido. */
const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [authMode, setAuthMode] = useState(null); // null | "login" | "register"
  const [exploreOpen, setExploreOpen] = useState(false);
  const [communityId, setCommunityId] = useState(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [demoGame, setDemoGame] = useState("super-metroid");
  const [toasts, setToasts] = useState([]);
  const [joined, setJoined] = useLocalStorage("rn:joined", []);

  const toast = useCallback((message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((list) => [...list, { id, message }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3600);
  }, []);

  const toggleJoin = useCallback(
    (id) => {
      const c = getCommunity(id);
      const isMember = joined.includes(id);
      setJoined(isMember ? joined.filter((x) => x !== id) : [...joined, id]);
      toast(isMember ? `Has salido de ${c.short}.` : `Te has unido a ${c.short}. Se guarda en este navegador.`);
    },
    [joined, setJoined, toast]
  );

  const openCommunity = useCallback((id) => {
    setExploreOpen(false);
    setCommunityId(id);
  }, []);

  /** Lleva al usuario a la demo del escudo con un juego concreto */
  const goToShield = useCallback((id) => {
    setDemoGame(id);
    setCommunityId(null);
    setExploreOpen(false);
    setTimeout(() => scrollToId("escudo"), 80);
  }, []);

  // Herramientas para agentes de IA del navegador (WebMCP)
  useWebMCP({ openCommunity, goToShield });

  const value = useMemo(
    () => ({
      authMode, openAuth: setAuthMode, closeAuth: () => setAuthMode(null),
      exploreOpen, openExplore: () => setExploreOpen(true), closeExplore: () => setExploreOpen(false),
      communityId, openCommunity, closeCommunity: () => setCommunityId(null),
      rulesOpen, openRules: () => setRulesOpen(true), closeRules: () => setRulesOpen(false),
      demoGame, setDemoGame, goToShield,
      joined, toggleJoin,
      toasts, toast
    }),
    [authMode, exploreOpen, communityId, openCommunity, rulesOpen, demoGame, goToShield, joined, toggleJoin, toasts, toast]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
