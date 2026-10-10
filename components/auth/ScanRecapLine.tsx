"use client";

import { useEffect, useState } from "react";
import { loadPreview } from "@/lib/scan-storage";
import { questionCount } from "@/lib/scan-setup";

/* One quiet line under the scope: what's waiting to be scanned, read back
   from the visitor's confirmed setup. Renders nothing if the setup isn't in
   this browser — the scope already shows their site. */
export default function ScanRecapLine({ domain }: { domain: string }) {
  const [line, setLine] = useState("");

  useEffect(() => {
    const p = loadPreview(domain);
    if (!p) return;
    const rivals = p.competitors;
    const vs =
      rivals.length === 0
        ? ""
        : rivals.length <= 2
          ? ` vs ${rivals.join(" and ")}`
          : ` vs ${rivals.slice(0, 2).join(", ")} and ${rivals.length - 2} more`;
    setLine(`${p.brand.brandName}${vs}, ${questionCount(p)} questions`);
  }, [domain]);

  if (!line) return null;
  return <p className="mt-4 text-body-13 text-ink-muted">{line}</p>;
}
