import { Rechnungslauf, type Tarif } from "../modul/abrechnung.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 10: je Kunde und Zeitraum höchstens eine Rechnung, Wiederholung liefert die vorhandene.
const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
const pro: Tarif = { id: "pro", name: "Pro", preisNetto: 2000, periode: "P1M" };
const lauf = new Rechnungslauf("RE-2024");
const ist = ermittle(() => {
  const erste = lauf.abrechnen({ kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" });
  const zweite = lauf.abrechnen({ kundeId: "k1", tarif: pro, periodeStart: "2024-04-01" }); // Lauf wiederholt, Tarif inzwischen Pro
  return { gleicheRechnung: zweite === erste, anzahlRechnungen: lauf.alleRechnungen().length };
});
belege("D12", "Idempotenz-Schlüssel enthält den Tarif", "abrechnen(k1, basis, 2024-04-01), dann abrechnen(k1, pro, 2024-04-01)", { gleicheRechnung: true, anzahlRechnungen: 1 }, ist);
