/* Content primitives for the marketing, resource and legal pages.

   Same visual language as the homepage (components/home): soft 16–20px
   containers with a hairline, sentence-case labels, one accent. Each
   Section is a two-column grid at lg — heading and lede on the left (sticky
   while the right scrolls), the content on the right. */

/* ── section rhythm ────────────────────────────────────────────────── */

export function Section({
  n,
  title,
  lede,
  children,
}: {
  n?: number;
  title: string;
  lede?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const hasContent = Boolean(children);

  return (
    <section
      className={[
        "border-t border-white/[0.06] pt-12",
        hasContent ? "lg:grid lg:grid-cols-[minmax(0,19rem)_1fr] lg:gap-14" : "",
      ].join(" ")}
    >
      <div className={hasContent ? "lg:sticky lg:top-28 lg:self-start" : ""}>
        {n !== undefined && (
          <p className="numeric text-body-13 font-[500] text-accent">
            {String(n).padStart(2, "0")}
          </p>
        )}
        <h2 className="mt-2 text-title-24 text-ink">{title}</h2>
        {lede && (
          <p className="mt-3 max-w-[40ch] text-body-15 text-ink-secondary">
            {lede}
          </p>
        )}
      </div>

      {hasContent && <div className="mt-8 lg:mt-0">{children}</div>}
    </section>
  );
}

/* the shared container for every table-like block below */
const BOX =
  "overflow-hidden rounded-[18px] border border-white/[0.07] bg-white/[0.02]";

/* ── label / value table ──────────────────────────────────────────── */
export function SpecTable({
  rows,
  caption,
}: {
  rows: [string, React.ReactNode][];
  caption?: string;
}) {
  return (
    <div className={BOX}>
      {caption && (
        <p className="border-b border-white/[0.06] px-5 py-3 text-body-13 font-[500] text-ink-muted">
          {caption}
        </p>
      )}
      <table className="w-full border-collapse text-left">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-white/[0.06] last:border-0">
              <th
                scope="row"
                className="w-[36%] px-5 py-4 align-top text-body-13 font-[500] text-ink-muted first-letter:uppercase sm:w-[30%]"
              >
                {k}
              </th>
              <td className="px-5 py-4 align-top text-body-15 text-ink-secondary">
                {v}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── two-column contrast table ─────────────────────────────────────
   Left = "what others do / what we don't", right = "what we do". */
export function ContrastTable({
  left,
  right,
  rows,
}: {
  left: string;
  right: string;
  rows: [React.ReactNode, React.ReactNode][];
}) {
  return (
    <div className={`${BOX} overflow-x-auto`}>
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th scope="col" className="w-1/2 px-5 py-3.5 text-body-13 font-[500] text-ink-muted first-letter:uppercase">
              {left}
            </th>
            <th scope="col" className="w-1/2 border-l border-white/[0.06] bg-accent/[0.05] px-5 py-3.5 text-body-13 font-[550] text-accent first-letter:uppercase">
              {right}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([l, r], i) => (
            <tr key={i} className="border-b border-white/[0.06] last:border-0">
              <th scope="row" className="px-5 py-4 align-top text-left text-body-15 font-normal text-ink-muted">
                {l}
              </th>
              <td className="border-l border-white/[0.06] px-5 py-4 align-top text-body-15 text-ink-secondary">
                {r}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── feature matrix (pricing) ─────────────────────────────────────── */
export function MatrixTable({
  cols,
  rows,
  firstLabel = "Feature",
}: {
  cols: string[];
  rows: [string, ...boolean[]][];
  firstLabel?: string;
}) {
  return (
    <div className={`${BOX} overflow-x-auto`}>
      <table className="w-full min-w-[32rem] border-collapse text-left">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th scope="col" className="px-5 py-4 text-body-13 font-[500] text-ink-muted">
              {firstLabel}
            </th>
            {cols.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={[
                  "w-[22%] border-l border-white/[0.06] px-4 py-4 text-center text-body-13 first-letter:uppercase",
                  i === 0 ? "bg-accent/[0.06] font-[550] text-accent" : "font-[500] text-ink-muted",
                ].join(" ")}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const [label, ...cells] = r;
            return (
              <tr key={label} className="border-b border-white/[0.06] transition-colors duration-150 last:border-0 hover:bg-white/[0.02]">
                <th scope="row" className="px-5 py-3.5 text-left text-body-15 font-normal text-ink-secondary">
                  {label}
                </th>
                {cells.map((on, i) => (
                  <td
                    key={i}
                    className={[
                      "border-l border-white/[0.06] px-4 py-3.5 text-center",
                      i === 0 ? "bg-accent/[0.035]" : "",
                    ].join(" ")}
                  >
                    {on ? (
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent/15 align-middle">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M20 6L9 17l-5-5" />
                        </svg>
                        <span className="sr-only">Included</span>
                      </span>
                    ) : (
                      <span className="text-ink-faint">
                        <span aria-hidden>—</span>
                        <span className="sr-only">Not included</span>
                      </span>
                    )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ── stat band ─────────────────────────────────────────────────────── */
export function StatBand({ items }: { items: { k: string; v: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((s) => (
        <div key={s.k} className="surface-premium flex flex-col-reverse rounded-[18px] px-5 py-5">
          <dt className="mt-1.5 text-body-13 text-ink-muted first-letter:uppercase">{s.k}</dt>
          <dd className="numeric text-title-32 text-ink">{s.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── question / answer rows ────────────────────────────────────────── */
export function QARows({
  items,
}: {
  items: { q: string; a: React.ReactNode }[];
}) {
  return (
    <div className={BOX}>
      {items.map((f) => (
        <div key={f.q} className="border-b border-white/[0.06] px-5 py-5 last:border-0 sm:px-6">
          <p className="text-body-17 font-[500] text-ink">{f.q}</p>
          <p className="mt-2 max-w-[64ch] text-body-15 text-ink-secondary">{f.a}</p>
        </div>
      ))}
    </div>
  );
}
