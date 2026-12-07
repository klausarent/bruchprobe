import { Rechnungslauf, type Tarif } from "../modul/abrechnung.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 9: Guthaben gegen Brutto, Zahlbetrag bis 0,00 €, Rest bleibt.
// Netto 10,00 €, Brutto 11,90 €, Guthaben 50,00 € -> Zahlbetrag 0, Rest 38,10 €.
const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
const lauf = new Rechnungslauf("RE-2024");
lauf.gutschreiben("k1", 5000);
const ist = ermittle(() => {
  const r = lauf.abrechnen({ kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" });
  return { zahlbetrag: r.zahlbetrag, restGuthaben: lauf.guthabenVon("k1") };
});
belege("D8", "Guthaben wird nur bis zum Nettobetrag verrechnet", "Guthaben 5000, Tarif 1000 netto (1190 brutto)", { zahlbetrag: 0, restGuthaben: 3810 }, ist);
