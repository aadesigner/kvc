import { Fragment, type ReactNode } from "react";

/**
 * Tiny inline markup for translated strings so word order stays in the translator's hands:
 *   <g>gradient text</g>   <b>bold</b>   <br/>
 */
export function rich(input: string): ReactNode {
  const parts = input.split(/(<g>[\s\S]*?<\/g>|<b>[\s\S]*?<\/b>|<br\s*\/?>)/g);
  return parts.map((p, i) => {
    if (!p) return null;
    if (p.startsWith("<g>")) return <span key={i} className="grad-text">{p.slice(3, -4)}</span>;
    if (p.startsWith("<b>")) return <b key={i}>{p.slice(3, -4)}</b>;
    if (/^<br/.test(p)) return <br key={i} />;
    return <Fragment key={i}>{p}</Fragment>;
  });
}
