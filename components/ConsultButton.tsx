"use client";

// Opens the consultation popup. Falls back to scrolling to the page's form (#form) where no popup is mounted.
export default function ConsultButton({ area, className = "btn-gold", children }: { area?: string; className?: string; children: React.ReactNode }) {
  return (
    <a
      href="#form"
      className={className}
      data-track="consult"
      onClick={(e) => {
        if (!(window as unknown as { __yaPop?: boolean }).__yaPop) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("ya:consult", { detail: area }));
      }}
    >
      {children}
    </a>
  );
}
