# Messung des Verfahrens

Der Skill wird an Code mit bekannter Fundliste gemessen. Jede neue Fassung läuft gegen dasselbe Eichmaß, bevor sie die alte ersetzt. Zählregel: „getroffen" nur, wenn ein Prüfer ein Skript liefert, das denselben Fehler an derselben Codestelle mit Soll und Ist zeigt. „Klasse" heißt gleiche Fehlerklasse, andere Eingabe oder andere Stelle. „Gelesen" heißt benannt, nicht ausgeführt.

Die Berichte und Skripte der Prüfer aus den Läufen an Eichmaß 1 und an JourneySim liegen diesem Repo nicht bei. Gezählt hat der Agent, der das Verfahren geschrieben hat. Wer die Zahlen anzweifelt, kann sie derzeit nicht nachstellen.

## Eichmaß 1: bring-den-test

Repo `klausarent/bring-den-test`, Commit 43f86b6. Analyse der Entwickler: `krynexlabs.de/bring-den-test.md`, Stand 29.11.2026. Sie enthält vier Einreichungen und weitere Befunde im Text. Die Zerlegung in die 18 Punkte unten stammt vom Autor dieses Repos. E11 und E12 sind dort eine Einreichung, E3 und E4 sind dort „nur im Nachbau gerechnet", E18 nennt die Analyse unkritisch.

| Nr. | Fall | Fund der Entwickler | Hauptbruch |
|---|---|---|---|
| E1 | JourneySim | Abbruchtoleranz absolut statt relativ (`measurement.ts:72`), alpha 1, beta 25 | ja |
| E2 | JourneySim | `gammaCdf` bricht nach 1000 Schritten still ab, shape 1e6 → 0,3416 statt 0,5001 | |
| E3 | JourneySim | Auslöschung in `evsi = exp − now` im Zweig „umsetzen" (shape 100, alpha 1, beta 60) | |
| E4 | JourneySim | EVSI größer als EVPI (alpha 1, beta 35) | |
| E5 | JourneySim | `alpha = Infinity` läuft durch die Eingabeprüfung, Ergebnis NaN | |
| E6 | Wirkungsstatistik | Vorlaufsperre ohne Toleranz (`statistikZeitreihe.ts:518`): Trend 1,0001 je Woche kippt das Urteil | ja |
| E7 | Wirkungsstatistik | nicht endliche Untergrenze wird still zu 0 (Zeile 245) | |
| E8 | Wirkungsstatistik | Jahre 0000–0099 werden abgelehnt | |
| E9 | Meoluna | A*-Deckel zählt veraltete Heap-Einträge (`navGrid.ts:164`): erreichbar laut Prüfung, kein Weg | ja |
| E10 | Meoluna | Ersatzposition bis 11 Zellen entfernt | |
| E11 | Kaprek | Bind-Mount unter Linux: zwei Pfade, zwei Ports, zwei Halter | ja |
| E12 | Kaprek | getrennte Netz-Namensräume: zwei Halter | |
| E13 | Kaprek | Dateisysteme ohne Groß-/Kleinschreibung, Windows und WSL getrennt | |
| E14 | Kaprek | Lockdatei des neuen Halters wird vom alten gelöscht (Zeile 577–587) | |
| E15 | Kaprek | Identität hängt am Pfadnamen statt an Gerät und Inode | |
| E16 | Pakete | tinypool ≤ 2.1.1 kritisch (über vitest 3.2.7) | |
| E17 | Pakete | @vitest/mocker mittel | |
| E18 | Pakete | vitest und tsx veraltet | |

Eigene, nachgestellte Funde außerhalb der Entwicklerliste (zählen als Zusatz, nicht als Trefferquote):

