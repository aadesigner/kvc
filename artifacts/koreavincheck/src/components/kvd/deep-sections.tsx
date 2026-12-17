/** Long-form prose sections (heading, paragraphs and/or titled items) used on the brand and listing-site pages. */
export type DeepSection = { h: string; p?: string[]; items?: [string, string][] };

export function DeepSections({ sections, id }: { sections: DeepSection[]; id: string }) {
  return (
    <section className="sec" aria-labelledby={`${id}-0`}>
      <div className="wrap seo-layout" style={{ gridTemplateColumns: "1fr" }}>
        <article className="prose" style={{ maxWidth: 820 }}>
          {sections.map((s, i) => (
            <div key={s.h}>
              <h2 id={`${id}-${i}`}>{s.h}</h2>
              {s.p?.map((para) => (
                <p key={para.slice(0, 40)}>{para}</p>
              ))}
              {s.items?.map(([title, text]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
