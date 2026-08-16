import type { ReactNode } from "react";
import Reveal from "@/components/motion/Reveal";

export default function SectionHeader({
  eyebrow,
  title,
  deck,
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  deck?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <Reveal className={className}>
      <div className={centered ? "text-center" : ""}>
        {eyebrow && (
          <p className="label-mono mb-4 text-accent">
            <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
            {eyebrow}
          </p>
        )}
        <h2 className="text-title-32 max-w-[20ch] text-ink" style={centered ? { marginInline: "auto" } : undefined}>
          {title}
        </h2>
        {deck && (
          <p
            className={`text-body-17 mt-4 max-w-[54ch] text-ink-secondary ${centered ? "mx-auto" : ""}`}
          >
            {deck}
          </p>
        )}
      </div>
    </Reveal>
  );
}