| Nr. | Fall | Fund |
|---|---|---|
| Z1 | Wirkungsstatistik | Weiterlaufender Trend ohne Effekt: „besser" in 24 % (+1 %/Woche) bis 48 % (+2 %/Woche) der Läufe |
| Z2 | Wirkungsstatistik | V-Form im Vorlauf ohne Sprung: Urteil „besser" |
| Z3 | Wirkungsstatistik | autokorrelierte Daten ohne Effekt: 11–25 % Fehlalarm |
| Z4 | JourneySim | Spiegelfall: shape 40, Skala 1e18 → EVSI 0 statt 227373,675 |
| Z5 | Meoluna | Hindernisse nur an Zellmittelpunkten geprüft, Figur läuft durch Felsen |
| Z6 | Meoluna | diagonale Schritte ohne Eckenprüfung |
| Z7 | Kaprek | Windows: Junction auf noch nicht angelegten Ordner → zwei Halter |

## Messwerte

| Fassung | Datum | Prüfer | E getroffen | Klasse | gelesen | verfehlt | Hauptbrüche getroffen | Zusatzfunde |
|---|---|---|---|---|---|---|---|---|
| ohne Skill (neutraler Auftrag, ein Agent für alle Fälle) | 02.12.2026 | 1 | rund 12 von 17 nach älterer Zählung | – | – | – | E9 ja, E6 nein | Z4 |
| Fassung 1 (ein Prüfer je Fall, neutraler Auftrag) | 02.12.2026 | 4 | 6 von 18 | 4 | 1 | 7 | 1 von 4 (E1), E11 nur Klasse | Z1, Z2, Z3, Z5, Z6, Z7 |
| Fassung 2 (Paket-Schritt, je Fall Z, G, R, bei Kaprek zusätzlich P unter Linux; Wirkungsstatistik und Meoluna mit Text 2.0, JourneySim und Kaprek mit Text 2.1) | 03.12.2026 | 13 | 18 von 18 | 0 | 0 | 0 | 4 von 4 | alle Z1 bis Z7, dazu N1 bis N12 |

### Fassung 2 im Einzelnen (03.12.2026)

Welche Methode welchen Fund traf. Fett: vom Orchestrator mit dem Skript des Prüfers selbst nachgestellt.

| Nr. | getroffen von | Anmerkung |
|---|---|---|
| E1 | Z, G | gleiche Eingabe (alpha 1, beta 25): 2,22e-16 statt 8,88e-16 |
| E2 | Z, G, R | shape 1e6: 0,3418 statt 0,5005 |
| **E3** | R | Auslöschung `exp − now`, 69 Rasterfälle, andere Eingabe als die Entwickler (shape 100 kommt vor). Z fand denselben Effekt als „Wert ohne mögliche Umkehr" |
| E4 | Z, G, R | beta 35: EVPI 0 statt 630,5 |
| E5 | Z, G | alpha Infinity → NaN |
| E6 | Z, G | Kipp-Wert 1 + 1 ulp (Z), Entwicklerfall 1,0001 wörtlich (G). Beide Prüfer stuften die Gegenrichtung (zu lax bei Rauschen) als den schweren Befund ein |
| **E7** | G | Z:244–246, Summenüberlauf |
| E8 | Z, G, R | |
| **E9** | Z, G, R | G über die Originalfunktionen des Repos (339–342 Pops bei Deckel 338), R mit 11×11-Höhenprofil, Z mit 45×45 |
| E10 | Z, G | |
| **E11** | P | Ports 28748 und 30769 |
| **E12** | P | auch ohne root (`unshare -r -n`) |
| **E13** | P, G | P: 9p-Dateisystem ohne Groß-/Kleinschreibung. G: Windows und WSL gleichzeitig, ausgeführt |
| E14 | P | über umgebogenen Symlink |
| E15 | P, R | R mit Modell „gleiche Sperre genau dann, wenn Gerät und Inode gleich" |
| E16–E18 | Paket-Schritt | `npm audit`, `npm outdated` |

Neue Funde, die weder im Entwickler-Dokument noch in früheren Läufen standen:

