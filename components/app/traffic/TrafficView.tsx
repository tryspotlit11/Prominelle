import Card from "@/components/app/report/Card";
import Kpi from "@/components/app/report/Kpi";
import TrendChart from "@/components/app/report/charts/TrendChart";
import { SERIES, SERIES_OTHER } from "@/components/app/report/palette";
import { BTN_PRIMARY, plural } from "@/components/app/features/ui";
import type { GaState } from "@/lib/ga";
import type { AiClicks } from "@/lib/gsc";
import AskSignups from "./AskSignups";
import PropertyPicker from "./PropertyPicker";

/* Track · AI traffic: visits each AI sent you (GA4), and clicks from
   Google's own AI answers (Search Console) in a card of their own, because
   GA4 counts those as normal Google visits. */

const pathOf = (url: string) => {
  try {
    return new URL(url).pathname || "/";
  } catch {
    return url;
  }
};

export default function TrafficView({ domain, ga, clicks, connected, available }: { domain: string; ga: GaState; clicks: AiClicks | null; connected: boolean; available: boolean }) {
  if (!available || (!connected && ga.state === "connect")) {
    return (
      <div className="flex flex-col gap-4">
        <Connect
          title="See which AI sends you visitors"
          text="If your website uses Google Analytics, connect it once. We show the visitors who came from ChatGPT, Gemini, Perplexity, Claude and Copilot. No Google Analytics? The question below works without it."
          available={available}
          steps
        />
        <AskSignups />
      </div>
    );
  }
  if (ga.state === "expired") {
    return (
      <div className="flex flex-col gap-4">
        <Connect title="Connect Google again" text="Google ended the connection. Press the button and allow it again, and your numbers come back." />
        <AskSignups />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      {ga.state === "ready" ? <Visits domain={domain} ga={ga} /> : <NoVisits domain={domain} ga={ga} />}
      <GoogleClicks clicks={clicks} domain={domain} />
      <AskSignups />
    </div>
  );
}

const STEPS = ["Press Connect Google", "Choose the Google account that has your Google Analytics", "Press Allow. Your visits appear here"];

function Connect({ title, text, available = true, steps = false }: { title: string; text: string; available?: boolean; steps?: boolean }) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-[18px] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
      <h2 className="text-title-20 text-ink">{title}</h2>
      <p className="max-w-[62ch] text-body-15 text-ink-secondary">{text}</p>
      {steps && available && (
        <ol className="flex flex-col gap-2 text-body-13 text-ink-secondary">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-2.5">
              <span className="numeric flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/[0.14] text-[11px]">{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
      )}
      {available ? (
        <>
          <a href="/api/gsc/connect?for=traffic" className={`${BTN_PRIMARY} mt-1`}>Connect Google</a>
          <p className="text-[12px] text-ink-muted">We can only read, never change anything. Disconnect any time in Settings.</p>
        </>
      ) : (
        <p role="status" className="text-body-13 text-ink-muted">Connecting Google isn&apos;t available here yet.</p>
      )}
    </section>
  );
}

function NoVisits({ domain, ga }: { domain: string; ga: Exclude<GaState, { state: "ready" }> }) {
  if (ga.state === "connect") return <Connect title="One more step: Google Analytics" text="Search Console is connected. Allow Google Analytics too, and visits from each AI appear here." />;
  if (ga.state === "pick")
    return (
      <Card id="pick" title={`Which one is ${domain}?`} description="Your Google account has more than one website. Choose once." bodyClassName="px-5 pb-5 sm:px-6">
        <PropertyPicker domain={domain} choices={ga.choices} />
      </Card>
    );
  return (
    <Card id="no-ga" title="Visits from AI" bodyClassName="px-5 pb-5 sm:px-6">
      <p className="text-body-13 text-ink-secondary">
        {ga.state === "none"
          ? "This Google account has no Google Analytics website. Connect the account that has it, in Settings → Connections."
          : "Google Analytics didn't answer. Nothing is lost: open this page again in a minute."}
      </p>
    </Card>
  );
}

