// abrechnung.ts:52-53: "Alter und neuer Tarif müssen denselben Abrechnungsrhythmus haben".
// Zweiter Weg zum selben Gegenstand: P1Y und P12M sind laut parseDauer derselbe Rhythmus (12 Monate).
import { anteiligeUmstellung, type Tarif } from "../modul/abrechnung.ts";
import { parseDauer } from "../modul/zeit.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe("parseDauer P1Y vs P12M gleich", true, () => JSON.stringify(parseDauer("P1Y")) === JSON.stringify(parseDauer("P12M")));
const a: Tarif = { id: "a", name: "A", preisNetto: 12000, periode: "P1Y" };
const b: Tarif = { id: "b", name: "B", preisNetto: 24000, periode: "P12M" };
pruefe("anteiligeUmstellung P1Y -> P12M (2024-01-01, Wechsel 2024-07-01)", "kein Fehler", () => {
  anteiligeUmstellung({ alterTarif: a, neuerTarif: b, periodeStart: "2024-01-01", zeitpunkt: "2024-07-01T12:00:00Z", zeitzone: "Z" });
  return "kein Fehler";
});
ende();