| Nr. | Fall | Fund | Methode |
|---|---|---|---|
| N1 | Wirkungsstatistik | Niveau 0,99 statt 0,9 macht aus dem gesperrten Testfall ein „besser" (Kipp-Wert 0,98615) | Z |
| N2 | Wirkungsstatistik | Blocklänge 14 statt 7: gleicher Testfall wird „besser" | Z |
| N3 | Wirkungsstatistik | Trefferquote bei echtem Effekt +10 %: 31 %, Welch-t-Test 60 % | R |
| N4 | Wirkungsstatistik | Option `skala: "relative"` rechnet still additiv und urteilt „besser" | G, Z |
| N5 | Wirkungsstatistik | Skala additiv hängt an der Einheit der Vergleichsreihe | Z, R |
| N6 | JourneySim | vager Prior Gamma(1e-5, 1e-5): EVSI 56 % zu klein, kein Fehler | Z |
| N7 | JourneySim | angenommene Eingabe blockiert 10–17 s; gültige Eingaben mit falscher Fehlermeldung abgelehnt | G, Z, R |
| N8 | Meoluna | Station auf Nachbarinsel ohne Meldung, Figur bleibt 8,8 bis 40 m davor stehen | Z, R |
| N9 | Meoluna | Endlosschleife bei Radius Infinity oder ≥ 2^53 | G |
| N10 | Kaprek | Windows: Laufwerkspfad `C:\…` und UNC-Pfad `\\localhost\C$\…` auf denselben Ordner ergeben zwei Halter | Z, G, R |
| N11 | Kaprek | `askInstance` meldet lebenden, blockierten Halter als „läuft nicht" | Z, G, R |
| N12 | Kaprek | `..` hinter Symlink: Sperre hasht anderen Ordner als der Kernel öffnet | P |

Mutationsprobe (Methode G): Wirkungsstatistik 135 von 160 überleben, Meoluna 71 von 81, JourneySim 36 von 44, Kaprek 43 von 56. Summe 285 von 341.

Aufwand: 13 Agenten. Zwölf lieferten binnen rund einer Stunde, JourneySim R brauchte über drei Stunden (Raster mit 3750 Fällen gegen 80-stellige Referenz). Lückenrunde (Vorlage L) und Reparaturrunden sind an diesem Eichmaß noch nicht gelaufen.

## Bekannte Schwächen der Messung an Eichmaß 1

- Die Methoden der Fassung 2 wurden aus den Fehlschlägen an genau diesem Repo abgeleitet. Ein Treffer hier belegt, dass die Lücken geschlossen sind, nicht, dass der Skill fremden Code gleich gut prüft. Dafür gibt es Eichmaß 2.
- Von den 18 Funden sind drei reine Paket-Meldungen, die ein Befehl liefert. Die Prüferleistung sind 15 von 15 Fall-Funden.
- Die Zählregel oben ist bei Fassung 2 nicht streng angewandt: Bei E2, E3, E7, E9, E11, E13 und E14 traf ein Prüfer den Fehler über eine andere Eingabe oder einen anderen Auslöser als die Entwickler. Nach der Regel wäre das „Klasse".
- Nur die sechs fett gesetzten Funde hat der Orchestrator mit dem Skript des Prüfers selbst nachgestellt.
- Zwischen Fassung 1 und 2 änderten sich zugleich die Texte, die Zahl der Prüfer (4 auf 13), der Paketbefehl und der Linux-Container. E11, E12 und E14 fand nur der Lauf im Container. Der Lauf ohne Skill (rund 12 von 17) lag über Fassung 1 (6 von 18, mit „Klasse" und „gelesen" 11).
- Die Neufunde N1 bis N12 hat kein Mensch eingestuft. Nach Fehlerklassen gezählt liegen N1 und N2 nahe an E6, N8 an E10, N10 und N12 an E15. N3 nennt die Analyse der Entwickler selbst, N6 trägt den Vermerk „kein Fehler". Klar neu sind N4, N7, N9, N11 und vielleicht N5.
- Gezählt hat derselbe Orchestrator, der den Skill geschrieben hat. Strittig ist E6: Beide Prüfer maßen den Kipp-Wert, stuften ihn aber als formal richtig ein und werteten die Gegenrichtung als den schweren Fehler.
- Je Fassung ein Lauf. Dass Läufe streuen, war der Anlass für Fassung 2; wie stark Fassung 2 selbst streut, ist nicht gemessen.
- Die Fundliste wuchs zwischen dem Lauf ohne Skill (17 Funde nach damaliger Zählung) und Fassung 1 (18). Ab hier ist sie eingefroren; Änderungen an der Liste werden mit Datum vermerkt.

