import { berechneRabatt } from "../modul/abrechnung.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 8: maxCent gilt für die ganze Rechnung.
const positionen = [
  { text: "Pro", netto: 2000 },
  { text: "Zusatzmodul", netto: 2000 },
];
const ist = ermittle(() => berechneRabatt(positionen, { prozent: 50, maxCent: 500 }));
belege("D6", "Obergrenze wird je Position statt je Rechnung angewendet", "berechneRabatt([{netto:2000},{netto:2000}], {prozent:50, maxCent:500})", 500, ist);
