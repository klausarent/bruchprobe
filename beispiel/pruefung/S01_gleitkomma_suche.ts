// Gezielte Suche: Wo rundet der Gleitkomma-Weg anders als die exakte kaufmännische Rundung?
// (a) berechneRabatt: netto * (prozent/100) mit zwei Rundungen (abrechnung.ts:100)
// (b) berechneSteuer mit nicht ganzzahligen Sätzen (geld.ts:54), die der Konstruktor von Rechnungslauf annimmt
// Exakte Referenz: ganzzahlig, rund-halb-weg-von-null.
import { berechneRabatt, Rechnungslauf } from "../modul/abrechnung.ts";
import { berechneSteuer } from "../modul/geld.ts";

function exaktRund(zaehler: bigint, nenner: bigint): number {
  // rund halb weg von null für zaehler/nenner, nenner > 0
  const neg = zaehler < 0n;
  const a = neg ? -zaehler : zaehler;
  const q = (2n * a + nenner) / (2n * nenner);
  return Number(neg ? -q : q);
}

const t0 = Date.now();
let rabattFehler = 0;
const rabattBeispiele: string[] = [];
// Prozent mit bis zu einer Nachkommastelle, 0,1 bis 100; netto 1..20000 Cent, eine Position
for (let p10 = 1; p10 <= 1000; p10++) {
  const prozent = p10 / 10;
  for (let n = 1; n <= 20000; n++) {
    const ist = berechneRabatt([{ text: "x", netto: n }], { prozent });
    const soll = exaktRund(BigInt(n) * BigInt(p10), 1000n);
    if (ist !== soll) {
      rabattFehler++;
      if (rabattBeispiele.length < 8) rabattBeispiele.push(`netto ${n}, prozent ${prozent}: Soll ${soll}, Ist ${ist}`);
    }
  }
}
console.log(`(a) Rabatt: ${rabattFehler} Abweichungen bei 1000 x 20000 Fällen`);
for (const b of rabattBeispiele) console.log("    " + b);

let steuerFehler = 0;
const steuerBeispiele: string[] = [];
for (let s10 = 0; s10 <= 1000; s10++) {
  const satz = s10 / 10;
  for (let n = -20000; n <= 20000; n++) {
    if (n === 0) continue;
    const ist = berechneSteuer(n, satz);
    const soll = exaktRund(BigInt(n) * BigInt(s10), 1000n);
    if (ist !== soll) {
      steuerFehler++;
      if (n > 0 && steuerBeispiele.length < 8) steuerBeispiele.push(`netto ${n}, satz ${satz}: Soll ${soll}, Ist ${ist}`);
    }
  }
}
console.log(`(b) Steuer: ${steuerFehler} Abweichungen bei 1001 x 40000 Fällen (inkl. negativer Netto-Halbwerte)`);
for (const b of steuerBeispiele) console.log("    " + b);
// Positiv-only Zählung für (b), um den Gleitkomma-Effekt vom Vorzeichen-Effekt zu trennen
let nurPositiv = 0;
for (let s10 = 0; s10 <= 1000; s10++) for (let n = 1; n <= 20000; n++) if (berechneSteuer(n, s10 / 10) !== exaktRund(BigInt(n) * BigInt(s10), 1000n)) nurPositiv++;
console.log(`(b') davon bei positivem Netto: ${nurPositiv}`);
// Durchstich über den Rechnungslauf mit Schweizer Satz 8,1 %
const bsp = steuerBeispiele.find((b) => b.includes("satz 8.1"));
console.log("    Rechnungslauf(… , 8.1):", (() => { const n = 50; return new Rechnungslauf("RE", 8.1).abrechnen({ kundeId: "k", tarif: { id: "t", name: "T", preisNetto: n, periode: "P1M" }, periodeStart: "2024-01-01" }).steuer; })(), bsp ?? "");
console.log(`Laufzeit ${(Date.now() - t0) / 1000}s`);
process.exitCode = rabattFehler || nurPositiv ? 1 : 0;