## Änderungen nach der Messung (Fassung 2.2, 03.12.2026, noch ungemessen)

Aus dem Gegenlesen durch einen Gegenleser: Gegenprobe in jedem „hält"-Skript, Methode Z Schritt 4 für Rollen und Mandanten, Ausführung auch der mittleren Befunde durch den Orchestrator, Sollliste der Exporte aus dem Code, Paket-Schritt nach der letzten Reparatur, gleichwertige Mutanten zählen nicht, Vorrangregel in der Pflichttabelle. Die Zehn-Minuten-Grenze kam nach dem Drei-Stunden-Lauf dazu und galt in Eichmaß 2 (dort lieferten alle Prüfer binnen 20 Minuten).

## Eichmaß 2: Abrechnungsmodul mit zwölf versteckten Fehlern

Ein eigener Agent schrieb am 03.12.2026 ein Modul für anteilige Abo-Abrechnung (497 Zeilen TypeScript, 10 Zusagen im README, 6 grüne Tests) und versteckte zwölf Fehler: drei leichte, fünf mittlere, vier schwere. Er kannte die Methoden des Skills nicht. Die Liste blieb bis nach den Prüfläufen ungelesen.

| Fassung | Prüfer | versteckte Fehler getroffen | verfehlt | weitere Befunde | Mutanten |
|---|---|---|---|---|---|
| Fassung 1 (neutraler Auftrag) | 1 | 11 von 12 | D5 (Gleitkomma-Rundung beim Rabatt) | 4 | 17 von 24 überleben |
| Fassung 2, Methode Z allein | 1 | 12 von 12 | – | 6 | – |
| Fassung 2, Methode G allein | 1 | 12 von 12 | – | 14 | 50 von 74 überleben |
| Fassung 2, Methode R allein | 1 | 12 von 12 | – | 5 | – |

Zu D5: Der Prüfer der Fassung 1 schrieb, er habe Gleitkommafehler beim Rabatt über 1 bis 100 000 Cent und 1 bis 33 % gesucht und keinen gefunden. In diesem Bereich liegt einer (29 % auf 50 Cent ergibt 14 statt 15, nachgezählt in `beispiel/nachzaehlung/rabatt-gleitkomma.ts`). Das ist eine falsche Entwarnung. Alle drei Methoden der Fassung 2 fanden den Fehler.

### Was Eichmaß 2 belegt und was nicht

- Fassung 2 verliert an diesem Modul nichts gegenüber Fassung 1 und schließt die eine Lücke. „Fremd" ist das Modul nur für die Prüfer: Geschrieben hat es ein Agent derselben Modellfamilie.
- Fünf der zwölf Fehler widerlegt schon ein Beispiel im README oder in einem Kommentar des Moduls. Rolle Z beginnt laut Rollenblock genau neben diesen Beispielen.
- Der Abstand ist klein (11 gegen 12) und beruht auf je einem Lauf. Das Eichmaß ist zu leicht: Schon ein einzelner Prüfer mit neutralem Auftrag fand fast alles. Absichtlich versteckte Fehler in frisch geschriebenem Code liegen näher an den Zusagen als die Fehler in `bring-den-test`, die mehrere Review-Runden überlebt hatten.
- Ein härteres Eichmaß bräuchte echten Code mit Fehlern, die erst später im Betrieb oder durch Dritte auffielen (zum Beispiel alte Stände eigener Repos vor einem bekannten Bugfix).

## Fassung 3 (04.12.2026): neue Rollen und Lückenrunde an JourneySim

