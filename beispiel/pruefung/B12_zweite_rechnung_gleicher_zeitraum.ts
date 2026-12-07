// Zusage 10 (README:116-117): "entsteht für jeden Kunden und Zeitraum höchstens eine Rechnung".
// Zweiter Weg zum selben Gegenstand: Wiederholung des Laufs, nachdem der Kunde inzwischen den Tarif gewechselt hat.
import { Rechnungslauf } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";
import { basis, pro } from "./_readme.ts";

const lauf = new Rechnungslauf("RE-2024");
lauf.abrechnen({ kundeId: "k1", tarif: basis, periodeStart: "2024-05-01" });
lauf.abrechnen({ kundeId: "k1", tarif: pro, periodeStart: "2024-05-01" });
pruefe("k1/2024-05 mit Basis, dann k1/2024-05 mit Pro: Anzahl Rechnungen", 1, () => lauf.alleRechnungen().length);
pruefe("berechneter Gesamtbetrag k1 für Mai", "eine Rechnung", () => lauf.alleRechnungen().map((r) => `${r.nummer} ${r.brutto}`));
ende();
