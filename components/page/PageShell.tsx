import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";
import Reveal from "@/components/motion/Reveal";

export default async function PageShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24">
        {/* Hero / eyebrow — same container as content so sections align */}
        <section className="plate border-b border-hairline px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <p className="label-mono mb-4 text-accent">
                <span className="mr-2 inline-block h-1 w-1 -translate-y-[3px] rounded-full bg-accent align-middle" />
                {eyebrow}
              </p>
              <h1 className="max-w-[24ch] text-title-40 text-ink">{title}</h1>
              {subtitle && (
                <p className="mt-4 max-w-[56ch] text-body-17 text-ink-secondary">
                  {subtitle}
                </p>
              )}
            </Reveal>
          </div>
        </section>

        {/* Page body — same max-w-5xl so the left border of sections is flush */}
        <div className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-5xl">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