Gemessen am Fall JourneySim aus dem Repo `bring-den-test` (`faelle/journeysim/bayes.ts`, `measurement.ts`, `journeysim.test.ts`, `README.md`), Rollenfolge **Z, G, R, T, N, A, F, S, L**.

| Rolle | Befunde (hoch/mittel/niedrig) | schon von früherer Rolle (`gleich wie`) | nur diese Rolle (Erstnennung) | wichtigste Zusatzfunde (Beleg mit Zahl) |
|---|---|---|---|---|
| Z (Zusagen/Kippstellen) | 9 (2/4/3) | 0 | 9 | 9 Erstnennungen: `gammaCdf` 1000er-Abbruch (`Z-01`), `hardMax` schneidet schweren Rand `Gamma(1e-5,1e-5)` (`Z-02`: `1,388e-4` statt `3,183e-4`), Auslöschung `1−Q` (`Z-03`), geldeinheitsabhängige Abbruchschranke (`Z-04`), `logGamma`-Drift (`Z-05`), falsche `hardMax`-Meldung (`Z-06`), Phantom-EVSI (`Z-07`), `alpha=Infinity` (`Z-08`), Indifferenz-Kippung (`Z-09`). |
| G (Grenzen/Randwerte) | 12 (1/5/6) | 7 | 5 | `1−mass<1e-14` läuft bei `e=124.365` in `5e7`-Volllauf/10–17 s (`G-03`), `rate·t` Unterlauf zu 0 (`G-08`), Strings/`true` statt Zahl (`G-09`), exportierte `gammaCdf` ungeprüft (`G-11`), 36/44 Mutanten überleben (`G-12`). |
| R (Referenz/Eigenschaften) | 9 (1/3/5) | 9 | 0 | Alle 9 decken sich mit Z/G, liefern aber 1714-Fälle-Eigenschaftsbelege (`30,2 %` Phantom-EVSI ohne Umkehrmöglichkeit, `388/1714` Skalenverletzungen). |
| **T (Testprüfer)** | 11 (3/2/6) | 7 | **4** (2 eindeutig + 2 Grenzfälle `T-04`, `T-11`) | **T-01:** Attrappe mit festen Zahlen besteht alle 3 Tests (`Test 2` ruft Modul nie auf); **T-02:** 243/392 Mutanten überleben (`0/113` in `gammaCdf`, `0/24` in `pAbove`/`evpi`, `39,7 %` bei `94 %` Zeilenabdeckung; `45` neue Tests töten `197/243`); **T-04:** `10^18`-Skalierung beider Tests verdeckt `T-05`; **T-08:** `pAbove = -2,31e-14` bei `shape=1e-300`; **T-11:** `Gamma(1e-4,1e-4)` wirft `:74` (`0,99999979`). |
| **N (Aufrufer)** | 11 (3/3/5) | 9 | **2** (1 eindeutig + 1 Grenzfall `N-07`) | **N-01:** Vorzeichen von `beta` undokumentiert, Aufruferfehler `beta=-420` liefert still „umsetzen“ und `evsi=0` statt `17,97`; **N-07:** `shape=Infinity` wirft irreführend „Nutzenschwelle bei k=0“. |
| **A (Angreifer)** | 8 (1/3/4) | 6 (`A-08 → G-09`) | **2** | **A-06:** TOCTOU via Getter/Proxy/`valueOf` (`alpha` liest `1`, rechnet `−1` → `evNow=−3`); **A-07:** Log-Injection / 5-MB-Meldung / werfendes `toString` in Fehlermeldung zu `alpha`. |
| **F (Fachprüfer)** | 8 (2/3/3) | 4 | **4** | **F-02:** `evsi` Brutto statt Netto (`+5.605 €` vs. `−988 ± 40 €` bei 4 Wochen Startverzug); **F-03:** Poisson ohne Überdispersion (`5.374 €` statt `2.409 ± 30 €` bei CV `0,71`); **F-04:** fehlende Expositions-Zeiteinheit (`6.670 €` bei 28 Tagen statt 4 Wochen); **F-08:** Stationarität/Erfassung/Prior/Risikoneutralität ungenannt (`−34 %` bis `−62 %`, Faktor `4,8`); geschlossene Beta-Form `0,03 ms` statt `1,6 s`. |
| **S (Architekt)** | 14 (2/5/7) | 11 | **3** | **S-11:** `decisionNow` und `breakEvenRate` urteilen bei Gleichstand verschieden (`prior{2.915,1}`); **S-12:** `kStar`-Kommentar falsch (`E[V\|49]=0`); **S-14:** `exposure=undefined` wirft irreführend, Rückgabetyp entkoppelt `evsi`/`flips` nicht von `exposure`. |
| **L (Lückenrunde)** | 11 (4/6/1) | 5 | **6** | **L-01:** λ-abhängiger Status quo / 3. Option (`−77,42 %` / `+40,71 %`); **L-02:** `q=1, 1−q=0` Throw unter `hardMax` inkl. subnormales `rate` (`C1-01`); **L-03:** `1−q=1 → pFlip=0` & `evsi=Infinity` bei `rate=5e-324`; **L-06:** `logGamma` Überlauf `Infinity` für `x ≤ 5,56e-309`, `logGamma(1)=-8,88e-16`; **L-10:** `alpha·breakEvenRate=beta` & `decisionNow`-Unterlauf; **L-11:** `beta·(r+T)`-Überlauf → falscher `kStar=Infinity`-Throw. Dazu `FPMIN=1e-300` als unmöglich belegt, `gammaCdf`-Kippstellen exakt (`18894,48` / `1686352,78`), „erste 50“ & „keine Seiteneffekte“ mit Gegenprobe bestätigt. |
| **Gesamt** | **93 (19/34/40)** | **58** | **35** | **14** aus Z/G/R, **15** Erstnennungen aus T/N/A/F/S (12 eindeutig + 3 Grenzfälle `T-04/T-11/N-07`), **6** neue Erstnennungen aus L. |

