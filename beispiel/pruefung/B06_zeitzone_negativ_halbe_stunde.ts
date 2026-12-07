// Zusage 6 (README:88-90), zeit.ts:121: '"-03:30" -> -210'.
import { anteiligeUmstellung, type Tarif } from "../modul/abrechnung.ts";
import { lokalesDatum, parseZeitzone } from "../modul/zeit.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe('parseZeitzone("+05:30") (Kontrolle)', 330, () => parseZeitzone("+05:30"));
pruefe('parseZeitzone("-03:30")', -210, () => parseZeitzone("-03:30"));
pruefe('parseZeitzone("-00:30")', -30, () => parseZeitzone("-00:30"));
// 2024-04-16T03:00Z ist in -03:30 der 15. April, 23:30 Uhr.
pruefe('lokalesDatum("2024-04-16T03:00:00Z", "-03:30")', { jahr: 2024, monat: 4, tag: 15 }, () => lokalesDatum("2024-04-16T03:00:00Z", "-03:30"));
// README-Beispiel mit Zone -03:30: Wechsel lokal am 15.04. -> 16 von 30 Tagen auf Pro.
const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
const pro: Tarif = { id: "pro", name: "Pro", preisNetto: 2000, periode: "P1M" };
pruefe("anteiligeUmstellung 2024-04-16T03:00Z, Zone -03:30", [-533, 1067], () =>
  anteiligeUmstellung({ alterTarif: basis, neuerTarif: pro, periodeStart: "2024-04-01", zeitpunkt: "2024-04-16T03:00:00Z", zeitzone: "-03:30" }).map((p) => p.netto));
ende();
