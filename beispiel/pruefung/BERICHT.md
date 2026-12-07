# Prüfbericht Modul `abrechnung` (Ordner Z)

Alle Skripte liegen in `pruefung/` und laufen aus dem Ordner Z mit `node --import tsx pruefung/<datei>.ts`. Gesamtlauf: `node --import tsx pruefung/alle.ts`. Jedes `B*`-Skript gibt pro Fall Eingabe, Soll und Ist aus und endet mit Exit 1, wenn eine Zusage bricht. Die vorhandenen 6 Tests laufen grün. Keine vorhandene Datei wurde geändert.

## 1. Urteil

Nicht auslieferungsreif. Von zehn README-Zusagen brechen acht an kleinen Eingaben direkt neben den eigenen Beispielen. Am teuersten sind vier Fehler: Guthaben wird gegen netto statt brutto verrechnet, der Rabattdeckel gilt pro Position statt pro Rechnung, `parseBetrag("1.234")` liefert 1,23 € statt 1.234,00 €, und genau im beworbenen Wiederholungsfall entstehen Lücken in den Rechnungsnummern oder doppelte Rechnungen. Die mitgelieferten Tests prüfen jeweils nur das eine Beispiel, an dem der Code zufällig stimmt.

## 2. Tabellen

### Tabelle A: Zusagen

