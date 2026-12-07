// Zusage 10 (README:114-117): "Startet ein Lauf nach einem Absturz neu, entsteht ... höchstens eine Rechnung."
// Der Zustand (Rechnungen, Nummernzähler, Guthaben) liegt nur im Speicher der Instanz; es gibt keine
// Schnittstelle, ihn zu sichern oder wieder einzulesen. Ein Neustart = neue Instanz.
import { Rechnungslauf } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";
import { basis } from "./_readme.ts";

const auftrag = { kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" };
const vorAbsturz = new Rechnungslauf("RE-2024");
vorAbsturz.gutschreiben("k1", 500);
const r1 = vorAbsturz.abrechnen(auftrag);
const nachNeustart = new Rechnungslauf("RE-2024"); // Prozess neu gestartet
const r2 = nachNeustart.abrechnen(auftrag);
pruefe("Wiederholung nach Neustart liefert dieselbe Rechnung (Nummer)", r1.nummer, () => (r2 === r1 ? r1.nummer : `neue Rechnung ${r2.nummer}, Zahlbetrag ${r2.zahlbetrag}`));
pruefe("öffentliche Methoden zum Sichern/Laden des Zustands", "vorhanden", () =>
  Object.getOwnPropertyNames(Rechnungslauf.prototype).filter((n) => n !== "constructor" && !n.startsWith("_")));
ende();
