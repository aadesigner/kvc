import { memo } from "react";
import { cn } from "@/lib/utils";

/** Icon sprite from the design reference. Mounted once inside the public Layout. */
export const KvdSprite = memo(function KvdSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <symbol id="logo" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="18" fill="#2F5BEA" />
          <path d="M2 20 A18 18 0 0 1 38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20 Z" fill="#E63946" />
          <path d="M38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20" fill="none" stroke="#fff" strokeWidth="3.2" />
          <path d="M38 20 A9 9 0 0 1 20 20 A9 9 0 0 0 2 20" fill="none" stroke="#F5B83D" strokeWidth="1.1" strokeDasharray="2.2 2.2" />
        </symbol>
        <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></symbol>
        <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></symbol>
        <symbol id="i-alert" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M12 3.5 2.8 19.5h18.4z" strokeLinejoin="round" /><path d="M12 10v4.2M12 17v.2" /></g></symbol>
        <symbol id="i-shield" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" strokeLinecap="round" /></g></symbol>
        <symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></symbol>
        <symbol id="i-lock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></g></symbol>
        <symbol id="i-wreck" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 15l2-5h9l3 3h3v4H3z" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="16.5" cy="17.5" r="1.8" /><path d="M9 5l1 3M14 4l-1 3" /></g></symbol>
        <symbol id="i-road" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M7 3 4 21M17 3l3 18M12 4v3M12 10.5v3M12 17v3" /></g></symbol>
        <symbol id="i-car" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11M3.5 11h17v6h-17z" /><circle cx="7.5" cy="14" r="1" fill="currentColor" /><circle cx="16.5" cy="14" r="1" fill="currentColor" /><path d="M5 17v2M19 17v2" /></g></symbol>
        <symbol id="i-plate" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2"><rect x="2.5" y="7" width="19" height="10" rx="2" /><path d="M6.5 12h4M13.5 12h4" strokeLinecap="round" /></g></symbol>
        <symbol id="i-gauge" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4.5 17a8.5 8.5 0 1 1 15 0" /><path d="M12 13l4-4" /><circle cx="12" cy="13" r="1.4" fill="currentColor" /></g></symbol>
        <symbol id="i-won" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6l3.5 12L12 8l4.5 10L20 6M3 11h18M3 14h18" /></g></symbol>
        <symbol id="i-camera" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></g></symbol>
        <symbol id="i-mail" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M4 7l8 6 8-6" /></g></symbol>
        <symbol id="i-grid" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></g></symbol>
        <symbol id="i-file" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></g></symbol>
        <symbol id="i-card" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 10h18M7 15h3" /></g></symbol>
        <symbol id="i-user" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5" /></g></symbol>
        <symbol id="i-out" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 16l4-4-4-4M19 12H9" /></g></symbol>
        <symbol id="i-down" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></g></symbol>
        <symbol id="i-share" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4" /></g></symbol>
        <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></symbol>
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill="#E63946" />
          <line x1="0" y1="0" x2="0" y2="7" stroke="#fff" strokeWidth="2.6" />
        </pattern>
      </defs>
    </svg>
  );
});

export type KvdIconName =
  | "logo" | "check" | "arrow" | "alert" | "shield" | "drop" | "lock" | "wreck" | "road" | "car"
  | "plate" | "gauge" | "won" | "camera" | "mail" | "grid" | "file" | "card" | "user" | "out"
  | "down" | "share" | "plus";

export function KvdIcon({
  name,
  size = 18,
  className,
  style,
}: {
  name: KvdIconName;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const id = name === "logo" ? "logo" : `i-${name}`;
  return (
    <svg width={size} height={size} aria-hidden="true" className={cn(className)} style={style}>
      <use href={`#${id}`} />
    </svg>
  );
}