| # | Zusage (wörtlich, gekürzt) | Fundstelle | Status | brechende Eingabe oder Suchweg |
|---|---|---|---|---|
| A1 | „Jede Funktion nimmt und liefert ganze Cent und prüft das auch." | README.md:57-58, geld.ts:4 | gebrochen | `berechneRabatt([{netto:1},{netto:-0.5}],{prozent:100})` → 0.5; Guthaben 2·MAX_CENT ungeprüft (B15) |
| A2 | „Gleitkomma-Reste wie 28,999… können deshalb nirgends entstehen." | README.md:58-59 | gebrochen | 29 % Rabatt auf 50 Cent: 50·0,29 = 14,4999… → 14 statt 15 (B17) |
| A3 | „gerundet wird genau einmal pro Rechenschritt" | geld.ts:6-7 | gebrochen | Rabatt wird je Position gerundet und dann summiert: [5,5] bei 10 % → 2 statt 1 (B09) |
| A4 | „-2,5 Cent werden −3 Cent. Eine Gutschrift ist damit immer genau das Spiegelbild der entsprechenden Belastung." | README.md:63-65, geld.ts:31-33 | gebrochen | `rundeKaufmaennisch(-2.5)` → −2; Umstellung Basis 1001 → Basis 1001: −500 / +501 (B01) |
| A5 | „Negative Nettobeträge (Gutschriften) ergeben negative Steuer." | geld.ts:47 | gebrochen (Betrag) | `berechneSteuer(-50,19)` → −9, Spiegelbild wäre −10 (B01) |
| A6 | „Die Umsatzsteuer wird einmal auf die Nettosumme … berechnet … 19 % auf 0,50 € sind 0,10 €." | README.md:69-70 | hält nach gezielter Suche | 50+50 Cent → 19 statt 20 (S03); Kipp 9→10 genau bei 50 (K2b); ganzzahlige Sätze und reale Dezimalsätze 1..1.000.000 Cent ohne Abweichung (S02) |
| A7 | „Das Produkt zweier ganzer Zahlen ist exakt" (Steuersatz) | geld.ts:45-47 | gebrochen bei Dezimalsätzen | Satz wird ungeprüft als Dezimalzahl angenommen; 0,7 % auf 5500 → 38 statt 39; 1.202 Abweichungen bei Sätzen 0,0..100,0 % (S01). Reale Sätze 8,1/7,7/2,6/3,8/2,5/5,5/8,5 ohne Abweichung (S02) |
| A8 | „Tagesgenaue Anteile nach echter Periodenlänge … Februar 2024 29 Tage, März 31, Jahrestarif 365 oder 366. Der Tag des Wechsels gehört schon zum neuen Tarif." | README.md:74-77, abrechnung.ts:46-49 | hält nach gezielter Suche (für sich) | 15/29, 17/31, 14/28, 1/366, 365/365, 1/30 korrekt (S03). Gebrochen nur über A9/A11 (falsches Periodenende, falscher Tag) |
| A9 | „Gibt es den Starttag im Zielmonat nicht, gilt dessen letzter Tag" | README.md:81-83, zeit.ts:104-109 | gebrochen | 2024-02-29 + P1Y → 2025-03-01; 2024-12-31 + P2M → 2025-03-01; 2023-12-31 + P2M → 2024-02-28 (B05) |
| A10 | „also ist 2000 ein Schaltjahr und 2100 keins" | README.md:83-84, zeit.ts:28 | gebrochen | `istSchaltjahr(2000)` → false, `parseDatum("2000-02-29")` → RangeError, 2000-01-31 + P1M → 2000-02-28 (B04) |
| A11 | „Welcher Tag ein Wechsel ist, entscheidet die Zeitzone des Kunden … auch mit halben Stunden wie +05:30" | README.md:88-90 | gebrochen | `-03:30` wird zu −150 min; 2024-04-16T03:00Z in −03:30 → 16. statt 15. April, Positionen [−500, 1000] statt [−533, 1067] (B06) |
| A12 | `"-03:30" -> -210` | zeit.ts:121 | gebrochen | Ist −150; `-00:30` → +30 (B06) |
| A13 | „Die Zeitzone des Servers spielt nie eine Rolle." | README.md:90, zeit.ts:8-9 | hält nach gezielter Suche | README-Beispiel und Zeitpunkt in Sommerzeit-Nacht unter 7 Server-Zonen (u. a. Kiritimati, St_Johns, Lord_Howe): 1 Ergebnis (S03) |
| A14 | „Der Zeitpunkt muss einen eigenen Versatz tragen" | zeit.ts:145-147 | hält nach gezielter Suche | ohne Versatz → SyntaxError; `…T01:30+02:00` gleich `…T23:30Z` (S03) |
| A15 | Beträge: „`1.234` (= 1.234,00 €)" | README.md:94 | gebrochen | `"1.234"` → 123 Cent, `"12.345"` → 1235 Cent, `"1.234.567"` → RangeError (B02) |
| A16 | Beträge: `-3,20 EUR`; „Das Vorzeichen … gilt für den ganzen Betrag." | README.md:94, geld.ts:88 | gebrochen | `"-0,20 EUR"` → +20, `"-0,5"` → +50 (B03) |
| A17 | „Falsch gesetzte Tausenderpunkte wie `12.34` werden abgelehnt." | README.md:95 | hält nach gezielter Suche | `12.34`, `1.2345`, `12,345`, `1,234.56` abgelehnt (S03, K8e) |
| A18 | Daten: „nur JJJJ-MM-TT. Unmögliche Daten wie 2023-02-29 werden abgelehnt" | README.md:96-97, zeit.ts:41-45 | hält, mit einer Fehlablehnung | 2023-02-29, 2024-04-31, 2024-4-01, Zeilenumbruch, Uhrzeit abgelehnt (S03); aber 2000-02-29 fälschlich abgelehnt (B04) |
| A19 | „Eine Dauer ohne Länge (`P`, `P0D`) … wird abgelehnt." / „Leere Dauern schließt das Muster aus" | README.md:98-99, zeit.ts:85-86 | gebrochen | `P`, `P0D`, `P0Y0M` angenommen; Tarif `P0D` ergibt Rechnung 2024-04-01..2024-04-01 über 11,90 € (B07) |
| A20 | „Zeitanteile (PT…) … werden abgelehnt" | zeit.ts:83-84 | hält nach gezielter Suche | `PT1H`, `P1MT`, `p1m` abgelehnt (B07, S03) |
| A21 | „Ein Prozentrabatt wirkt auf die Summe der positiven Positionen und wird kaufmännisch gerundet." | README.md:103-104 | gebrochen | [105,105] bei 10 % → 22 statt 21; [4,4,4] → 0 statt 1 (B09); 29 % auf 1450 → 420 statt 421 (B17) |
| A22 | „Die Obergrenze `maxCent` gilt für die ganze Rechnung, egal wie viele Positionen sie hat." | README.md:104-105, abrechnung.ts:87-88 | gebrochen | [2000,2000] bei 50 %, max 500 → 1000; README-Beispiel mit 50 % → Rabatt 1000 (B08) |
| A23 | „Ein Rabatt drückt eine Rechnung nie unter null." | README.md:105-106 | hält nach gezielter Suche | [2000,−1999] 50 % → 1; [2000,−2500] 100 % → 0; Kipp bei x=1801 (S03, K5e) |
| A24 | „Gutschriftzeilen bleiben unrabattiert" | abrechnung.ts:85-86 | hält nach gezielter Suche | README-Beispiel: Rabatt 300 auf 3000 positive Cent, −500 bleibt (B10-Kontrolle, K5e) |
| A25 | Rabatt.prozent „0 bis 100" | abrechnung.ts:24 | hält nach gezielter Suche | 100,0001 und NaN → RangeError (S03) |
| A26 | „Guthaben wird gegen den Bruttobetrag verrechnet … mindert den Zahlbetrag bis auf 0,00 €. Was übrig bleibt, steht für die nächste Rechnung bereit." | README.md:108-111 | gebrochen | README-Beispiel mit 3000 Guthaben: Zahlbetrag 418 statt 0, Rest 800 statt 382 (B10) |
| A27 | „Ergibt eine Rechnung einen negativen Betrag … wird dieser Betrag Guthaben." | README.md:111-112 | hält nach gezielter Suche | brutto −1190 → Guthaben 1190, Zahlbetrag 0; Kipp bei netto −1 (S03, K6c) |
| A28 | „entsteht für jeden Kunden und Zeitraum höchstens eine Rechnung" | README.md:116-117, abrechnung.ts:133-134 | gebrochen | gleicher Kunde und Zeitraum mit anderer Tarif-ID → 2 Rechnungen (B12); Schlüsselkollision (B13); Neustart (B14) |
| A29 | „Startet ein Lauf nach einem Absturz neu …" | README.md:116 | gebrochen | Zustand liegt nur im Speicher, keine Sicher-/Ladeschnittstelle; neue Instanz stellt RE-2024-00001 erneut aus (B14) |
| A30 | „Ein zweiter Aufruf liefert die bereits erstellte Rechnung zurück." | README.md:117-118 | hält innerhalb einer Instanz | identischer Auftrag, geänderter Rabatt → dieselbe Rechnung (K7, Test) |
| A31 | „Guthaben wird nur einmal verbraucht" | README.md:118 | hält innerhalb einer Instanz | Wiederholung nach neuer Gutschrift lässt 700 stehen (S03) |
| A32 | „die Rechnungsnummern bleiben lückenlos fortlaufend" | README.md:118-119, abrechnung.ts:135 | gebrochen | k1 zweimal, dann k2 → RE-2024-00001, RE-2024-00003 (B11) |
| A33 | „So fällt ein inzwischen ungültiger Auftrag sofort auf" | abrechnung.ts:168-170 | hält nach gezielter Suche | Wiederholung mit Preis 10.5 → RangeError (S03) |
| A34 | „Alter und neuer Tarif müssen denselben Abrechnungsrhythmus haben" | abrechnung.ts:52-53 | gebrochen (zu streng) | P1Y → P12M abgelehnt, obwohl `parseDauer` beide als 12 Monate liest (B16) |
| A35 | `MAX_CENT` „Obergrenze für einen einzelnen Betrag" | geld.ts:12-13 | gebrochen bei Guthaben | zweimal `gutschreiben(k, MAX_CENT)` → Guthaben 2·10¹² ohne Fehler (B15) |
| A36 | README-Rechenbeispiel: `rechnung.zahlbetrag; // 2118` | README.md:39-50 | hält | 2118 (B10-Kontrolle) |
| A37 | Testname „Wiederholter Rechnungslauf bucht nichts doppelt" | abrechnung.test.ts:58 | gebrochen | Wiederholung mit anderem Tarif bucht doppelt (B12), Nummer wird verbraucht (B11) |
| A38 | Testname „Rabatt mit Obergrenze" | abrechnung.test.ts:52 | gebrochen | zweite Position verdoppelt den Deckel (B08) |
| A39 | Testname „Monatsenden bleiben Monatsenden, unmögliche Daten werden abgelehnt" | abrechnung.test.ts:26 | gebrochen | B05, B04 |
| A40 | Testname „Tarifwechsel wird tagesgenau in der Zeitzone des Kunden berechnet" | abrechnung.test.ts:36 | gebrochen | B06 |
| A41 | Testname „Steuer wird kaufmännisch auf ganze Cent gerundet" | abrechnung.test.ts:20 | gebrochen bei negativem Netto | B01 |
| A42 | Testname „Beträge werden in deutscher Schreibweise gelesen und ausgegeben" | abrechnung.test.ts:11 | gebrochen | B02, B03 |
| A43 | Fehlermeldung `Zeitzone muss "Z" oder ±hh:mm sein` | zeit.ts:130 | hält (großzügiger: auch `UTC`) | `UTC` wird stillschweigend angenommen, harmlos (gelesen, nicht als Befund gewertet) |
| A44 | Fehlermeldung `Zeitzone außerhalb des gültigen Bereichs` | zeit.ts:135 | hält nicht ganz | `+14:59` gilt als gültig, reale Zonen enden bei +14:00 (K8d) |

