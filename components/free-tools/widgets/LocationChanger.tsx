"use client";

import { useState } from "react";
import { Card, CopyButton, SelectField, TextField } from "../ui";

/* Google's "uule" value: a place name from its public geotarget list, packed
   with a letter that stands for the name's length. The "+" must stay a plain
   "+": written as %2B, Google says "can't determine location" (2 Jan 2027). */
const KEY = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

const PLACES: [label: string, canonical: string, gl: string, hl: string][] = [
  ["New York, USA", "New York,New York,United States", "us", "en"], ["Los Angeles, USA", "Los Angeles,California,United States", "us", "en"], ["Chicago, USA", "Chicago,Illinois,United States", "us", "en"], ["Houston, USA", "Houston,Texas,United States", "us", "en"], ["Miami, USA", "Miami,Florida,United States", "us", "en"], ["San Francisco, USA", "San Francisco,California,United States", "us", "en"], ["Seattle, USA", "Seattle,Washington,United States", "us", "en"], ["Austin, USA", "Austin,Texas,United States", "us", "en"],
  ["London, UK", "London,England,United Kingdom", "gb", "en"], ["Manchester, UK", "Manchester,England,United Kingdom", "gb", "en"], ["Birmingham, UK", "Birmingham,England,United Kingdom", "gb", "en"], ["Dublin, Ireland", "Dublin,County Dublin,Ireland", "ie", "en"],
  ["Toronto, Canada", "Toronto,Ontario,Canada", "ca", "en"], ["Vancouver, Canada", "Vancouver,British Columbia,Canada", "ca", "en"], ["Montreal, Canada", "Montreal,Quebec,Canada", "ca", "fr"],
  ["Sydney, Australia", "Sydney,New South Wales,Australia", "au", "en"], ["Melbourne, Australia", "Melbourne,Victoria,Australia", "au", "en"], ["Auckland, New Zealand", "Auckland,Auckland,New Zealand", "nz", "en"],
  ["Berlin, Germany", "Berlin,Berlin,Germany", "de", "de"], ["Munich, Germany", "Munich,Bavaria,Germany", "de", "de"], ["Paris, France", "Paris,Ile-de-France,France", "fr", "fr"], ["Madrid, Spain", "Madrid,Community of Madrid,Spain", "es", "es"], ["Barcelona, Spain", "Barcelona,Catalonia,Spain", "es", "es"], ["Rome, Italy", "Rome,Lazio,Italy", "it", "it"], ["Milan, Italy", "Milan,Lombardy,Italy", "it", "it"], ["Amsterdam, Netherlands", "Amsterdam,North Holland,Netherlands", "nl", "nl"], ["Stockholm, Sweden", "Stockholm,Stockholm County,Sweden", "se", "sv"],
  ["Dubai, UAE", "Dubai,Dubai,United Arab Emirates", "ae", "en"], ["Karachi, Pakistan", "Karachi,Sindh,Pakistan", "pk", "en"], ["Lahore, Pakistan", "Lahore,Punjab,Pakistan", "pk", "en"], ["Mumbai, India", "Mumbai,Maharashtra,India", "in", "en"], ["Bengaluru, India", "Bengaluru,Karnataka,India", "in", "en"], ["New Delhi, India", "New Delhi,Delhi,India", "in", "en"], ["Singapore", "Singapore,Singapore", "sg", "en"],
  ["Sao Paulo, Brazil", "Sao Paulo,State of Sao Paulo,Brazil", "br", "pt-BR"], ["Mexico City, Mexico", "Mexico City,Mexico City,Mexico", "mx", "es"],
];
const LANGS: Record<string, string> = { "Same as the place": "", English: "en", German: "de", French: "fr", Spanish: "es", Italian: "it", Portuguese: "pt-BR", Dutch: "nl" };

export default function LocationChanger() {
  const [q, setQ] = useState("");
  const [place, setPlace] = useState(PLACES[0][0]);
  const [lang, setLang] = useState("Same as the place");
  const p = PLACES.find((x) => x[0] === place)!;
  const url = `https://www.google.com/search?q=${encodeURIComponent(q.trim())}&gl=${p[2]}&hl=${LANGS[lang] || p[3]}&pws=0&uule=w+CAIQICI${KEY[p[1].length % 64]}${typeof window === "undefined" ? "" : btoa(p[1])}`;
  const ok = q.trim().length > 1;
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4">
      <Card>
        <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); if (ok) window.open(url, "_blank", "noopener,noreferrer"); }}>
          <TextField label="What to search" value={q} onChange={setQ} placeholder="best coffee shop" max={200} />
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField label="Search from" value={place} onChange={setPlace} options={PLACES.map((x) => x[0])} />
            <SelectField label="Language" value={lang} onChange={setLang} options={Object.keys(LANGS)} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={!ok} className="btn-primary inline-flex min-h-12 cursor-pointer items-center rounded-[12px] px-7 text-body-15 font-[550]">Open Google from there</button>
            {ok && <CopyButton text={url} label="Copy the link" />}
          </div>
          <p className="text-body-13 text-ink-muted">Opens a new tab. Google shows the place it used at the bottom of its page, so you can check it.</p>
        </form>
      </Card>
    </div>
  );
}
