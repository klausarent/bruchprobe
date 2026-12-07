import { addiereDauer, formatiereDatum, parseDatum, parseDauer } from "../modul/zeit.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 5: fehlt der Starttag im Zielmonat, gilt dessen letzter Tag.
const plus = (s: string, d: string) => formatiereDatum(addiereDauer(parseDatum(s), parseDauer(d)));
console.log(`  Zweite Ausprägung: 2023-12-31 + P2M = ${plus("2023-12-31", "P2M")} (Soll 2024-02-29)`);
const ist = ermittle(() => plus("2024-02-29", "P1Y"));
belege("D10", "Monatsende wird mit der Länge des Zielmonats im Startjahr gekappt", '2024-02-29 + "P1Y"', "2025-02-28", ist);