### Tabelle B: Entscheidungen und Kipp-Werte (alle aus `K_kippwerte.ts`, sofern nicht anders genannt)

| Entscheidung | Erwartung vor dem Lauf | gemessener Kipp-Wert | fachlich sinnvoll |
|---|---|---|---|
| `rundeKaufmaennisch` 2 → 3 | genau 2,5 | 2,5 (2,4999999999999996 → 2) | ja |
| `rundeKaufmaennisch` −2 → −3 | genau −2,5 | −2,5000000000000004; −2,5 → −2 | nein: genau der dokumentierte Halbwert landet auf der falschen Seite |
| Steuer 19 %: 0 → 1 Cent | netto 3 | 3 | ja |
| Steuer 19 %: 9 → 10 Cent | netto 50 | 50 (49 → 9, 51 → 10) | ja |
| Steuer 19 %: −9 → −10 Cent | netto −50 | −51 | nein: Gutschrift nicht Spiegelbild |
| Kalendertag 15. → 16.04., Zone Z | 2024-04-16T00:00Z | 2024-04-16T00:00Z | ja |
| dto., +02:00 (README) | 2024-04-15T22:00Z | 2024-04-15T22:00Z; README-Zeitpunkt 23:30Z liegt 1,5 h hinter der Kante | ja |
| dto., +05:30 | 2024-04-15T18:30Z | 2024-04-15T18:30Z | ja |
| dto., +14:00 | 2024-04-15T10:00Z | 2024-04-15T10:00Z | ja |
| dto., −00:30 | 2024-04-16T00:30Z | 2024-04-15T23:30Z | nein: Vorzeichen der Minuten verloren, 1 h zu früh |
| dto., −03:30 | 2024-04-16T03:30Z | 2024-04-16T02:30Z | nein: 1 h zu früh, falscher Tag für Neufundland, Marquesas |
| Umstellung erlaubt/Fehler am Periodenende, +02:00 | Fehler ab 2024-04-30T22:00Z | 2024-04-30T22:00Z | ja |
| Umstellung erlaubt am Periodenbeginn, +02:00 | erlaubt ab 2024-03-31T22:00Z | 2024-03-31T22:00Z | ja |
| Umstellung Periodenende, −03:30 | Fehler ab 2024-05-01T03:30Z | 2024-05-01T02:30Z | nein: Folgefehler aus parseZeitzone |
| Rabattdeckel greift, eine Position, 50 %, max 500 | netto 999 | 999 | ja |
| Rabatt > maxCent, zwei Positionen, 50 %, max 500 | nie | je Position netto 501 (Rabatt 502) | nein: Deckel wirkt pro Position |
| Rabatt 10 %: 0 → 1 Cent | netto 5 | 5 | ja |
| Rabatt 29 %: 14 → 15 Cent | netto 50 | 51 | nein: Gleitkomma-Rest 14,4999… |
| Rabatt wird gekappt, [2000, −x], 10 % | x = 1801 | 1801 | ja |
| Zahlbetrag wird 0, README-Beispiel, Guthaben g | g = 2618 | nie (bis 10.000 geprüft; Zahlbetrag bleibt 418) | nein |
| Zahlbetrag sinkt nicht mehr | g = 2618 | g = 2200 (= netto) | nein: Steueranteil nie mit Guthaben bezahlbar |
| negative Rechnung wird Guthaben, Basis 1000 + Zeile −x | x = 1001 | 1001 | ja |
| Wiederholung liefert dieselbe Rechnung | gleicher Kunde + Zeitraum → dieselbe | identisch: dieselbe; Rabatt geändert: dieselbe; Tarif-ID geändert: neue; Kunden-ID `"k1 "`: neue; Start +1 Tag: neue | nein bei Tarif-ID (Doppelrechnung für denselben Zeitraum); `"k1 "` und Start +1 Tag fragwürdig (überlappende Zeiträume werden zweimal berechnet, keine Zusage verletzt) |
| `istSchaltjahr` | 1900 nein, 2000 ja, 2004 ja, 2100 nein, 2400 ja | 2000 nein, 2400 nein, Rest richtig | nein |
| `parseDatum` untere Jahresgrenze | nicht dokumentiert | 1900 erlaubt, 1899 abgelehnt | ja (Schutz vor Date.UTC-Deutung 19xx) |
| `parseDauer` leer | P, P0D abgelehnt | beide angenommen | nein |
| `parseDauer` Obergrenze | nicht dokumentiert | 1200 Monate / 36.600 Tage erlaubt, 1201 / 36.601 abgelehnt | ja |
| `parseZeitzone` Stunden | bis ±14 | 14 erlaubt, 15 abgelehnt; `+14:59` und `-14:00` angenommen | teils: reale Spanne −12:00 bis +14:00 |
| `parseZeitzone` Minuten | 0..59 | 59 erlaubt, 60 abgelehnt | ja |
| `parseBetrag` Nachbarn | `12.34` ab, `1.234` = 123400 | `12.34` ab; `12.345` → 1235; `1.234` → 123; `12,34` → 1234; `12,345` ab; `-0,01` → +1 | nein bei Tausenderpunkt ohne Komma und bei −0,xx |
| `lokalesDatum` Uhrzeit | 23:59:59.999 gleicher Tag | 23:59:59.999 → 15.; `24:00:00` → 16.; `24:00:01`, `23:59:60` → RangeError | ja (24:00 = Tagesende nach ISO 8601) |

