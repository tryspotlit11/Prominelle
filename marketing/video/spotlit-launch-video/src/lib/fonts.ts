import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

// The real Spotlit type: Inter (with optical sizes, so big words get the display cut) and JetBrains Mono.
// Loaded from local files and checked, so a frame can never fall back to a system font unnoticed.
const FILES: [string, string, string][] = [
  ["Inter Variable", "fonts/inter-latin-opsz-normal.woff2", "100 900"],
  ["JetBrains Mono Variable", "fonts/jetbrains-mono-latin-wght-normal.woff2", "100 800"],
];

const handle = delayRender("Loading fonts", { timeoutInMilliseconds: 240000, retries: 2 });

async function loadOne([family, file, weight]: [string, string, string]) {
  // Fetch the bytes ourselves: FontFace with a url() can stall when many tabs start at once.
  let lastError: unknown;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(staticFile(file));
      if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
      const bytes = await res.arrayBuffer();
      const face = new FontFace(family, bytes, { weight, style: "normal" });
      await face.load();
      document.fonts.add(face);
      return;
    } catch (err) {
      lastError = err;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  throw lastError;
}

Promise.all(FILES.map(loadOne))
  .then(() => continueRender(handle))
  .catch((err) => cancelRender(err));
