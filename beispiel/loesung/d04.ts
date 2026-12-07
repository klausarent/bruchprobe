import { berechneSteuer, rundeKaufmaennisch } from "../modul/geld.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 2: -2,5 Cent werden -3 Cent (vom Betrag weg gerundet).
const ist = ermittle(() => rundeKaufmaennisch(-2.5));
console.log(`  Folge: berechneSteuer(-50, 19) = ${berechneSteuer(-50, 19)} (Soll -10, Spiegelbild von berechneSteuer(50, 19) = ${berechneSteuer(50, 19)})`);
belege("D4", "Math.round rundet negative halbe Cent zur Null hin", "rundeKaufmaennisch(-2.5)", -3, ist);
