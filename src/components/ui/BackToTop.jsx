import { useEffect, useState } from "react";
import Icon from "./Icon";
import { scrollToId } from "../../utils/helpers";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 900);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;
  return (
    <button type="button" className="back-to-top btn btn--gold" onClick={() => scrollToId("inicio")} aria-label="Volver arriba">
      <Icon name="arrow-up" />
    </button>
  );
}
