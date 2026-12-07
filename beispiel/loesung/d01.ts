import { parseDatum } from "../modul/zeit.ts";
import { belege, ermittle } from "./_beleg.ts";
// 2000 ist durch 400 teilbar und damit gregorianisches Schaltjahr (README Zusage 5).
const ist = ermittle(() => parseDatum("2000-02-29"));
belege("D1", "Schaltjahrregel ohne 400er-Ausnahme", 'parseDatum("2000-02-29")', { jahr: 2000, monat: 2, tag: 29 }, ist);
