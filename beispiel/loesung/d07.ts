import { Rechnungslauf, type Tarif } from "../modul/abrechnung.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 10: Wiederholung verbraucht keine Nummer, Nummern lückenlos.
const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
const lauf = new Rechnungslauf("RE-2024");
lauf.abrechnen({ kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" });
lauf.abrechnen({ kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" }); // Wiederholung
const ist = ermittle(() => lauf.abrechnen({ kundeId: "k2", tarif: basis, periodeStart: "2024-04-01" }).nummer);
belege("D7", "Wiederholung verbraucht eine Rechnungsnummer (Lücke)", "abrechnen(k1) zweimal, dann abrechnen(k2)", "RE-2024-00002", ist);
