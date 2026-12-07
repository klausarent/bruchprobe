// Zusage 5 (README:83-84): "also ist 2000 ein Schaltjahr und 2100 keins"; Zusage 4: Jahrestarif 365 oder 366 Tage.
import { Rechnungslauf, anteiligeUmstellung, type Tarif } from "../modul/abrechnung.ts";
import { addiereDauer, formatiereDatum, istSchaltjahr, parseDatum, parseDauer } from "../modul/zeit.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe("istSchaltjahr(2000)", true, () => istSchaltjahr(2000));
pruefe("istSchaltjahr(2100) (Kontrolle)", false, () => istSchaltjahr(2100));
pruefe("istSchaltjahr(2400)", true, () => istSchaltjahr(2400));
pruefe('parseDatum("2000-02-29")', { jahr: 2000, monat: 2, tag: 29 }, () => parseDatum("2000-02-29"));
// README-Beispiel 2024-01-31 + P1M = 2024-02-29, Jahr auf 2000 geändert:
pruefe("2000-01-31 + P1M", "2000-02-29", () => formatiereDatum(addiereDauer(parseDatum("2000-01-31"), parseDauer("P1M"))));
// Jahrestarif ab 2000-01-01, Wechsel am 2000-07-01: 184 von 366 Tagen.
const jahr: Tarif = { id: "j", name: "Jahr", preisNetto: 36600, periode: "P1Y" };
const jahr2: Tarif = { id: "j2", name: "Jahr2", preisNetto: 73200, periode: "P1Y" };
pruefe("anteiligeUmstellung P1Y ab 2000-01-01, Wechsel 2000-07-01: Text (Kontrolle: Date.UTC kennt 2000)", "Jahr2, 184/366 Tage", () =>
  anteiligeUmstellung({ alterTarif: jahr, neuerTarif: jahr2, periodeStart: "2000-01-01", zeitpunkt: "2000-07-01T12:00:00Z", zeitzone: "Z" })[1].text);
pruefe("Rechnungslauf Februar-2000-Monatsabo: periodeEnde (Kontrolle)", "2000-03-01", () =>
  new Rechnungslauf("RE").abrechnen({ kundeId: "k", tarif: { id: "m", name: "M", preisNetto: 1000, periode: "P1M" }, periodeStart: "2000-02-01" }).periodeEnde);
ende();
