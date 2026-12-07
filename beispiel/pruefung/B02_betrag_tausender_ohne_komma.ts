// Zusage 7 (README:94): "`1.234` (= 1.234,00 €)" wird als 1.234,00 € gelesen.
import { parseBetrag } from "../modul/geld.ts";
import { ende, pruefe } from "./_hilfe.ts";

pruefe('parseBetrag("1.234")', 123400, () => parseBetrag("1.234"));
pruefe('parseBetrag("1.000 €")', 100000, () => parseBetrag("1.000 €"));
pruefe('parseBetrag("1.234,00") (Kontrolle, zweiter Weg)', 123400, () => parseBetrag("1.234,00"));
pruefe('parseBetrag("12.345")', 1234500, () => parseBetrag("12.345"));
pruefe('parseBetrag("1.234.567")', 123456700, () => parseBetrag("1.234.567"));
ende();