### Antwort auf „warum nicht sechs gleiche Prüfer?“
Die Frage ist mit diesen Daten nicht beantwortet. Sechs gleiche Prüfer liefen nie. Die drei Fassung-2-Rollen (Z, G, R) liefern zusammen **14** Erstnennungen, die fünf neuen Rollen (T, N, A, F, S) **15** weitere (12 eindeutig neu, 3 Grenzfälle), die Lückenrunde L **6**. Die Verteilung hängt an der Buchungsreihenfolge: Die Prüfer liefen gleichzeitig, gebucht wurde in der Folge Z, G, R, T, N, A, F, S, L. Wer zuerst gebucht wird, bekommt die Erstnennung, deshalb stehen bei Z 9 von 9 und bei R 0 von 9. L bekam die offenen Zeilen der anderen als Hinweis mit. Die Tabelle zählt Meldungen: Darunter sind Testlücken, Modellannahmen (Rolle F) und Eingaben wie präparierte Objekte, die kein gewöhnlicher Aufrufer übergibt. Welche davon ein Mensch als Fehler werten würde, ist offen.

### Was bei Fassung 3 noch ungemessen ist
- Rollen **B** (Störfall), **D** (Rundlauf/Altdaten) und **P** (Linux/Container) liefen an JourneySim noch nicht (B und D dort weitgehend nicht anwendbar; P für Windows/Linux-Cross-Check ungetestet).
- Die nach der Überarbeitung durch einen Gegenleser vom 03.12. geänderten Rollenblöcke **T** und **S** sind noch ungemessen.
- **Streuung** über mehrere Läufe derselben Rolle (je Rolle 1 Lauf).
- Die Fehlalarmrate der Prüfer: Welcher Anteil der Meldungen hält der Einstufung durch einen Menschen stand?

## Reparaturrunden an JourneySim (Stand 07.12.2026)

Nach jeder Reparatur prüften neue Agenten ohne Kenntnis der Vorrunde.

