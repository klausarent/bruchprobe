import { berechneRabatt } from "../modul/abrechnung.ts";
console.log("29 % auf 50 ct:", berechneRabatt([{ netto: 50 } as any], { prozent: 29 } as any), "Soll 15");
console.log("35 % auf 170 ct:", berechneRabatt([{ netto: 170 } as any], { prozent: 35 } as any), "Soll 60");
