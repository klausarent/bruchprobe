# Beispiel: Abrechnungsmodul mit zwölf versteckten Fehlern

Zum Ausprobieren und zum Nachprüfen der eigenen Installation.

Ein Agent hat am 03.12.2026 ein Modul für anteilige Abo-Abrechnung geschrieben (497 Zeilen TypeScript ohne die Testdatei, zehn Zusagen im README, sechs grüne Tests) und zwölf Fehler darin versteckt: drei leichte, fünf mittlere, vier schwere. Er kannte die Methoden der Bruchprobe nicht. Die Daten sind erfunden.

| Ordner | Inhalt |
|---|---|
| `modul/` | das Modul mit Tests und README. Das ist der Prüfling. |
| `loesung/` | die Fehlerliste `defekte.md` und je Fehler ein Belegskript. Erst nach dem eigenen Lauf öffnen. |
| `pruefung/` | ein echter Lauf der Rolle Z vom 03.12.2026: `BERICHT.md` und alle Belegskripte, unverändert. So sieht ein Ergebnis aus. |
| `nachzaehlung/` | ein Skript, das eine falsche Entwarnung eines früheren Prüfers nachzählt (siehe `MESSUNG.md`, Eichmaß 2). |

## Selbst laufen lassen

Braucht Node 22 oder neuer. Aus dem geklonten Repo:

```bash
cd bruchprobe/beispiel
npm install
node --import tsx --test "modul/*.test.ts"    # sechs Tests, alle grün
```

Ab Node 22 laufen die Tests und die Skripte unter `loesung/` auch ohne tsx: `node --test "modul/*.test.ts"` und `node loesung/d05.ts`. Nachgestellt unter Node 22, 24 und 26. Unter Node 20 findet der Testbefehl die Dateien nicht.

Dann den Ordner `modul/` zusammen mit `package.json`, `package-lock.json` und `node_modules` aus `beispiel/` an einen Ort kopieren, an dem `loesung/` und `pruefung/` nicht liegen, und in Claude Code eine Bruchprobe darauf starten. Wer den Prüfern die Lösung mitgibt, misst nichts.

Danach vergleichen: Welche der zwölf Fehler aus `loesung/defekte.md` hat dein Lauf mit Eingabe, Soll und Ist gezeigt?

## Die Belege nachstellen

```bash
node --import tsx loesung/d05.ts        # meldet „DEFEKT BELEGT"
node --import tsx pruefung/alle.ts      # alle Skripte des Musterlaufs, braucht npm install
```

Im Musterbericht steht „Ordner Z". Gemeint ist dieser Ordner `beispiel/`.

## Schwächen des Musterlaufs

Der Lauf liegt unverändert bei, mit seinen Fehlern:

- `pruefung/alle.ts` ruft jedes Skript fest mit tsx auf. Ohne `npm install` meldet es bei allen Skripten „exit=1 Brüche=0". Ein abgestürztes Skript und ein gefundener Bruch sehen in dieser Ausgabe gleich aus.
- `S01_gleitkomma_suche.ts` endet mit Exit 1 und „Brüche=0", weil es seine Funde über den Exit-Code meldet und keine Zeile mit „BRUCH" schreibt.
- Befund 4 im Bericht begründet die Lücke im Nummernkreis mit „Pflichtangabe nach §14 UStG". Das ist falsch: Nach Abschnitt 14.5 Abs. 10 des Umsatzsteuer-Anwendungserlasses müssen Rechnungsnummern einmalig sein, eine lückenlose Folge ist nicht vorgeschrieben. Der Befund selbst bleibt, weil das README des Moduls „lückenlos" zusagt. Der Prüfer hat hier ein Soll aus einer Norm behauptet, die es so nicht hergibt.
- Nicht jede Zeile mit „hält" hat eine Gegenprobe, obwohl der Skill sie verlangt.
- Ein Typprüflauf mit `tsc` fehlt. Typfehler hat der Agent durch Lesen ausgeschlossen.

## Was dieses Beispiel nicht zeigt

Das Modul ist klein und frisch geschrieben. Schon ein einzelner Prüfer mit neutralem Auftrag fand elf der zwölf Fehler. Fünf der zwölf widerlegt bereits ein Beispiel im README oder in einem Kommentar des Moduls, und Rolle Z fängt genau dort an zu suchen. Als Eichmaß ist es zu leicht, als Einstieg taugt es. Die Zahlen dazu stehen in [MESSUNG.md](../MESSUNG.md).
