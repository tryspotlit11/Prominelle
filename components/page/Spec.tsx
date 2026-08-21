/* Spec-sheet primitives for the marketing and legal pages.

   Layout pattern: each Section is a two-column grid at lg:
     left  — number + title + lede, sticky while right scrolls
     right — the data table (SpecTable, ContrastTable, etc.)

   This matches the homepage Gatekeepers / TheArtifact pattern so
   sub-pages feel like the same instrument, not a different product. */

/* ── section rhythm ────────────────────────────────────────────────── */

export function Section({
  n,
  title,
  lede,
  children,
}: {
  n: number;
  title: string;
  lede?: string;
  children?: React.ReactNode;
}) {
  const hasContent = Boolean(children);

  return (
    <section
      className={[
        "border-t border-hairline pt-10",
        hasContent
          ? "lg:grid lg:grid-cols-[minmax(0,20rem)_1fr] lg:gap-14"
          : "",
      ].join(" ")}
    >
      {/* left: numbering + heading + lede — sticky on large screens */}
      <div className={hasContent ? "lg:sticky lg:top-24 lg:self-start" : ""}>
        <div className="flex items-baseline gap-3">
          <span className="label-mono numeric shrink-0 text-accent">
            [{String(n).padStart(2, "0")}]
          </span>
          <h2 className="text-title-20 text-ink">{title}</h2>
        </div>
        {lede && (
          <p className="mt-3.5 max-w-[42ch] text-body-15 text-ink-secondary">
            {lede}
          </p>
        )}
      </div>

      {/* right: data */}
      {hasContent && <div className="mt-8 lg:mt-0">{children}</div>}
    </section>
  );
}

/* ── label / value table ────────────────────────────────────────────
   Outlined box, nothing filled. The label column used to carry a grey
   plate; the row label already reads as a header from its mono casing and
   dimmer ink, so the fill was adding a large area of grey to earn a
   distinction the type had already made. Same rule as the app panels:
   structure comes from borders, hierarchy from type. */
export function SpecTable({
  rows,
  caption,
}: {
  rows: [string, React.ReactNode][];
  caption?: string;
}) {
  return (
    <div className="border border-hairline">
      {caption && (
        <p className="label-mono border-b border-hairline px-4 py-2.5 text-ink-faint">
          {caption}
        </p>
      )}
      <table className="w-full border-collapse text-left">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-hairline last:border-0">
              <th
                scope="row"
                className="label-mono w-[38%] px-4 py-4 align-top font-normal text-ink-faint sm:w-[30%]"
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

/* ── two-column contrast table ──────────────────────────────────────
   Left = "what we don't", right = "what we do instead". The header
   row is plated so the two columns are immediately legible. */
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
    <div className="overflow-x-auto border border-hairline">
      <table className="w-full min-w-[34rem] border-collapse text-left">
        <thead>
          <tr className="border-b border-hairline">
            <th
              scope="col"
              className="label-mono w-1/2 px-4 py-3 font-normal text-ink-faint"
            >
              {left}
            </th>
            <th
              scope="col"
              className="label-mono w-1/2 border-l border-hairline px-4 py-3 font-normal text-accent"
            >
              {right}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([l, r], i) => (
            <tr key={i} className="border-b border-hairline last:border-0">
              <th
                scope="row"
                className="px-4 py-4 text-left text-body-15 font-normal text-ink-muted align-top"
              >
                {l}
              </th>
              <td className="border-l border-hairline px-4 py-4 text-body-15 text-ink-secondary align-top">
                {r}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── feature matrix (pricing) ───────────────────────────────────────
   "beta — free" column is accent-tinted; "paid — later" is neutral.
   Column separator borders make the plan split readable at a glance. */
export function MatrixTable({
  cols,
  rows,
}: {
  cols: string[];
  rows: [string, ...boolean[]][];
}) {
  return (
    <div className="overflow-x-auto border border-hairline">
      <table className="w-full min-w-[32rem] border-collapse text-left">
        <thead>
          <tr className="border-b border-hairline">
            <th
              scope="col"
              className="label-mono px-4 py-3.5 font-normal text-ink-faint"
            >
              capability
            </th>
            {cols.map((c, i) => (
              <th
                key={c}
                scope="col"
                className={[
                  "label-mono w-[22%] border-l border-hairline px-4 py-3.5 text-center font-normal",
                  /* the free column gets the only tint on the page — a
                     trace of accent, not a grey plate */
                  i === 0
                    ? "bg-accent/[0.05] text-accent"
                    : "text-ink-faint",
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
              <tr
                key={label}
                className="border-b border-hairline last:border-0 transition-colors duration-150 hover:bg-white/[0.018]"
              >
                <th
                  scope="row"
                  className="px-4 py-3.5 text-left text-body-15 font-normal text-ink-secondary"
                >
                  {label}
                </th>
                {cells.map((on, i) => (
                  <td
                    key={i}
                    className={[
                      "border-l border-hairline px-4 py-3.5 text-center",
                      i === 0 && on ? "bg-accent/[0.04]" : "",
                    ].join(" ")}
                  >
                    {on ? (
                      <span
                        className="inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle"
                        aria-label="included"
                      />
                    ) : (
                      <span className="text-ink-faint" aria-label="not included">
                        —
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

/* ── stat band ──────────────────────────────────────────────────────
   Full border box wrapping the grid — consistent with the other
   table primitives on the same page. */
export function StatBand({ items }: { items: { k: string; v: string }[] }) {
  return (
    <dl className="grid grid-cols-2 border border-hairline sm:grid-cols-4">
      {items.map((s, i) => (
        <div
          key={s.k}
          className={[
            "px-5 py-6 border-hairline",
            i < 2 ? "border-b sm:border-b-0" : "",
            i % 2 === 0 || i === items.length - 1 ? "" : "border-r",
            "sm:border-r last:border-r-0",
          ].join(" ")}
        >
          <dd className="numeric text-title-32 text-ink">{s.v}</dd>
          <dt className="label-mono mt-2 text-ink-faint">{s.k}</dt>
        </div>
      ))}
    </dl>
  );
}

/* ── question / answer rows ─────────────────────────────────────────
   Numbered questions so the list scans — same instrument aesthetic
   as the rest of the page rather than an accordion widget. */
export function QARows({
  items,
}: {
  items: { q: string; a: React.ReactNode }[];
}) {
  return (
    <div className="border border-hairline">
      {items.map((f, i) => (
        <div
          key={f.q}
          className="flex gap-5 border-b border-hairline px-5 py-5 last:border-0"
        >
          <span className="label-mono numeric shrink-0 pt-0.5 text-ink-faint">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <p className="text-body-15 font-[510] text-ink">{f.q}</p>
            <p className="mt-2 max-w-[64ch] text-body-15 text-ink-secondary">
              {f.a}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
