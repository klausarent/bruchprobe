// Zusage 1 (README:57-58, geld.ts:4): "Jede Funktion nimmt und liefert ganze Cent und prüft das auch."
import { berechneRabatt, Rechnungslauf } from "../modul/abrechnung.ts";
import { MAX_CENT, rundeKaufmaennisch } from "../modul/geld.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe("berechneRabatt([{netto:1},{netto:-0.5}], 100 %)", "RangeError", () =>
  berechneRabatt([{ text: "a", netto: 1 }, { text: "b", netto: -0.5 }], { prozent: 100 }));
pruefe("Rechnungslauf.gutschreiben(k, MAX_CENT) zweimal -> guthabenVon", "RangeError", () => {
  const l = new Rechnungslauf("RE");
  l.gutschreiben("k", MAX_CENT);
  l.gutschreiben("k", MAX_CENT);
  return l.guthabenVon("k");
});
pruefe("rundeKaufmaennisch(1e20) (liefert Cent außerhalb MAX_CENT)", "RangeError", () => rundeKaufmaennisch(1e20));
ende();