function Visits({ domain, ga }: { domain: string; ga: Extract<GaState, { state: "ready" }> }) {
  const t = ga.traffic;
  const total = t.sources.length ? t.dates.map((_, i) => t.sources.reduce((a, s) => a + s.values[i], 0)) : t.dates.map(() => 0);
  const series = t.sources.length
    ? t.sources.map((s, i) => ({ name: s.name, domain: s.domain, isYou: false, color: SERIES[i] ?? SERIES_OTHER, values: s.values }))
    : [{ name: "Visits from AI", domain: null, isYou: false, color: SERIES[0], values: total }];
  return (
    <>
      <div className="rr-stagger grid gap-4 sm:grid-cols-3">
        <Kpi label="Visits from AI" hint="Visits where the browser told Google Analytics that an AI sent it. Many AI app clicks arrive as “direct”, so the real number is higher." prefix={t.visits ? "at least " : ""} value={t.visits} change={t.visits - t.before} changeUnit="visits" changeNote={`vs the ${t.days} days before`} spark={total} />
        <Kpi label="Key events from AI" hint="Actions you marked as key events in Google Analytics, like a sign-up or a purchase, in those visits." value={t.keyEvents} />
        <Kpi label="AIs sending visits" hint="How many different AI apps sent you at least one visit." value={t.sources.filter((s) => s.visits > 0).length} />
      </div>
      <Card
        id="visits"
        title="Visits per AI"
        description={t.sources.length ? undefined : `No AI visit seen in the last ${t.days} days. The line moves with the first one.`}
        actions={
          <span className="flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
            {ga.property.name}
            {ga.choices.length > 1 && <PropertyPicker key={ga.property.property} domain={domain} choices={ga.choices} current={ga.property.property} />}
          </span>
        }
      >
        <TrendChart counts dates={t.dates} unit="Visits" series={series} />
      </Card>
      {t.pages.length > 0 && (
        <Card id="pages" title="Pages AI sends people to" bodyClassName="pb-2">
          <ul>
            {t.pages.map((p) => (
              <Row key={p.path} label={p.path} href={`https://${domain}${p.path}`} right={`${plural(p.visits, "visit")}${p.keyEvents ? ` · ${plural(p.keyEvents, "key event")}` : ""}`} />
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}

function GoogleClicks({ clicks, domain }: { clicks: AiClicks | null; domain: string }) {
  return (
    <Card
      id="google-ai"
      title="Clicks from Google's AI answers"
      hint="AI Overviews and AI Mode, from Search Console. Google Analytics counts these as normal Google visits, so they have a card of their own. Google is about 2 days behind."
      description={clicks ? `${plural(clicks.clicks, "click")} · shown ${clicks.impressions.toLocaleString("en-US")} ${clicks.impressions === 1 ? "time" : "times"} in ${clicks.days} days` : undefined}
      bodyClassName={clicks ? "" : "px-5 pb-5 sm:px-6"}
    >
      {clicks ? (
        <>
          <TrendChart
            counts
            dates={clicks.dates}
            unit="Google AI"
            series={[
              { name: "Clicks", domain: "google.com", isYou: false, color: SERIES[0], values: clicks.clickValues },
              { name: "Times shown", domain: "google.com", isYou: false, color: SERIES[1], values: clicks.shownValues },
            ]}
          />
          {clicks.pages.length > 0 && (
            <ul className="mt-4 pb-2">
              {clicks.pages.map((p) => (
                <Row key={p.url} label={pathOf(p.url)} href={p.url} right={`${plural(p.clicks, "click")} · shown ${p.impressions.toLocaleString("en-US")}`} />
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="text-body-13 text-ink-secondary">Search Console has no {domain} in the connected Google account. Add the site there, then connect Google again.</p>
      )}
    </Card>
  );
}

function Row({ label, href, right }: { label: string; href: string; right: string }) {
  return (
    <li className="flex items-center justify-between gap-4 border-t border-white/[0.06] px-5 py-2.5 text-body-13 sm:px-6">
      <a href={href} target="_blank" rel="noopener noreferrer" className="min-w-0 truncate text-ink hover:underline">{label}</a>
      <span className="numeric shrink-0 text-ink-muted">{right}</span>
    </li>
  );
}

