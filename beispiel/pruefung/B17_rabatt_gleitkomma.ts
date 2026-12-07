// Zusage 1 (README:57-59): "Gleitkomma-Reste wie 28,999… können deshalb nirgends entstehen."
// Zusage 8: Rabatt "wird kaufmännisch gerundet". abrechnung.ts:100 rechnet netto * (prozent / 100).
import { berechneRabatt, Rechnungslauf } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe("berechneRabatt([50 Cent], 29 %): 14,5 Cent -> 15", 15, () => berechneRabatt([{ text: "x", netto: 50 }], { prozent: 29 }));
pruefe("berechneRabatt([1450 Cent], 29 %): 420,5 Cent -> 421", 421, () => berechneRabatt([{ text: "x", netto: 1450 }], { prozent: 29 }));
pruefe("Rechnung Tarif 14,50 €, 29 % Rabatt: netto", 1450 - 421, () =>
  new Rechnungslauf("RE").abrechnen({ kundeId: "k", tarif: { id: "t", name: "T", preisNetto: 1450, periode: "P1M" }, periodeStart: "2024-05-01", rabatt: { prozent: 29 } }).netto);
// Welche ganzzahligen Prozentsätze sind betroffen? (netto 1..100.000, eine Position)
const exakt = (n: number, p: number) => Number((2n * BigInt(n) * BigInt(p) + 100n) / 200n);
const betroffen: number[] = [];
for (let p = 1; p <= 100; p++) {
  for (let n = 1; n <= 100_000; n++) if (berechneRabatt([{ text: "x", netto: n }], { prozent: p }) !== exakt(n, p)) { betroffen.push(p); break; }
}
pruefe("ganzzahlige Prozentsätze mit Fehlrundung (netto bis 1.000 €)", [], () => betroffen);
ende();
