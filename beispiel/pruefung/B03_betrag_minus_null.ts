// Zusage 7 (README:94 "-3,20 EUR"), geld.ts:88 "Das Vorzeichen ... gilt für den ganzen Betrag".
import { parseBetrag } from "../modul/geld.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe('parseBetrag("-1,20 EUR") (Kontrolle)', -120, () => parseBetrag("-1,20 EUR"));
pruefe('parseBetrag("-0,20 EUR")', -20, () => parseBetrag("-0,20 EUR"));
pruefe('parseBetrag("-0,5")', -50, () => parseBetrag("-0,5"));
ende();
