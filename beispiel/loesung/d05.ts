import { berechneRabatt } from "../modul/abrechnung.ts";
import { belege, ermittle } from "./_beleg.ts";
// 35 % von 170 Cent = 59,5 Cent -> kaufmännisch 60 Cent (README Zusage 8 und 1).
const ist = ermittle(() => berechneRabatt([{ text: "Zusatz", netto: 170 }], { prozent: 35 }));
console.log(`  Zwischenwert im Modul: 170 * (35 / 100) = ${170 * (35 / 100)}`);
belege("D5", "Gleitkomma-Faktor prozent/100 vor dem Runden", "berechneRabatt([{netto:170}], {prozent:35})", 60, ist);
