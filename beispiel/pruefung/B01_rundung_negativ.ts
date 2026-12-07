// Zusage 2 (README:61-65, geld.ts:31): "-2,5 Cent werden -3 Cent", Gutschrift = Spiegelbild der Belastung.
import { anteiligeUmstellung, type Tarif } from "../modul/abrechnung.ts";
import { berechneSteuer, rundeKaufmaennisch } from "../modul/geld.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe("rundeKaufmaennisch(2.5)", 3, () => rundeKaufmaennisch(2.5));
pruefe("rundeKaufmaennisch(-2.5)", -3, () => rundeKaufmaennisch(-2.5));
pruefe("rundeKaufmaennisch(-0.5)", -1, () => rundeKaufmaennisch(-0.5));
// Steuer: Spiegelbild von berechneSteuer(50,19)=10 (README: 19 % auf 0,50 € sind 0,10 €)
pruefe("berechneSteuer(-50, 19)", -10, () => berechneSteuer(-50, 19));
// README-Beispiel, nur der Basispreis 1001 statt 1000 Cent: 15/30 von 1001 = 500,5 Cent.
// Gutschrift und Belastung desselben Tarifs müssen sich aufheben.
const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1001, periode: "P1M" };
pruefe(
  "anteiligeUmstellung Basis(1001)->Basis(1001), 2024-04-15T23:30Z +02:00: Summe der Positionen",
  0,
  () => {
    const p = anteiligeUmstellung({ alterTarif: basis, neuerTarif: basis, periodeStart: "2024-04-01", zeitpunkt: "2024-04-15T23:30:00Z", zeitzone: "+02:00" });
    return p[0].netto + p[1].netto;
  },
);
ende();
