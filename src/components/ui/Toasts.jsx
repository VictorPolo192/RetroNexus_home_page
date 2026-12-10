import { useUI } from "../../context/UIContext";
import Icon from "./Icon";

export default function Toasts() {
  const { toasts } = useUI();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toast">
          <Icon name="sparkle" />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