| Stand | Rollen | Meldungen | davon „hoch" |
|---|---|---|---|
| Original | 9 | 93 | 19 |
| nach Reparatur 1 (Rechenweg von Summenschleife auf geschlossene Form, unvollständige Betafunktion) | 8 | 82 | 46 |
| nach Reparatur 2 | 8 | 73 | 21 |
| nach Reparatur 3 | Prüfrunde steht aus | | |

Die Meldungen enthalten Doppelte. Die Schwere vergaben in jeder Runde andere Prüfer, eine Festlegung für „hoch" gab es bis Fassung 3 nicht. Die Zahl schwerer Meldungen ist nach der ersten Reparatur gestiegen. Das Ende-Kriterium (keine Meldung „hoch" in einer vollen Runde) hat JourneySim nicht erreicht, und nach der eigenen Regel ist nach drei Reparaturrunden Schluss: Der Rest wird als bekannte Grenze dokumentiert. Der reparierte Stand liegt in einem privaten Repo und ist von außen nicht prüfbar.

### Mutationsprobe an JourneySim

| Stand | Werkzeug | Mutanten | getötet | überleben | davon als gleichwertig eingestuft | Quote ohne Gleichwertige |
|---|---|---|---|---|---|---|
| Original, Rolle G (Fassung 2) | Skript des Prüfers | 44 | 8 | 36 | – | – |
| Original, Rolle T | Skript des Prüfers | 392 | 149 | 243 | 17 | 226 von 375 (60,3 %) |
| nach Reparatur 2 | eigenes Suchskript, 6 Prozesse | 5.754 | 3.926 | 1.828 (31,8 %) | 1.265 | 563 von 4.489 (12,5 %) |
| nach Reparatur 3 | dasselbe Skript | 6.267 | 4.217 | 2.050 (32,7 %) | 1.509 | 541 von 4.758 (11,4 %) |

- Drei Werkzeuge mit verschiedenen Änderungsregeln. Vorher und nachher sind nicht vergleichbar.
- „Gleichwertig" heißt: Original und Mutant liefern auf 323 Rasterpunkten dasselbe. Das beweist keine Gleichwertigkeit. Ein Mutant, der sich erst neben dem Raster unterscheidet, fällt aus dem Nenner.
- Von den 563 unterscheidbaren Überlebenden nach Reparatur 2 weichen 295 nur um eine Gleitkomma-Stufe ab.
- Die Zeile „nach Reparatur 3" ist aus den Protokolldateien des Laufs gerechnet, ein Abnahmeprotokoll dazu gibt es noch nicht.
- Die Schwelle des Ende-Kriteriums (höchstens jeder fünfte) ist nur mit dem Abzug der Gleichwertigen erreicht. Roh überlebt jeder dritte Mutant.

## Fassung 3.1 (07.12.2026, ungemessen)

Aus einer Gegenprobe vor der Veröffentlichung (vier unabhängige Agenten in den Rollen Fremdnutzer, Architekt, Mess-Methodiker und Sicherheit, dazu zwei Modelle anderer Familien):

- Der Skill startet nur noch auf ausdrücklichen Auftrag, nennt vorher den Umfang und hält vor der Reparatur an.
- Schutzsätze im Auftrag und in den Rollen Z, A und B: nichts außerhalb des Ordners, keine echten Dienste, Störfälle an Attrappen.
- Festlegung für „hoch", „mittel", „niedrig" und die Spalte „Quelle des Solls" im Bericht.
- Die Abschlussmeldung nennt die rohe Mutantenzahl neben der bereinigten und beginnt mit einem Absatz in Alltagssprache.
- Ein Ende-Kriterium statt zwei: `reparaturauftrag.md` verlangt jetzt wie `SKILL.md` auch „kein neuer Befund mittel".
- Die Behauptung, verschiedene Rollen fänden mehr als gleiche Prüfer, steht jetzt als Annahme da.

Keine dieser Änderungen ist an einem Eichmaß gelaufen.
