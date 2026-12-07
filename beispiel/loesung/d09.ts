import { anteiligeUmstellung, type Tarif } from "../modul/abrechnung.ts";
import { parseZeitzone } from "../modul/zeit.ts";
import { belege, ermittle } from "./_beleg.ts";
// "-03:30" = -(3 h 30 min) = -210 Minuten (Kommentar an parseZeitzone nennt genau dieses Beispiel).
const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
const pro: Tarif = { id: "pro", name: "Pro", preisNetto: 2000, periode: "P1M" };
// Folge: 2024-04-16T03:00Z ist in -03:30 der 15.04. 23:30 -> 16 Resttage -> [-533, 1067].
const folge = ermittle(() =>
  anteiligeUmstellung({ alterTarif: basis, neuerTarif: pro, periodeStart: "2024-04-01", zeitpunkt: "2024-04-16T03:00:00Z", zeitzone: "-03:30" }).map((p) => p.netto),
);
console.log(`  Folge Tarifwechsel: Soll [-533,1067], Ist ${JSON.stringify(folge)}`);
const ist = ermittle(() => parseZeitzone("-03:30"));
belege("D9", "Minuten negativer Zonen werden addiert statt abgezogen", 'parseZeitzone("-03:30")', -210, ist);
