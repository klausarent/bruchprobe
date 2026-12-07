import { parseBetrag } from "../modul/geld.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 7: führendes Minus macht den Betrag negativ.
const ist = ermittle(() => parseBetrag("-0,50"));
belege("D11", "Vorzeichen geht bei Euro-Teil -0 verloren", 'parseBetrag("-0,50")', -50, ist);
