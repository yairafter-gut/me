import type { IconKey } from "@/lib/areas";

const P: Record<IconKey | "phone" | "wa" | "check", string> = {
  car: "M5 17h14M6.5 17v2M17.5 17v2M4 13l1.6-4.6A2 2 0 0 1 7.5 7h9a2 2 0 0 1 1.9 1.4L20 13M4 13h16v4H4zM7.5 15h.01M16.5 15h.01",
  hardhat: "M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M10 8V5h4v3M12 5v4",
  shield: "M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM9 12l2 2 4-4",
  medal: "M8 3l4 6 4-6M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.5l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 14.8l2-.3z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  wheel: "M10 4.5a1.5 1.5 0 1 0 0-.01M10 7v6h6l2 5M10 10h5M7.5 10.5A5 5 0 1 0 14 18",
  child: "M12 7a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 10h8M12 10v5M9 21l3-6 3 6M6 13l2-3M18 13l-2-3",
  gavel: "M13 4l5 5M11 6l5 5M12 5l-6 6 3 3 6-6M7.5 12.5L3 17l2 2 4.5-4.5M13 21h8",
  brief: "M4 8h16v11H4zM9 8V5h6v3M4 13h16M11 13v2h2v-2",
  care: "M4 20v-8M4 16h16v4M20 16v-3a2 2 0 0 0-2-2h-7v5M7.5 13.5a1.5 1.5 0 1 0 0-.01M12 3v4M10 5h4",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  wa: "M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z",
  check: "M5 12l4 4 10-10",
};

export default function Icon({ name, size = 24 }: { name: keyof typeof P; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
