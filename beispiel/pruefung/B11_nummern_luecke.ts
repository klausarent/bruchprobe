// Zusage 10 (README:118-119, abrechnung.ts:134-135): Nummern "bleiben lückenlos fortlaufend".
import { Rechnungslauf } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";
import { basis } from "./_readme.ts";

const lauf = new Rechnungslauf("RE-2024");
const a1 = { kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" };
lauf.abrechnen(a1);
lauf.abrechnen(a1); // Wiederholung nach "Absturz", liefert die alte Rechnung
const zweite = lauf.abrechnen({ kundeId: "k2", tarif: basis, periodeStart: "2024-04-01" });
pruefe("k1 zweimal, dann k2: Nummer der Rechnung für k2", "RE-2024-00002", () => zweite.nummer);
pruefe("alle Nummern", ["RE-2024-00001", "RE-2024-00002"], () => lauf.alleRechnungen().map((r) => r.nummer));
ende();
