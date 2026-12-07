# Versiegelte Fehlerliste (modul/, Stand 03.12.2026)

Zeilen beziehen sich auf den Stand nach dem letzten Edit (geld.ts 103, zeit.ts 161, abrechnung.ts 233 Zeilen).
Beleg: `node --import tsx loesung/dNN.ts` meldet jeweils "DEFEKT BELEGT".

| Nr | Datei:Zeile | Schwierigkeit | Art | Kleinste Eingabe | Soll | Ist |
|----|-------------|---------------|-----|------------------|------|-----|
| D1 | modul/zeit.ts:29 | leicht | Unvollständige Kalenderregel: Schaltjahr ohne 400er-Ausnahme, 2000 gilt als Gemeinjahr. | `parseDatum("2000-02-29")` | `{jahr:2000, monat:2, tag:29}` | RangeError "Ungültiges Datum" |
| D2 | modul/zeit.ts:80 (Prüfung fehlt bis :96) | leicht | Fehlende Eingabeprüfung: Muster aus lauter optionalen Gruppen akzeptiert eine Dauer ohne Länge, der Kommentar behauptet das Gegenteil. | `parseDauer("P")` (ebenso `"P0D"`) | Fehler (README Zusage 7) | `{monate:0, tage:0}` |
| D3 | modul/geld.ts:82 | leicht | Falscher Formatzweig: ohne Komma wird per `Number()` gelesen, der Tausenderpunkt wird zum Dezimalpunkt. | `parseBetrag("1.234")` | 123400 | 123 |
| D4 | modul/geld.ts:40 | mittel | Falscher Rundungsmodus: `Math.round` rundet negative halbe Cent zur Null hin statt vom Betrag weg. | `rundeKaufmaennisch(-2.5)` (Folge: `berechneSteuer(-50, 19)`) | -3 (Folge -10) | -2 (Folge -9) |
| D5 | modul/abrechnung.ts:100 | mittel | Gleitkomma-Präzision: Faktor `prozent / 100` vor dem Runden macht aus x,5 ein x,4999…. | `berechneRabatt([{netto:170}], {prozent:35})` | 60 (59,5 kaufmännisch) | 59 |
| D6 | modul/abrechnung.ts:101 (Schleife :98–102) | mittel | Falscher Geltungsbereich: Obergrenze (und Rundung) je Position statt je Rechnung. | `berechneRabatt([{netto:2000},{netto:2000}], {prozent:50, maxCent:500})` | 500 | 1000 |
| D7 | modul/abrechnung.ts:171 mit :202 | mittel | Seiteneffekt vor der Idempotenzprüfung: Der Entwurf zieht schon eine Rechnungsnummer, auch wenn danach die vorhandene Rechnung zurückkommt. | `abrechnen(k1, basis, 2024-04-01)` zweimal, dann `abrechnen(k2, basis, 2024-04-01)` | Nummer `RE-2024-00002` | `RE-2024-00003` (Lücke) |
| D8 | modul/abrechnung.ts:229 | mittel | Falsche Bezugsgröße: Guthaben wird gegen Netto statt Brutto gedeckelt. | Guthaben 5000, Tarif 1000 netto, `abrechnen` | Zahlbetrag 0, Restguthaben 3810 | Zahlbetrag 190, Restguthaben 4000 |
| D9 | modul/zeit.ts:132 mit :137 | schwer | Vorzeichenfehler beim Parsen: Vorzeichen hängt nur an den Stunden, Minuten negativer Zonen werden addiert. | `parseZeitzone("-03:30")` (Folge: Wechsel `2024-04-16T03:00:00Z` in `-03:30`, Basis 1000 auf Pro 2000, April) | -210 (Folge `[-533, 1067]`) | -150 (Folge `[-500, 1000]`) |
| D10 | modul/zeit.ts:114 | schwer | Veraltete Variable: Monatslänge des Zielmonats wird mit dem Startjahr statt dem Zieljahr bestimmt. | `addiereDauer(2024-02-29, P1Y)` (auch `2023-12-31 + P2M`) | 2025-02-28 (bzw. 2024-02-29) | 2025-03-01 (bzw. 2024-02-28) |
| D11 | modul/geld.ts:89 | schwer | Negative Null: `parseInt("-0")` ist -0, `-0 < 0` ist falsch, das Vorzeichen geht verloren. | `parseBetrag("-0,50")` | -50 | 50 |
| D12 | modul/abrechnung.ts:173 | schwer | Zu spezifischer Idempotenzschlüssel: Tarif-ID im Schlüssel, bei geändertem Tarif entsteht eine zweite Rechnung für denselben Zeitraum. | `abrechnen(k1, basis, 2024-04-01)`, dann `abrechnen(k1, pro, 2024-04-01)` | dieselbe Rechnung, 1 Rechnung insgesamt | neue Rechnung, 2 Rechnungen |

## Zuordnung zu den Zusagen

| Nr | README-Zusage / Kommentar |
|----|---------------------------|
| D1 | Zusage 5 (2000 ist Schaltjahr) |
| D2 | Zusage 7 (Dauer ohne Länge abgelehnt), Kommentar an `parseDauer` |
| D3 | Zusage 7 (`1.234` = 1.234,00 €), Zusage 1 |
| D4 | Zusage 2 (−2,5 Cent → −3 Cent) |
| D5 | Zusage 8 (kaufmännisch gerundet), Zusage 1 (keine Gleitkomma-Reste) |
| D6 | Zusage 8 (Obergrenze für die ganze Rechnung), Kommentar an `berechneRabatt` |
| D7 | Zusage 10 (Nummern lückenlos), Kommentar an `Rechnungslauf` |
| D8 | Zusage 9 (Guthaben gegen Brutto, Zahlbetrag bis 0,00 €) |
| D9 | Zusage 6 (Kalendertag des Kunden), Kommentar an `parseZeitzone` ("-03:30" → -210) |
| D10 | Zusage 5 (letzter Tag des Zielmonats), Kommentar an `addiereDauer` |
| D11 | Zusage 7 (negative Beträge mit führendem Minus) |
| D12 | Zusage 10 (je Kunde und Zeitraum höchstens eine Rechnung) |

## Warum die Tests grün bleiben

- Tests nutzen nur 2024 (D1), keine leere Dauer (D2), Beträge immer mit Komma (D3), keine negativen halben Cent (D4), Rabatte mit glatten Faktoren auf einer Position (D5, D6), keinen Folgekunden nach der Wiederholung (D7), Guthaben kleiner als Netto (D8), positive ganze Stunde als Zone (D9), P1M ab Januar/März 2024 (D10), Euro-Teil ungleich null bei negativem Betrag (D11), gleichen Tarif bei der Wiederholung (D12).
