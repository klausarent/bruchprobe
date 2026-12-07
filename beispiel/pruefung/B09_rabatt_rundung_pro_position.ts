// Zusage 8 (README:103-104): "Ein Prozentrabatt wirkt auf die Summe der positiven Positionen und wird kaufmännisch gerundet."
// Soll: rund(10 % von Summe). Ist: Summe der je Position gerundeten Rabatte.
import { berechneRabatt } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";

const pos = (n: number) => ({ text: "x", netto: n });
pruefe("berechneRabatt([5, 5], 10 %): 10 % von 10 Cent = 1 Cent", 1, () => berechneRabatt([pos(5), pos(5)], { prozent: 10 }));
pruefe("berechneRabatt([105, 105], 10 %): 10 % von 210 = 21", 21, () => berechneRabatt([pos(105), pos(105)], { prozent: 10 }));
pruefe("berechneRabatt([4, 4, 4], 10 %): 10 % von 12 = 1", 1, () => berechneRabatt([pos(4), pos(4), pos(4)], { prozent: 10 }));
ende();