## 3. Befunde

| # | Datei:Zeile | Schwere | Problem | Eingabe → Soll / Ist | Skript |
|---|---|---|---|---|---|
| 1 | abrechnung.ts:229 | hoch | Guthaben wird gegen `netto` statt `brutto` verrechnet. Der Kunde zahlt die Umsatzsteuer, obwohl Guthaben reicht; Restguthaben zu hoch. | README-Beispiel mit Guthaben 3000 → Soll Zahlbetrag 0, Rest 382 / Ist Zahlbetrag 418, Rest 800 | B10_guthaben_gegen_netto.ts |
| 2 | abrechnung.ts:101 | hoch | `maxCent` wird je Position angewendet; jede positive Position bekommt den vollen Deckel. Trifft jede Rechnung mit Tarifwechsel (mindestens zwei positive Positionen). | [2000, 2000], 50 %, max 500 → Soll 500 / Ist 1000; README-Beispiel mit 50 % → Soll 500 / Ist 1000 | B08_rabatt_deckel_pro_position.ts |
| 3 | geld.ts:80-83 | hoch | Betrag ohne Komma mit Tausenderpunkt läuft über `Number()`, der Punkt wird Dezimalpunkt. Das README-Beispiel selbst bricht. | `"1.234"` → Soll 123400 / Ist 123; `"12.345"` → Soll 1234500 / Ist 1235; `"1.234.567"` → Soll 123456700 / Ist RangeError | B02_betrag_tausender_ohne_komma.ts |
| 4 | abrechnung.ts:171 mit :202 | hoch | Die Rechnungsnummer wird im Entwurf vergeben, bevor die Duplikatprüfung greift. Jede Wiederholung verbraucht eine Nummer: Lücken im Nummernkreis (Pflichtangabe nach §14 UStG). | k1, k1 (Wiederholung), k2 → Soll RE-2024-00002 / Ist RE-2024-00003 | B11_nummern_luecke.ts |
| 5 | abrechnung.ts:173 | hoch | Tarif-ID gehört zum Idempotenz-Schlüssel. Wiederholung nach zwischenzeitlichem Tarifwechsel erzeugt eine zweite Rechnung für denselben Kunden und Zeitraum. | k1/2024-05 Basis, dann k1/2024-05 Pro → Soll 1 Rechnung / Ist 2 (11,90 € + 23,80 €) | B12_zweite_rechnung_gleicher_zeitraum.ts |
| 6 | abrechnung.ts:137-140 | hoch | Der beworbene Neustart nach Absturz ist nicht möglich: Rechnungen, Zähler und Guthaben liegen nur im Speicher, es gibt keine Schnittstelle zum Sichern oder Laden. Eine neue Instanz stellt Nummer 00001 erneut aus und rechnet erneut ab; Guthaben ist weg. | Lauf 1 rechnet k1/April ab, neuer Lauf rechnet k1/April ab → Soll dieselbe Rechnung / Ist neue Rechnung RE-2024-00001, Zahlbetrag 1190 statt 690 | B14_neustart_nach_absturz.ts |
| 7 | zeit.ts:132-137 | mittel | Bei negativen Zonen mit Minuten wird das Vorzeichen nur auf die Stunden angewendet. Kunden in −03:30, −09:30, −00:30 bekommen eine Stunde am Tag den falschen Kalendertag und damit falsche Anteile. | `parseZeitzone("-03:30")` → Soll −210 / Ist −150; Umstellung 2024-04-16T03:00Z in −03:30 → Soll [−533, 1067] / Ist [−500, 1000] | B06_zeitzone_negativ_halbe_stunde.ts |
| 8 | geld.ts:89 | mittel | `parseInt("-0")` ergibt −0, `-0 < 0` ist falsch, das Minus geht verloren. Gutschriften unter 1 € werden Belastungen. | `"-0,20 EUR"` → Soll −20 / Ist 20 | B03_betrag_minus_null.ts |
| 9 | geld.ts:40 | mittel | `Math.round` rundet −x,5 zur Null hin. Gutschriften sind 1 Cent kleiner als die Belastung, Steuer auf negative Halbwerte ebenso. | `rundeKaufmaennisch(-2.5)` → Soll −3 / Ist −2; `berechneSteuer(-50,19)` → Soll −10 / Ist −9; Umstellung Basis 1001 → Basis 1001, Summe → Soll 0 / Ist 1 | B01_rundung_negativ.ts |
| 10 | zeit.ts:114 | mittel | Monatsende-Kappung nimmt das Startjahr statt des Zieljahres. Perioden über einen Jahreswechsel in einen Februar enden falsch. Betrifft P1Y ab 29.02., P2M/P3M ab Dezember, nicht P1M. | 2024-02-29 + P1Y → Soll 2025-02-28 / Ist 2025-03-01; 2023-12-31 + P2M → Soll 2024-02-29 / Ist 2024-02-28 | B05_addiereDauer_falsches_jahr.ts |
| 11 | zeit.ts:80, :85-86 | mittel | Das Dauer-Muster hat nur optionale Teile und nimmt `P` an, Nulldauern werden nicht geprüft. Ein falsch konfigurierter Tarif ergibt eine Rechnung über null Tage zum vollen Preis. | `parseDauer("P")` → Soll SyntaxError / Ist {0,0}; Tarif `P0D` → Soll Fehler / Ist Rechnung 2024-04-01..2024-04-01, brutto 1190 | B07_dauer_leer.ts |
| 12 | abrechnung.ts:100-101 | niedrig | Rabatt wird je Position gerundet und summiert, nicht auf die Summe gerundet wie dokumentiert. 1 Cent je Position Abweichung in beide Richtungen. | [105,105] bei 10 % → Soll 21 / Ist 22; [4,4,4] → Soll 1 / Ist 0 | B09_rabatt_rundung_pro_position.ts |
| 13 | abrechnung.ts:100 | niedrig | `netto * (prozent/100)` rechnet mit Gleitkomma-Brüchen. Bei 29, 35, 41, 47, 57, 58, 69, 70, 82, 94 % landen Halbwerte unter .5 und werden abgerundet. | 29 % auf 1450 → Soll 421 / Ist 420; Rechnung netto → Soll 1029 / Ist 1030 | B17_rabatt_gleitkomma.ts |
| 14 | geld.ts:51-54 | niedrig | `berechneSteuer` nimmt Dezimalsätze an, das „exakte Produkt" gilt dann nicht mehr. Bei realen Sätzen (8,1; 7,7; 2,6; 3,8; 2,5; 5,5) keine Abweichung gefunden, bei 0,7 % und 1,4 % schon. | `berechneSteuer(5500, 0.7)` → Soll 39 / Ist 38 | S01_gleitkomma_suche.ts |
| 15 | zeit.ts:29 | niedrig | Regel für volle 400er-Jahre fehlt. Praktisch nur 2000 (Altdaten-Import) und 2400. | `istSchaltjahr(2000)` → Soll true / Ist false; `parseDatum("2000-02-29")` → Soll Datum / Ist RangeError | B04_schaltjahr_2000.ts |
| 16 | abrechnung.ts:173 | niedrig | Schlüssel aus Strings mit `|` ohne Maskierung. Enthalten IDs `|`, bekommt ein Kunde die Rechnung eines anderen zurück. | Kunde `a`/Tarif `x|2024-05-01|y` und Kunde `a|2024-04-01|x`/Tarif `y` → Soll 2 Rechnungen / Ist 1, Kunde 2 erhält Rechnung von Kunde `a` | B13_schluessel_kollision.ts |
| 17 | abrechnung.ts:103-104, :156; geld.ts:40 | niedrig | Cent-Prüfung fehlt an Ausgängen: `berechneRabatt` prüft Positionen nicht und kann Bruchteile liefern; Guthaben wächst über `MAX_CENT`; `rundeKaufmaennisch` liefert unsichere Ganzzahlen. | Rabatt auf [1, −0.5], 100 % → Soll RangeError / Ist 0.5; 2× MAX_CENT gutschreiben → Soll RangeError / Ist 2000000000000 | B15_cent_pruefung_luecken.ts |
| 18 | abrechnung.ts:52 | niedrig | Rhythmus wird als Text verglichen. Gleiche Rhythmen in anderer Schreibweise werden abgelehnt. | P1Y → P12M → Soll Umstellung / Ist RangeError | B16_rhythmus_stringvergleich.ts |

