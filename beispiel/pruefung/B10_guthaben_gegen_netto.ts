// Zusage 9 (README:108-110): "Guthaben wird gegen den Bruttobetrag verrechnet ... mindert den Zahlbetrag bis auf 0,00 €."
import { ende, pruefe } from "./_hilfe.ts";
import { readmeBeispiel } from "./_readme.ts";

pruefe("README-Beispiel, Guthaben 500 (Kontrolle): zahlbetrag", 2118, () => readmeBeispiel(500).rechnung.zahlbetrag);
pruefe("README-Beispiel, Guthaben 3000: zahlbetrag", 0, () => readmeBeispiel(3000).rechnung.zahlbetrag);
pruefe("README-Beispiel, Guthaben 3000: Restguthaben", 3000 - 2618, () => readmeBeispiel(3000).lauf.guthabenVon("k1"));
pruefe("README-Beispiel, Guthaben 2618 (= brutto): zahlbetrag", 0, () => readmeBeispiel(2618).rechnung.zahlbetrag);
ende();
