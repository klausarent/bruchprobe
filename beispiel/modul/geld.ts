/**
 * Geldbeträge in ganzen Cent.
 *
 * Alle öffentlichen Funktionen nehmen und liefern ganze Cent als `number`.
 * Euro mit Nachkommastellen tauchen nur an den Rändern auf: beim Einlesen von
 * Text und bei der Ausgabe. Dazwischen wird nie mit Bruchteilen von Cent
 * weitergerechnet, gerundet wird genau einmal pro Rechenschritt.
 */

export type Cent = number;

/** Obergrenze für einen einzelnen Betrag: 10 Mrd. Euro, weit unter 2^53. */
export const MAX_CENT: Cent = 1_000_000_000_000;

/**
 * Prüft, dass ein Wert ein ganzzahliger Cent-Betrag im erlaubten Bereich ist,
 * und gibt ihn unverändert zurück. So lässt sich die Prüfung direkt in
 * Ausdrücke einbauen: `const netto = pruefeCent(eingabe, "Netto")`.
 */
export function pruefeCent(wert: number, name = "Betrag"): Cent {
  if (!Number.isSafeInteger(wert)) {
    throw new RangeError(`${name} muss ein ganzzahliger Cent-Betrag sein, war ${wert}`);
  }
  if (Math.abs(wert) > MAX_CENT) {
    throw new RangeError(`${name} liegt außerhalb des erlaubten Bereichs: ${wert}`);
  }
  return wert;
}

/**
 * Kaufmännische Rundung auf ganze Cent: ab einem halben Cent wird aufgerundet.
 * Math.round setzt genau diese Regel um und ist schneller als jede
 * String-basierte Variante. Das `+ 0` macht aus einer -0 eine 0, damit
 * Vergleiche mit Object.is und JSON-Ausgaben sauber bleiben.
 */
export function rundeKaufmaennisch(wert: number): Cent {
  if (!Number.isFinite(wert)) {
    throw new RangeError(`Kann ${wert} nicht auf Cent runden`);
  }
  return Math.round(wert) + 0;
}

/**
 * Steuer auf einen Nettobetrag. Der Satz wird in Prozent angegeben (19 für 19 %).
 * Gerechnet wird `netto * satz / 100`: Das Produkt zweier ganzer Zahlen ist
 * exakt, erst die Division erzeugt Nachkommastellen, die dann einmal gerundet
 * werden. Negative Nettobeträge (Gutschriften) ergeben negative Steuer.
 */
export function berechneSteuer(netto: Cent, satzProzent: number): Cent {
  pruefeCent(netto, "Nettobetrag");
  if (!Number.isFinite(satzProzent) || satzProzent < 0 || satzProzent > 100) {
    throw new RangeError(`Steuersatz muss zwischen 0 und 100 liegen, war ${satzProzent}`);
  }
  return rundeKaufmaennisch((netto * satzProzent) / 100);
}

/**
 * Erlaubte Schreibweisen: optionales Minus, Euro-Teil mit oder ohne
 * Tausenderpunkte, optional Komma mit ein oder zwei Nachkommastellen.
 * Tausenderpunkte müssen korrekt gesetzt sein ("1.234", nicht "12.34").
 */
const BETRAG_MUSTER = /^-?(?:\d{1,3}(?:\.\d{3})+|\d+)(?:,\d{1,2})?$/;

/**
 * Liest einen Betrag in deutscher Schreibweise und liefert Cent.
 *
 *   "1.234,56"  -> 123456
 *   "12,5 €"    -> 1250
 *   "-3,20 EUR" -> -320
 *
 * Bewusst ohne parseFloat: "0,29" * 100 ergäbe in Gleitkomma 28,999…, deshalb
 * werden Euro- und Cent-Teil getrennt als ganze Zahlen gelesen.
 */
export function parseBetrag(text: string): Cent {
  const bereinigt = text.trim().replace(/\s*(?:€|EUR)$/i, "");
  if (!BETRAG_MUSTER.test(bereinigt)) {
    throw new SyntaxError(`Ungültiger Betrag: "${text}"`);
  }

  if (!bereinigt.includes(",")) {
    // Ganze Euro ohne Nachkommastellen, etwa "12" oder "1.234".
    return pruefeCent(rundeKaufmaennisch(Number(bereinigt) * 100));
  }

  const [ganzTeil, nachkomma] = bereinigt.split(",");
  const euro = Number.parseInt(ganzTeil.replace(/\./g, ""), 10);
  const cent = Number.parseInt(nachkomma.padEnd(2, "0"), 10);
  // Das Vorzeichen steht vor dem Euro-Teil und gilt für den ganzen Betrag.
  const betrag = euro < 0 ? euro * 100 - cent : euro * 100 + cent;
  return pruefeCent(betrag);
}

/** Formatiert Cent als deutschen Euro-Betrag: -123456 -> "-1.234,56 €". */
export function formatiereBetrag(cent: Cent): string {
  pruefeCent(cent);
  const vorzeichen = cent < 0 ? "-" : "";
  const betrag = Math.abs(cent);
  const euro = Math.floor(betrag / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const rest = (betrag % 100).toString().padStart(2, "0");
  return `${vorzeichen}${euro},${rest} €`;
}
