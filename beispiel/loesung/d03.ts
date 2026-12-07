import { parseBetrag } from "../modul/geld.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 7: "1.234" = 1.234,00 € = 123400 Cent.
const ist = ermittle(() => parseBetrag("1.234"));
belege("D3", "Tausenderpunkt ohne Komma wird als Dezimalpunkt gelesen", 'parseBetrag("1.234")', 123400, ist);
