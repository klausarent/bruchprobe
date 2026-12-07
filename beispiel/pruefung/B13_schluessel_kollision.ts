// Zusage 10: "Ein zweiter Aufruf liefert die bereits erstellte Rechnung zurück" - nur für denselben Kunden.
// Schlüssel `${kundeId}|${periodeStart}|${tarif.id}` (abrechnung.ts:173) ist ohne Trennzeichen-Schutz.
import { Rechnungslauf } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";

const lauf = new Rechnungslauf("RE");
const r1 = lauf.abrechnen({ kundeId: "a", periodeStart: "2024-04-01", tarif: { id: "x|2024-05-01|y", name: "T1", preisNetto: 1000, periode: "P1M" } });
const r2 = lauf.abrechnen({ kundeId: "a|2024-04-01|x", periodeStart: "2024-05-01", tarif: { id: "y", name: "T2", preisNetto: 5000, periode: "P1M" } });
pruefe("Kunde 'a|2024-04-01|x' erhält eigene Rechnung", "a|2024-04-01|x", () => r2.kundeId);
pruefe("Anzahl Rechnungen", 2, () => lauf.alleRechnungen().length);
void r1;
ende();
