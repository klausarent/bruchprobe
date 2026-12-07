// Zusage 8 (README:104-105, abrechnung.ts:87): "Die Obergrenze maxCent gilt für die ganze Rechnung, egal wie viele Positionen sie hat."
import { berechneRabatt } from "../modul/abrechnung.ts";
import { ende, pruefe } from "./_hilfe.ts";
import { readmeBeispiel } from "./_readme.ts";

const p = { text: "Pro", netto: 2000 };
pruefe("berechneRabatt([2000], 50 %, max 500) (Test-Beispiel, Kontrolle)", 500, () => berechneRabatt([p], { prozent: 50, maxCent: 500 }));
pruefe("berechneRabatt([2000, 2000], 50 %, max 500)", 500, () => berechneRabatt([p, p], { prozent: 50, maxCent: 500 }));
pruefe("README-Beispiel mit 50 % statt 10 % (max 500): rechnung.rabatt", 500, () => readmeBeispiel(500, { prozent: 50, maxCent: 500 }).rechnung.rabatt);
ende();
