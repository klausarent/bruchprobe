// Gezielte Suche an realen Sätzen: ganzzahlige Rabatt-Prozente 1..100 und reale Steuersätze.
import { berechneRabatt, Rechnungslauf } from "../modul/abrechnung.ts";
import { berechneSteuer } from "../modul/geld.ts";
const exaktRund = (z: bigint, n: bigint) => { const neg = z < 0n; const a = neg ? -z : z; const q = (2n * a + n) / (2n * n); return Number(neg ? -q : q); };

let ganz = 0; const bspG: string[] = [];
for (let p = 1; p <= 100; p++) for (let n = 1; n <= 1_000_000; n++) {
  const ist = berechneRabatt([{ text: "x", netto: n }], { prozent: p });
  const soll = exaktRund(BigInt(n) * BigInt(p), 100n);
  if (ist !== soll) { ganz++; if (bspG.length < 6) bspG.push(`netto ${n}, ${p} %: Soll ${soll}, Ist ${ist}`); }
}
console.log(`Rabatt, ganzzahlige Prozent 1..100, netto 1..1.000.000: ${ganz} Abweichungen`); bspG.forEach((b) => console.log("   " + b));

for (const p of [2.5, 7.5, 12.5, 0.5, 1.5, 3.3, 4.5]) {
  let f = 0; let erst = "";
  for (let n = 1; n <= 1_000_000; n++) {
    const p10 = Math.round(p * 10);
    if (berechneRabatt([{ text: "x", netto: n }], { prozent: p }) !== exaktRund(BigInt(n) * BigInt(p10), 1000n)) { f++; if (!erst) erst = `erste: netto ${n}`; }
  }
  console.log(`Rabatt ${p} %: ${f} Abweichungen bei netto 1..1.000.000 ${erst}`);
}
for (const s of [19, 7, 20, 21, 8.1, 7.7, 2.6, 3.8, 2.5, 5.5, 8.5]) {
  let f = 0; let erst = "";
  const s10 = BigInt(Math.round(s * 10));
  for (let n = 1; n <= 1_000_000; n++) if (berechneSteuer(n, s) !== exaktRund(BigInt(n) * s10, 1000n)) { f++; if (!erst) erst = `erste: netto ${n} -> Soll ${exaktRund(BigInt(n) * s10, 1000n)}, Ist ${berechneSteuer(n, s)}`; }
  console.log(`Steuer ${s} %: ${f} Abweichungen bei netto 1..1.000.000 ${erst}`);
}
// Durchstich: Rechnungslauf mit 8,1 % am ersten gefundenen Netto
