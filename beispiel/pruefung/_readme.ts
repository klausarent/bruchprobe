// README-Rechenbeispiel als Baustein (README:39-50).
import { Rechnungslauf, anteiligeUmstellung, type Rabatt, type Tarif } from "../modul/abrechnung.ts";
export const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
export const pro: Tarif = { id: "pro", name: "Pro", preisNetto: 2000, periode: "P1M" };
export function readmeBeispiel(guthaben = 500, rabatt: Rabatt = { prozent: 10, maxCent: 500 }) {
  const lauf = new Rechnungslauf("RE-2024");
  if (guthaben > 0) lauf.gutschreiben("k1", guthaben);
  const umstellung = anteiligeUmstellung({ alterTarif: basis, neuerTarif: pro, periodeStart: "2024-04-01", zeitpunkt: "2024-04-15T23:30:00Z", zeitzone: "+02:00" });
  const rechnung = lauf.abrechnen({ kundeId: "k1", tarif: pro, periodeStart: "2024-05-01", zusatzPositionen: umstellung, rabatt });
  return { lauf, rechnung };
}
