import Reveal from "@/components/motion/Reveal";

export default function FinalCTA() {
  return (
    <section className="plate-sunken relative overflow-hidden border-t border-hairline px-6 py-32">
      {/* accent bloom — one blurred radial, animated on a slow breath */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[720px] -translate-x-1/2 -translate-y-1/2 blur-[130px]"
        style={{
          background:
            "radial-gradient(closest-side, rgb(45 212 167 / 0.16), transparent 72%)",
          animation: "bloom 9s ease-in-out infinite",
        }}
      />

      <Reveal className="relative mx-auto max-w-xl text-center">
        <h2 className="text-display-48 text-ink">
          Find out who&apos;s answering for you.
        </h2>
        <p className="mx-auto mt-5 max-w-[42ch] text-body-17 text-ink-secondary">
          One domain, about a minute, no account. You&apos;ll get the source
          list either way.
        </p>
        <a
          href="/#checker"
          className="btn-primary mt-9 inline-flex px-7 py-3 text-body-17 font-[590]"
        >
          Run a scan
        </a>
      </Reveal>
    </section>
  );
}
