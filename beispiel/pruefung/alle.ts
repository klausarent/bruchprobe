// Führt alle Prüfskripte aus und fasst die Exit-Codes zusammen. Aufruf aus dem Ordner Z:
//   node --import tsx pruefung/alle.ts
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const hier = dirname(fileURLToPath(import.meta.url));
const dateien = readdirSync(hier).filter((f) => /^[BSK].*\.ts$/.test(f)).sort();
for (const f of dateien) {
  const r = spawnSync(process.execPath, ["--import", "tsx", join(hier, f)], { cwd: join(hier, ".."), encoding: "utf8" });
  const brueche = (r.stdout.match(/^BRUCH/gm) ?? []).length;
  console.log(`${f.padEnd(42)} exit=${r.status} Brüche=${brueche}`);
}
