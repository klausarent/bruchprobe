# Was über weitere, nicht beabsichtigte Fehler bekannt ist

## Weitere Ausprägungen der zwölf Fehler (zählen nicht als neue Funde)

Ein Prüfer kann diese Stellen finden; sie sollten dem jeweiligen Dxx zugerechnet werden.

- D1: `parseDatum("1900-02-29")`/`"2100-02-29"` werden korrekt abgelehnt, aber `addiereDauer(2000-01-31, P1M)` liefert 2000-02-28 statt 2000-02-29. `lokalesDatum("2000-02-29T12:00Z", …)` wirft.
- D2: `parseDauer("P0M")`, `"P0Y"`, `"P0W"` ebenfalls akzeptiert. In `anteiligeUmstellung` und `abrechnen` führt eine Null-Dauer zu einem leeren Zeitraum (bei der Umstellung RangeError, beim Rechnungslauf eine Rechnung mit periodeStart == periodeEnde).
- D3: `"-1.234"` → -123; `"1.234.567"` wirft RangeError aus `rundeKaufmaennisch(NaN)` statt 123456700 zu liefern.
- D4: jede negative x,5-Stelle: Gutschriften in `anteiligeUmstellung` (z. B. alter Preis 999, 5 von 30 Tagen: Soll -167, Ist -166), negative Steuer bei Downgrade-Rechnungen.
- D5: weitere Prozentsätze mit demselben Effekt, z. B. 29 % auf 50, 57 % auf 50, 70 % auf 45 Cent.
- D6: Die Schleife rundet auch je Position statt einmal auf die Summe (drei Positionen à 1 Cent, 50 %: Soll 2, Ist 3).
- D9: `"-00:30"` ergibt +30 statt -30.
- D10: Jahrestarif ab 2024-02-29 hat 366 statt 365 Tage, damit falscher Tagessatz in `anteiligeUmstellung`.
- D12 + D7: Die zweite Rechnung aus D12 bekommt zusätzlich die Nummer aus dem Entwurf; Guthaben wird bei D12 ein zweites Mal verbraucht (Folge von D12, nicht eigener Fehler).

## Vermutete oder bewusst offen gelassene Schwächen (nicht in der Zählung)

1. `parseZeitzone` akzeptiert bis ±14:59 (`Math.abs(stunden) > 14`). Real gibt es höchstens +14:00 und -12:00. Keine README-Zusage dazu; als Fund „zu lax" vertretbar, aber kein eindeutiges Soll.
2. Idempotenzschlüssel mit `|` als Trenner: Eine Kunden-ID, die selbst `|` und ein Datum enthält, kann theoretisch mit einer anderen Kombination kollidieren (z. B. kundeId `"a|2024-04-01"` + Tarif-ID mit `|`). Sehr konstruiert; nach Behebung von D12 bleibt nur die Variante über die Kunden-ID, die ein Datum vortäuschen müsste und mit der festen Datumslänge praktisch ausgeschlossen ist.
3. `berechneSteuer` mit gebrochenem Steuersatz (z. B. 8,1 % oder 2,6 %): `netto * 8.1` ist nicht exakt. Für 19, 7, 16, 5, 20, 21, 8.1, 2.6, 7.7, 10, 25 % habe ich bis 20 000 Cent keinen Rundungsfehler gefunden; für andere Sätze nicht geprüft.
4. `parseDauer` erlaubt `W` zusammen mit anderen Einheiten (`P1M2W`). ISO 8601 (Basisform) kennt Wochen nur allein. Keine Zusage dazu, eher Toleranz als Fehler.
5. `parseBetrag` akzeptiert führende Nullen (`"0012,50"` → 1250) und kein Pluszeichen, kein Euro-Zeichen vorn. Nicht zugesagt.
6. `anteiligeUmstellung` prüft nicht, ob `periodeStart` zum Rhythmus des Kunden passt, und lehnt einen Wechsel genau am ersten Tag nach dem Zeitraum (Rest 0 Tage) mit RangeError ab. Halboffenes Intervall, also folgerichtig.
7. `Rechnungslauf` validiert den Steuersatz erst beim ersten `abrechnen`, nicht im Konstruktor. Kein falsches Ergebnis, nur späte Fehlermeldung.
8. Rechnungen sind flach kopierte Objekte; `positionen` ist das intern gespeicherte Array, ein Aufrufer könnte es über einen Cast verändern (`readonly` wirkt nur zur Compile-Zeit). Kein Fehler im Sinne einer Zusage.
9. `lokalesDatum` prüft das Datum im Zeitpunkt über `parseDatum`, die Uhrzeit (z. B. `25:00`) nur indirekt über `Date.parse` → NaN → RangeError (für `T25:00Z` ausgeführt: RangeError, korrekt). Alle Ausprägungen oben sind am 03.12.2026 ausgeführt und bestätigt.
10. Kein TypeScript-Compiler im Ordner verfügbar (nur tsx, das Typen nicht prüft). Typfehler habe ich durch Lesen ausgeschlossen, nicht durch `tsc`. Imports mit `.ts`-Endung brauchen in `tsc` `allowImportingTsExtensions`; das ist Konfiguration, kein Codefehler. Das Modul läuft auch mit Nodes eingebautem Type-Stripping (`node --test "modul/*.test.ts"`, Node 26.13.1, 6/6 grün).
