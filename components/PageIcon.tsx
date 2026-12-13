// Round icon badge at the top of text pages (privacy, terms, accessibility, 404).
import Icon from "./Icon";
import s from "./PageIcon.module.css";

const A11yGlyph = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="4.5" r="1.8" /><path d="M5 8.5l7 1.5 7-1.5M12 10v5l-3 6M12 15l3 6" />
  </svg>
);

export default function PageIcon({ name }: { name: "shield" | "doc" | "a11y" | "gavel" }) {
  return <span className={s.ic} aria-hidden="true">{name === "a11y" ? <A11yGlyph /> : <Icon name={name} size={30} />}</span>;
}
