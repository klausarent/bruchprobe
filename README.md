# Bruchprobe

Ein Skill für Claude Code, der Code brechen lässt, bevor es jemand anderes tut.

Frische KI-Prüfer bekommen je eine eigene Kopie des Codes und eine Rolle. Sie führen den Code aus und suchen Eingaben, die seine Zusagen brechen. Ein Befund zählt nur mit einem Skript, das Eingabe, Soll und Ist zeigt. Aus den Befunden entsteht ein Reparaturauftrag nach Fehlerklassen, danach prüfen neue Agenten, die von der Runde davor nichts wissen.

Stand: Fassung 3.1 vom 07.12.2026. Das ist ein Versuchsaufbau mit dünner Messung. Kein Modul hat das Verfahren bisher bis zum Ende-Kriterium durchlaufen. Was die Zahlen tragen, steht unter „Was gemessen ist".

## Vor dem ersten Lauf

- **Die Prüfer führen Code auf deinem Rechner aus, mit deinen Rechten.** Dazu gehören Skripte, die sie selbst schreiben, auch Angriffs- und Störfallskripte (Rollen A und B). Die Kopie im temporären Ordner ist keine Abschottung. Beim Test vor der Veröffentlichung erreichte ein Prozess aus einer solchen Kopie die Zugangsdaten-Datei im Benutzerordner und konnte die Umgebungsvariablen lesen. „Nur in diesem Ordner, kein Netz" steht im Auftrag an den Prüfer. Technisch erzwingt das niemand.
- **Lass die Bruchprobe dort laufen, wo nichts zu holen ist:** in einer virtuellen Maschine oder einem eigenen Benutzerkonto ohne Zugangsdaten, ohne Schlüssel in der Umgebung, ohne Zugriff auf echte Datenbanken und Zahldienste. Nie gegen Produktion.
- **Dein Code geht an den Modellanbieter,** an den Gegenlese-Stationen zusätzlich an ein zweites Modell. Code mit Kunden- oder Zugangsdaten gehört dort nicht hin.
- **Eine volle Runde ist teuer:** ein Agent je Rolle, bis zu elf je Modul, dazu Lückenrunde und Reparatur. Siehe „Kosten".
- **Ein Lauf ohne schweren Befund heißt nicht, dass deine Anwendung live gehen kann.** Geprüft wird ein Modul gegen seine eigenen Zusagen. Offene Datenbankregeln, Schlüssel im Frontend und ungeschützte Schnittstellen liegen außerhalb.

## Woher das kommt

