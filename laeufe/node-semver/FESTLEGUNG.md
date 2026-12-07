# Festlegung: Bruchprobe an node-semver

Geschrieben am 07.12.2026, bevor der erste Prüfer gestartet wurde. Gleicher Aufbau wie der Lauf an decimal.js (`laeufe/decimal-js/FESTLEGUNG.md`). Das Ergebnis wird veröffentlicht, auch bei null Treffern.

## Prüfling

- Repo: [npm/node-semver](https://github.com/npm/node-semver), Zweig `main`, Commit `b37b033b585ad5e575afeccadb426ea41bc6cea4` vom 02.11.2026. Das ist der Tag `v7.8.6`, zugleich die aktuelle Fassung auf npm.
- Geprüft wird der Code gegen die Zusagen in `README.md` und die Grammatik in `range.bnf`. Die Spezifikation SemVer 2.0.0 liegt nicht im Repo; die Prüfer haben kein Web und arbeiten nur mit dem, was im Repo steht.
- Die Prüfer bekommen das ganze Repo ohne `.git`, mit Tests (`tap`) und Änderungsliste.

## Aufbau

Zwei Gruppen mit je vier Agenten, gleiches Modell (Claude Opus), gleichzeitig gestartet. Jeder Agent bekommt eine eigene Kopie und einen eigenen Container.

| Gruppe | Auftrag |
|---|---|
| A | Bruchprobe, Fassung 3.1: je ein Agent in den Rollen Z, G, R und F, Rollenblock wörtlich aus `bruchprobe/rollen.md` |
| B | derselbe Auftrag ohne Rollenblock: „Prüfe den Code auf Fehler." |

Für beide Gruppen gleich:

- Auftragsvorlage und Rahmen aus `bruchprobe/SKILL.md`, einschließlich Skriptpflicht, Gegenprobe bei „hält" und Zehn-Minuten-Grenze je Rechenlauf.
- Code läuft nur in einem Linux-Container ohne Netz (Node 26), Speicher und Prozesse begrenzt.
- Kein Web, keine Kenntnis der Issues des Repos, keine Vorgeschichte, keine Vermutungen.
- Die Zuordnung der Containernummern zu den Gruppen wird vor dem Start zufällig gemischt und erst nach der Sichtung geöffnet.

Bekannte Störgröße: Zur selben Zeit laufen auf demselben Rechner acht Container eines anderen Laufs. Laufzeitmessungen der Prüfer sind deshalb nur grob vergleichbar; jede gemeldete Laufzeit wird vor einer Meldung auf einem ruhigen Rechner nachgemessen.

## Zählregel

1. **Kandidat** ist ein Befund mit Skript, das Eingabe, Soll und Ist zeigt. Das Soll kommt aus einer Zusage in `README.md`, aus `range.bnf` oder aus einem Widerspruch zwischen zwei öffentlichen Funktionen, deren Zusammenhang die Dokumentation zusagt.
2. **Sichtung:** Ein frischer Agent bekommt alle Kandidaten gemischt und ohne Gruppenkennung. Er führt jedes Skript aus und legt Kandidaten mit derselben Ursache zusammen. Verworfen wird, was eine dokumentierte Grenze ist oder in der Änderungsliste steht. Danach wird die Liste gegen alle offenen und geschlossenen Issues, Pull Requests und veröffentlichten Sicherheitshinweise des Repos geprüft. Was dort schon steht, zählt als „bekannt", nicht als Treffer.
3. **Meldung:** je Ursache eine Meldung mit Minimalbeispiel, eingereicht von Klaus Arent, Einsatz von KI-Prüfern offen genannt.
4. **Treffer** ist nur, was ein Maintainer als Fehler bestätigt (Antwort, Label oder Fix). Stichtag ist 30 Tage nach der letzten Meldung. Danach wird der Stand mit „bestätigt", „abgelehnt" und „unbeantwortet" veröffentlicht.
5. **Je Gruppe werden gezählt:** Kandidaten, verworfene Kandidaten (Anteil = Fehlalarmquote), gemeldete Ursachen, bestätigte Treffer. Findet nur eine Gruppe eine Ursache, wird das vermerkt.

## Sicherheitsrelevante Befunde

Hänger, Abstürze, übermäßige Laufzeit (etwa durch reguläre Ausdrücke) oder Speicherverbrauch, die eine Eingabe von außen auslöst, gehen nicht als Issue raus. Das Repo hat ein `SECURITY.md` und die private Meldefunktion von GitHub ist eingeschaltet. Gemeldet wird dort. Veröffentlicht wird nach dem Fix oder nach 90 Tagen.

## Erwartung vorab

Null bis zwei bestätigte Treffer. node-semver steckt in fast jeder Node.js-Installation, hatte zuletzt 2023 eine Sicherheitslücke bei regulären Ausdrücken (CVE-2022-25883), die behoben ist, und hat eine große Testsuite.

## Was dieser Lauf nicht misst

- Streuung: Jeder Agent läuft einmal.
- Andere Modelle: Prüfer, Sichtung und Autor des Verfahrens gehören zur selben Modellfamilie. Das unabhängige Urteil kommt allein von den Maintainern.
- Kosten in Euro: Gemessen werden Laufzeit und Zahl der Agenten.

## Zeitstempel

Diese Datei wurde vor dem Start der Prüfer committet und in das öffentliche Repo `klausarent/bruchprobe` gepusht.
