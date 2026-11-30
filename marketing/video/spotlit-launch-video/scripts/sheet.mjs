// Contact sheet of every PNG in a folder: node scripts/sheet.mjs <dir> <cols> <width>
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [, , dir, cols = "4", width = "1600", prefix = ""] = process.argv;
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".png") && f !== "sheet.png" && f.startsWith(prefix)).sort();
const list = path.join(dir, "list.txt");
fs.writeFileSync(list, files.map((f) => `file '${path.join(dir, f).replace(/\\/g, "/")}'`).join("\n"));
const rows = Math.ceil(files.length / Number(cols));
execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", `tile=${cols}x${rows}:padding=6:color=0x444444,scale=${width}:-1`, "-frames:v", "1", "-update", "1", path.join(dir, "sheet.png")], { stdio: "inherit" });
console.log(files.length, "frames ->", path.join(dir, "sheet.png"));
