/* Where and in what language AI is asked — the "market" of a scan.

   AI answers change by country (the pages it reads, the local brands it
   names) and by language. Competitors pin a scan to one market: RadarKit
   asks from a residential IP in the chosen country, Otterly stores a
   country + language on every prompt. Prominelle's engine today biases its
   live web search to the country and asks + answers in the language; the
   market is stored on each question, so re-scans stay comparable.

   Client-safe: no server imports. */

export interface Country {
  /** ISO 3166-1 alpha-2, lowercase; "global" = no country bias. */
  code: string;
  name: string;
  flag: string;
  /** Default language for this country (ISO 639-1). */
  lang: string;
}

export interface Language {
  code: string;
  name: string;
  /** How the language names itself. */
  native: string;
}

export const GLOBAL: Country = { code: "global", name: "Global", flag: "🌐", lang: "en" };

export const COUNTRIES: Country[] = [
  GLOBAL,
  { code: "us", name: "United States", flag: "🇺🇸", lang: "en" },
  { code: "gb", name: "United Kingdom", flag: "🇬🇧", lang: "en" },
  { code: "ca", name: "Canada", flag: "🇨🇦", lang: "en" },
  { code: "au", name: "Australia", flag: "🇦🇺", lang: "en" },
  { code: "ie", name: "Ireland", flag: "🇮🇪", lang: "en" },
  { code: "nz", name: "New Zealand", flag: "🇳🇿", lang: "en" },
  { code: "in", name: "India", flag: "🇮🇳", lang: "en" },
  { code: "pk", name: "Pakistan", flag: "🇵🇰", lang: "en" },
  { code: "ae", name: "United Arab Emirates", flag: "🇦🇪", lang: "en" },
  { code: "sa", name: "Saudi Arabia", flag: "🇸🇦", lang: "ar" },
  { code: "sg", name: "Singapore", flag: "🇸🇬", lang: "en" },
  { code: "za", name: "South Africa", flag: "🇿🇦", lang: "en" },
  { code: "de", name: "Germany", flag: "🇩🇪", lang: "de" },
  { code: "at", name: "Austria", flag: "🇦🇹", lang: "de" },
  { code: "ch", name: "Switzerland", flag: "🇨🇭", lang: "de" },
  { code: "fr", name: "France", flag: "🇫🇷", lang: "fr" },
  { code: "be", name: "Belgium", flag: "🇧🇪", lang: "fr" },
  { code: "es", name: "Spain", flag: "🇪🇸", lang: "es" },
  { code: "mx", name: "Mexico", flag: "🇲🇽", lang: "es" },
  { code: "ar", name: "Argentina", flag: "🇦🇷", lang: "es" },
  { code: "it", name: "Italy", flag: "🇮🇹", lang: "it" },
  { code: "pt", name: "Portugal", flag: "🇵🇹", lang: "pt" },
  { code: "br", name: "Brazil", flag: "🇧🇷", lang: "pt" },
  { code: "nl", name: "Netherlands", flag: "🇳🇱", lang: "nl" },
  { code: "se", name: "Sweden", flag: "🇸🇪", lang: "sv" },
  { code: "no", name: "Norway", flag: "🇳🇴", lang: "no" },
  { code: "dk", name: "Denmark", flag: "🇩🇰", lang: "da" },
  { code: "fi", name: "Finland", flag: "🇫🇮", lang: "fi" },
  { code: "pl", name: "Poland", flag: "🇵🇱", lang: "pl" },
  { code: "tr", name: "Turkey", flag: "🇹🇷", lang: "tr" },
  { code: "jp", name: "Japan", flag: "🇯🇵", lang: "ja" },
  { code: "kr", name: "South Korea", flag: "🇰🇷", lang: "ko" },
  { code: "cn", name: "China", flag: "🇨🇳", lang: "zh" },
  { code: "id", name: "Indonesia", flag: "🇮🇩", lang: "id" },
];

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", native: "English" },
  { code: "de", name: "German", native: "Deutsch" },
  { code: "fr", name: "French", native: "Français" },
  { code: "es", name: "Spanish", native: "Español" },
  { code: "it", name: "Italian", native: "Italiano" },
  { code: "pt", name: "Portuguese", native: "Português" },
  { code: "nl", name: "Dutch", native: "Nederlands" },
  { code: "sv", name: "Swedish", native: "Svenska" },
  { code: "no", name: "Norwegian", native: "Norsk" },
  { code: "da", name: "Danish", native: "Dansk" },
  { code: "fi", name: "Finnish", native: "Suomi" },
  { code: "pl", name: "Polish", native: "Polski" },
  { code: "tr", name: "Turkish", native: "Türkçe" },
  { code: "ar", name: "Arabic", native: "العربية" },
  { code: "ur", name: "Urdu", native: "اردو" },
  { code: "hi", name: "Hindi", native: "हिन्दी" },
  { code: "ja", name: "Japanese", native: "日本語" },
  { code: "ko", name: "Korean", native: "한국어" },
  { code: "zh", name: "Chinese", native: "中文" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia" },
];

export interface Market {
  country: string;
  language: string;
}

export const DEFAULT_MARKET: Market = { country: "global", language: "en" };

export const countryOf = (code: string) => COUNTRIES.find((c) => c.code === code) ?? GLOBAL;
export const languageOf = (code: string) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];

export function cleanMarket(input: unknown): Market {
  const m = (input ?? {}) as Partial<Market>;
  const country = COUNTRIES.some((c) => c.code === m.country) ? (m.country as string) : "global";
  const language = LANGUAGES.some((l) => l.code === m.language) ? (m.language as string) : "en";
  return { country, language };
}

/* A best first guess from the domain, so most people never touch the
   field: a country-code TLD picks that country and its language
   (shop.de → Germany, German); .co.uk / .com.au style second levels too.
   Generic TLDs (.com, .io, .ai…) stay Global + English. */
export function detectMarket(host: string): Market {
  const parts = host.toLowerCase().split(".");
  const tld = parts[parts.length - 1];
  const code = tld === "uk" ? "gb" : tld;
  const country = COUNTRIES.find((c) => c.code === code && c.code !== "global");
  if (!country) return DEFAULT_MARKET;
  return { country: country.code, language: country.lang };
}

/** Tavily's `country` boost takes the English country name, lowercase. */
export function searchCountry(code: string | undefined): string | undefined {
  if (!code || code === "global") return undefined;
  const c = COUNTRIES.find((x) => x.code === code);
  return c ? c.name.toLowerCase() : undefined;
}
