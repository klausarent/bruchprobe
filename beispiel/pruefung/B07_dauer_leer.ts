// Zusage 7 (README:98-99): "Eine Dauer ohne Länge (`P`, `P0D`) ... wird abgelehnt." zeit.ts:85-86.
import { Rechnungslauf } from "../modul/abrechnung.ts";
import { parseDauer } from "../modul/zeit.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe('parseDauer("PT1H") (Kontrolle)', "SyntaxError", () => parseDauer("PT1H"));
pruefe('parseDauer("P")', "SyntaxError", () => parseDauer("P"));
pruefe('parseDauer("P0D")', "Error", () => parseDauer("P0D"));
pruefe('parseDauer("P0Y0M")', "Error", () => parseDauer("P0Y0M"));
pruefe('Rechnungslauf mit Tarif periode "P0D"', "Error", () => {
  const r = new Rechnungslauf("RE").abrechnen({ kundeId: "k", tarif: { id: "x", name: "X", preisNetto: 1000, periode: "P0D" }, periodeStart: "2024-04-01" });
  return `${r.periodeStart}..${r.periodeEnde} brutto ${r.brutto}`;
});
ende();
