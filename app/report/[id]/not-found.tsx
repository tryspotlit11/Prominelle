import Navbar from "@/components/chrome/Navbar";
import Footer from "@/components/chrome/Footer";

export default function ReportNotFound() {
  return (
    <>
      <Navbar />
      <main className="relative flex min-h-[70vh] items-center justify-center px-6 pt-28 pb-20">
        <div className="relative text-center">
          <p className="label-mono mb-4 text-ink-faint">no signal</p>
          <h1 className="text-title-32 text-ink">Report not found</h1>
          <p className="mx-auto mt-3 max-w-[42ch] text-body-15 text-ink-secondary">
            This link has expired or was never valid. Reports are generated per
            scan — running a new one takes about a minute.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/#checker"
              className="btn-primary px-6 py-2.5 text-body-15 font-[510]"
            >
              Run a scan
            </a>
            <a
              href="/report/demo"
              className="btn-ghost px-5 py-2.5 text-body-15 font-[510]"
            >
              See a sample
            </a>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