Ende November 2026 lagen vier Code-Ausschnitte von mir im Repo [bring-den-test](https://github.com/klausarent/bring-den-test). Zwei KI-Modelle hatten sie vorher als meine beste Programmierung ausgewählt. Entwickler fanden in allen vier Ausschnitten nachstellbare Fehler. Die Analyse, an der ich das Verfahren messe, steht unter [krynexlabs.de/bring-den-test.md](https://krynexlabs.de/bring-den-test.md). Aus ihr habe ich 18 Einzelpunkte herausgezählt, die Tabelle steht in [MESSUNG.md](MESSUNG.md). Die Zerlegung in 18 Punkte stammt von mir, drei davon sind Paketmeldungen aus `npm audit` und `npm outdated`.

Ein frischer Agent mit neutralem Auftrag, der den Code ausführen durfte, fand danach rund 12 der damals 17 gezählten Punkte. Bis dahin hatten Modelle den Code nur gelesen und gelobt. Aus dieser Beobachtung ist das Verfahren entstanden.

## Was daran alt ist

Die Techniken gibt es seit Jahrzehnten, und sie haben eigene Werkzeuge:

| Rolle | Technik | übliche Werkzeuge |
|---|---|---|
| Z, G | Grenzwertanalyse, Äquivalenzklassen | Testfall-Kataloge, von Hand |
| R | eigenschaftsbasiertes Testen, Vergleich gegen eine Referenz, metamorphes Testen | fast-check, Hypothesis |
| T | Mutationstests | StrykerJS, PIT |
| A | Fuzzing, Missbrauchsfälle | Jazzer.js, AFL, OWASP-Prüflisten |
| B | Fehlerinjektion | Chaos-Werkzeuge, Jepsen |
| F, S | Fach- und Architekturreview | ein Mensch mit Erfahrung |

Die Bruchprobe setzt diese Werkzeuge nicht ein. Die Prüfer schreiben ihre Mutations- und Eigenschaftsproben als Skripte selbst, einen Typprüflauf mit `tsc` gibt es nicht. Deshalb schwanken die Mutationszahlen von Lauf zu Lauf (siehe unten). Von mir stammt nur die Verpackung: feste Rollen mit Pflichttabellen, Prüfer ohne Vorwissen, Beleg per Skript, Reparatur nach Klassen. Ob das mehr findet als StrykerJS und fast-check in einer gewöhnlichen Pipeline, ist nicht gemessen. Wer diese Werkzeuge beherrscht, sollte sie zuerst nehmen.

## Rollen

| Kürzel | Rolle | sucht |
|---|---|---|
| Z | Zusagen und Kippstellen | kleinste Eingabe gegen jede Zusage, Kipp-Wert jeder Entscheidung |
| G | Grenzen und Randwerte | jede Konstante und jeden Deckel gezielt erreichen, stille Ersatzwerte |
| R | Referenz und Eigenschaften | Nachrechnen auf zweitem Weg, Eigenschaften, Simulation |
| T | Testprüfer | Mutationsprobe über das ganze Modul, fehlende Tests |
| N | Aufrufer | naheliegende Bedienfehler, Lücken zwischen Dokumentation und Code |
| A | Angreifer | böswillige Eingaben, Lastangriffe, fremde Daten, Lecks |
| B | Störfall | Ausfall jeder Abhängigkeit an jedem Schritt, Dauerlauf, Last |
| P | anderes Betriebssystem | zwei Wege zur selben Ressource, Linux im Container |
| F | Fachprüfer | Annahmen des Verfahrens gegen den Einsatzzweck |
| D | Rundlauf und Altdaten | ausgeben und wieder einlesen, Daten früherer Fassungen |
| S | Architekt | doppelte Tatsachen, Änderungsprobe, nicht erzwungene Bedingungen |
| L | Lückenrunde | alle Zeilen, die nach der Prüfrunde offen sind |

Welche Rolle wann läuft, steht in `bruchprobe/SKILL.md`. Die Rollenblöcke in `bruchprobe/rollen.md` gehen wörtlich an die Prüfer.

## Ablauf in Kurzform

1. Umfang nennen (Rollen, Zahl der Agenten) und auf deine Freigabe warten.
2. Paket-Schritt: `npm audit` und `npm outdated` oder das Gegenstück deiner Sprache.
3. Prüfrunde: je Rolle ein frischer Agent auf eigener Kopie. Kein Prüfer bekommt Vermutungen, Lob oder die Vorgeschichte.
4. Abdeckungsbuch: jede Zusage, Grenze und Entscheidung als Zeile mit Status und Belegskript.
5. Gegenleser: ein zweites Modell liest Befunde, Reparaturauftrag, Diff und Abschluss.
6. Reparaturauftrag: Befunde werden zu Fehlerklassen, das Soll steht als Eigenschaft da, rote Tests kommen zuerst.
7. Halt. Repariert wird erst, wenn du den Reparaturauftrag freigegeben hast. Kein Push, kein Merge, kein Deploy durch die Agenten.
8. Reparatur im eigenen Branch, dann eine neue Prüfrunde mit neuen Agenten.

## Einbau

```bash
git clone https://github.com/klausarent/bruchprobe
mkdir -p ~/.claude/skills/bruchprobe
cp -r bruchprobe/bruchprobe/. ~/.claude/skills/bruchprobe/
```

Unter Windows in PowerShell:

```powershell
git clone https://github.com/klausarent/bruchprobe
New-Item -ItemType Directory -Force $HOME\.claude\skills\bruchprobe | Out-Null
Copy-Item -Recurse -Force bruchprobe\bruchprobe\* $HOME\.claude\skills\bruchprobe\
```

Danach liegen `SKILL.md`, `rollen.md` und `reparaturauftrag.md` unter `~/.claude/skills/bruchprobe/`. `MESSUNG.md` bleibt im Repo. In Claude Code: `/bruchprobe` oder „Fahr eine Bruchprobe auf src/abrechnung".

Voraussetzungen:

- Claude Code mit Subagenten.
- Node 22 oder neuer. Das Beispiel lief unter Node 22, 24 und 26. Unter Node 20 scheitert der Testbefehl.
- Die Befehle im Skill sind für Node-Projekte geschrieben. Bei anderen Sprachen setzt du das Gegenstück ein.
- Für Rolle R: Python 3 mit mpmath (`pip install mpmath`). Fehlt es, bleibt der Platzhalter für Zusatzwerkzeuge in der Auftragsvorlage leer.
- Für Rolle P: Docker. Der Container läuft mit erweiterten Rechten, siehe Warnung im Skill.

Gelaufen ist das Verfahren bisher nur bei mir: Claude Code unter Windows 11, Node 26, tsx 4.22, Prüfer auf Claude Opus, Stand Dezember 2026. Die Einbaubefehle und das Beispiel sind in einem leeren Ersatzprofil und in Linux-Containern nachgestellt. Eine vollständige Prüfrunde auf einem fremden Rechner hat noch niemand gefahren.

## Beispiel

Unter [beispiel/](beispiel/) liegt ein kleines Abrechnungsmodul mit zwölf versteckten Fehlern, die Fehlerliste mit Belegskripten und ein echter Bericht der Rolle Z. Damit siehst du, wie ein Ergebnis aussieht, samt den Schwächen dieses Berichts.

## Wann ein Befund zählt

- „Gebrochen" heißt: Ein Skript zeigt Eingabe, Soll und Ist, und es läuft ohne Zutun.
- „Hält" heißt: Es wurde gezielt gesucht, und das Skript enthält eine Gegenprobe, bei der es anschlägt. Zufallseingaben allein reichen nicht.
- Einwände der Gegenleser ohne Skript sind offene Zeilen im Abdeckungsbuch.
- Melden mehrere Rollen denselben Fehler, zählt er in der Auswertung einmal.

Ein Skript belegt, dass sich die Abweichung nachstellen lässt. Ob das Soll stimmt, belegt es nicht (siehe „Grenzen").

## Kosten

Eine volle Runde startet je Modul einen Agenten pro Rolle. Bei der Messung an vier Fällen liefen 13 Agenten. Zwölf lieferten binnen rund einer Stunde, einer rechnete über drei Stunden. Danach kam die Regel dazu, dass kein einzelner Rechenlauf länger als zehn Minuten dauern darf. Am kleinen Beispielmodul lieferten alle Prüfer binnen 20 Minuten.

Den Tokenverbrauch habe ich nicht gemessen. Rechne damit, dass eine volle Runde mit Reparatur das Limit eines Abos spürbar belastet. Dazu kommt deine Zeit: Am Fall JourneySim kamen aus einer Runde 93 Meldungen zurück, die jemand sichten muss.

Fang mit der Kurzfassung an: Rolle Z und Rolle T, Gegenbeispiele als Testdatei, ein Lauf in sauberer Umgebung. Die volle Runde lohnt sich bei Code, der rechnet, Geld oder Personendaten berührt, Sperren steuert oder öffentlich gezeigt wird.

## Was gemessen ist

Alle Zahlen stehen mit Fundlisten in [MESSUNG.md](MESSUNG.md). Die Berichte und Skripte der Prüfer aus diesen Läufen liegen dem Repo nicht bei, nur der Musterlauf im Beispiel. Die Zahlen unten kann außer mir niemand nachstellen.

**Treffer an der Entwicklerliste (18 Punkte, davon 3 Paketmeldungen)**

| Lauf | Prüfer | getroffen |
|---|---|---|
| ein Agent ohne Verfahren, neutraler Auftrag | 1 | rund 12 von damals 17 |
| Fassung 1, ein Prüfer je Fall | 4 | 6 von 18 |
| Fassung 2, drei Methoden je Fall, Paketbefehl, Linux-Container | 13 | 18 von 18 |

Was diese Tabelle nicht belegt:

- Fassung 2 ist aus den Fehlschlägen an genau diesen vier Fällen gebaut. Die Rollentexte beschreiben Suchwege, die auf die bekannten Funde passen. Das ist Üben an bekannten Aufgaben.
- Zwischen Fassung 1 und 2 änderten sich zugleich die Texte, die Zahl der Prüfer und die Werkzeuge. Welcher Teil den Unterschied macht, ist offen. Der einzelne Agent ohne Verfahren lag über Fassung 1.
- Gezählt hat derselbe Agent, der das Verfahren geschrieben hat. Nur 6 der 15 Code-Funde hat er mit dem Skript des Prüfers selbst nachgestellt. Bei mehreren Treffern nutzten die Prüfer eine andere Eingabe als die Entwickler. Ein Treffer (E6) ist strittig.
- Je Fassung gab es einen Lauf. Die hier veröffentlichte Fassung 3.1 ist an dieser Liste gar nicht gemessen.

**Zusatzfunde.** Fassung 2 meldete 12 Befunde, die in keiner früheren Liste standen (N1 bis N12). Kein Mensch hat sie eingestuft. Zählt man streng nach Fehlerklassen, bleiben vier bis fünf klar neue. Einer trägt selbst den Vermerk „kein Fehler".

**Zweites Eichmaß.** Am Abrechnungsmodul mit zwölf versteckten Fehlern fand jede der drei Methoden allein alle zwölf, ein einzelner Prüfer mit neutralem Auftrag elf. Dieses Eichmaß trennt nichts. Fünf der zwölf Fehler widerlegt schon ein Beispiel im README des Moduls, und versteckt hat sie ein Agent derselben Modellfamilie, die auch prüft.

**Rollen am Fall JourneySim.** Neun Rollen lieferten 93 Meldungen, darunter 35 verschiedene. In der Buchungsreihenfolge Z, G, R, T, N, A, F, S, L entfielen 14 Erstnennungen auf Z, G und R, 15 auf die fünf weiteren Rollen und 6 auf die Lückenrunde. Wer zuerst gebucht wird, bekommt die Erstnennung, die Verteilung hängt also an der Reihenfolge. Dieselbe Rolle lief nie zweimal. Dass verschiedene Rollen mehr finden als gleich viele gleiche Prüfer, bleibt damit eine Vermutung.

**Reparatur am Fall JourneySim.**

| Stand | Meldungen | davon „hoch" |
|---|---|---|
| Original | 93 | 19 |
| nach Reparatur 1 (Rechenweg von Summenschleife auf geschlossene Form umgestellt) | 82 | 46 |
| nach Reparatur 2 | 73 | 21 |
| nach Reparatur 3 | Prüfrunde steht aus | |

Die Meldungen enthalten Doppelte, die Schwere haben jeweils andere Prüfer vergeben, und „hoch" war bis Fassung 3 nirgends festgelegt. Trotzdem meldeten frische Prüfer nach der ersten Reparatur mehr Schweres als davor. Der Einwand der Entwickler, dass Flicken das Problem nicht löst, ist mit diesen Zahlen nicht widerlegt. Der reparierte Stand von JourneySim ist nicht öffentlich.

**Mutationsprobe am Fall JourneySim.**

| Stand | Werkzeug | Mutanten | überleben | als gleichwertig eingestuft | Quote ohne Gleichwertige |
|---|---|---|---|---|---|
| Original, Rolle G | Skript des Prüfers | 44 | 36 | – | – |
| Original, Rolle T | Skript des Prüfers | 392 | 243 | 17 | 226 von 375 (60 %) |
| nach Reparatur 2 | eigenes Suchskript | 5.754 | 1.828 (32 %) | 1.265 | 563 von 4.489 (12,5 %) |
| nach Reparatur 3 | dasselbe Skript | 6.267 | 2.050 (33 %) | 1.509 | 541 von 4.758 (11,4 %) |

Die Zeilen sind untereinander nicht vergleichbar, weil drei Werkzeuge mit verschiedenen Änderungsregeln gezählt haben. „Gleichwertig" heißt hier: Original und Mutant liefern auf 323 Rasterpunkten dasselbe. Ein Beweis der Gleichwertigkeit ist das nicht. Roh überlebt nach der Reparatur jeder dritte Mutant. Die Schwelle „höchstens jeder fünfte" ist nur mit dem Abzug erreicht.

**Was fehlt.** Ein Vergleich an Code, den das Verfahren nie gesehen hat: Module im Stand vor einem echten späteren Bugfix, die Fehlerliste versiegelt von jemandem, der die Läufe nicht anfasst, zwei Gruppen mit gleich vielen Agenten (Rollen gegen neutralen Auftrag), mehrere Läufe je Gruppe, Zählung ohne Kenntnis der Gruppe, dazu die Fehlalarmrate. Ebenso fehlt ein Vergleich gegen StrykerJS und fast-check und ein Modul, das alle Runden bis zum Ende-Kriterium durchlaufen hat.

## Grenzen

- Die Bruchprobe prüft Module. Entwurf und Planung nimmt sie niemandem ab. Sie ist selbst eine Schleife aus Prüfen und Reparieren, nach drei Reparaturrunden heißt der Rest „bekannte Grenze". Last über mehrere Dienste, Mandantentrennung im laufenden System und Wiederherstellung brauchen eine Messung am laufenden System.
- Das Soll kommt aus README, Kommentaren und Tests des geprüften Codes. Hat die KI dort eine falsche Regel hingeschrieben, wird gegen die falsche Regel geprüft und notfalls dorthin repariert. Auch Prüfer erfinden ein Soll: Im Musterbericht des Beispiels steht, lückenlose Rechnungsnummern seien Pflicht nach § 14 UStG. Nach Abschnitt 14.5 Abs. 10 des Umsatzsteuer-Anwendungserlasses sind sie das nicht.
- Autor, Prüfer und Zähler gehören zur selben Modellfamilie. „Wer den Code geschrieben hat, prüft ihn nicht" gilt hier nur für das Vorwissen des einzelnen Agenten. Blinde Flecken des Modells haben alle Rollen.
- Sie prüft den Quellstand. Ob das gebaute Paket in leerer Umgebung startet, braucht einen eigenen Installationstest.
- Auch mehrere Rollen und Runden sind eine Stichprobe. Was unter „nicht geprüft" steht, ist ungeprüft. „Unbrechbar" ist keine zulässige Aussage.

## Brich das Verfahren

Hast du Code, an dem die Bruchprobe einen Fehler übersieht, den du mit Eingabe, Soll und Ist zeigen kannst? Dann leg ein Issue an. Solche Fälle werden zum nächsten Eichmaß. Keine Zugangsdaten und keine Kundendaten ins Issue.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