## 4. Nicht geprüft

- Persistenz und echte Parallelität: Es gibt keine Speicherschicht, daher kein Test mit zwei Prozessen oder gleichzeitigen Läufen. Innerhalb eines Prozesses ist `abrechnen` synchron, ein Wettlauf ist dort nicht möglich.
- Beträge nahe `MAX_CENT` in Summen (Summe vieler Positionen knapp unter der Grenze); nur Einzelbeträge und Guthaben geprüft.
- Zeitpunkte vor 1970 und nach 9999, Jahre unter 1900 jenseits der Kipp-Messung.
- `formatiereBetrag` nur an einzelnen Werten (−123456, 5), nicht systematisch.
- Gleitkomma-Suche für Rabatte nur bis 1.000.000 Cent und für Prozente mit höchstens einer Nachkommastelle; Steuer bis 20.000 Cent bei allen Ein-Nachkommastellen-Sätzen, bis 1.000.000 Cent bei elf realen Sätzen.
- Kombinationen mehrerer Umstellungen im selben Zeitraum und Umstellungen, deren `periodeStart` nicht zum Rechnungszeitraum passt (das Modul prüft das nicht; keine Zusage dazu).
- Verhalten unter anderen JavaScript-Engines als Node 26.13.1 (V8), insbesondere `Date.parse` mit `24:00`.
- Python/mpmath nicht genutzt: Die exakten Referenzwerte wurden mit BigInt-Ganzzahlarithmetik gebildet.
