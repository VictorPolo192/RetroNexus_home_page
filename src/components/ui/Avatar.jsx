import { avatarColor } from "../../utils/helpers";

export default function Avatar({ name, size = "md" }) {
  const bg = avatarColor(name);
  const dark = bg === "#ffcc33";
  return (
    <span
      className={`avatar avatar--${size}`}
      style={{ "--avatar-bg": bg, "--avatar-ink": dark ? "#140f2b" : "#fff" }}
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
