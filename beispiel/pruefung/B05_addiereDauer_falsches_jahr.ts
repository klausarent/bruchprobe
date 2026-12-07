// Zusage 5 (README:81-83, zeit.ts:104-109): "Gibt es den Starttag im Zielmonat nicht, gilt dessen letzter Tag".
import { Rechnungslauf } from "../modul/abrechnung.ts";
import { addiereDauer, formatiereDatum, parseDatum, parseDauer } from "../modul/zeit.ts";
import { ende, pruefe } from "./_hilfe.ts";

const plus = (s: string, d: string) => formatiereDatum(addiereDauer(parseDatum(s), parseDauer(d)));
pruefe("2024-01-31 + P1M (README, Kontrolle)", "2024-02-29", () => plus("2024-01-31", "P1M"));
pruefe("2024-02-29 + P1Y", "2025-02-28", () => plus("2024-02-29", "P1Y"));
pruefe("2024-12-31 + P2M", "2025-02-28", () => plus("2024-12-31", "P2M"));
pruefe("2023-12-31 + P2M", "2024-02-29", () => plus("2023-12-31", "P2M"));
pruefe("2024-01-31 + P13M", "2025-02-28", () => plus("2024-01-31", "P13M"));
pruefe("Rechnung Jahrestarif ab 2024-02-29: periodeEnde", "2025-02-28", () =>
  new Rechnungslauf("RE").abrechnen({ kundeId: "k", tarif: { id: "j", name: "Jahr", preisNetto: 12000, periode: "P1Y" }, periodeStart: "2024-02-29" }).periodeEnde);
ende();
