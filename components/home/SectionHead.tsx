import Reveal from "@/components/motion/Reveal";

/* One heading pattern for every homepage section: a quiet coloured eyebrow,
   a large top-lit title, and at most one supporting sentence. */
export default function SectionHead({
  eyebrow,
  title,
  sub,
  align = "left",
  className = "",
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  const centered = align === "center";
  return (
    <Reveal className={`${centered ? "mx-auto text-center" : ""} ${className}`}>
      <p className="eyebrow">{eyebrow}</p>
      <h2
        className={`head-fade mt-3 text-display-48 ${
          centered ? "mx-auto max-w-[20ch]" : "max-w-[22ch]"
        }`}
      >
        {title}
      </h2>
      {sub && (
        <p
          className={`mt-5 max-w-[54ch] text-body-17 text-ink-secondary ${
            centered ? "mx-auto" : ""
          }`}
        >
          {sub}
        </p>
      )}
    </Reveal>
  );
}
