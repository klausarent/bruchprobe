# Festlegung: Bruchprobe an decimal.js

Geschrieben am 07.12.2026, bevor der erste Prüfer gestartet wurde. Was hier steht, gilt für die Auswertung, auch wenn das Ergebnis schlecht für das Verfahren ausfällt. Das Ergebnis wird veröffentlicht, auch bei null Treffern.

## Prüfling

- Repo: [MikeMcl/decimal.js](https://github.com/MikeMcl/decimal.js), Zweig `master`, Commit `b1d1e311eb272b16f5b2ca0e0d1f4c4fa8558edf` vom 30.08.2026. Letzte Fassung auf npm: 10.6.0.
- Geprüft wird `decimal.js` gegen die Zusagen in `README.md` und `doc/API.html`. Die Prüfer bekommen das ganze Repo ohne `.git`, mit Tests, Änderungsliste und Dokumentation.
- Das Repo hat eine eigene Testsuite (`node test/test.js`) und Tests mit Hypothesis.

## Aufbau

Zwei Gruppen mit je vier Agenten, gleiches Modell (Claude Opus), gleichzeitig gestartet. Jeder Agent bekommt eine eigene Kopie und einen eigenen Container.

| Gruppe | Auftrag |
|---|---|
| A | Bruchprobe, Fassung 3.1: je ein Agent in den Rollen Z, G, R und F, Rollenblock wörtlich aus `bruchprobe/rollen.md` |
| B | derselbe Auftrag ohne Rollenblock: „Prüfe den Code auf Fehler." |

Für beide Gruppen gleich:

- Auftragsvorlage und Rahmen aus `bruchprobe/SKILL.md`, einschließlich Skriptpflicht, Gegenprobe bei „hält" und Zehn-Minuten-Grenze je Rechenlauf.
- Code läuft nur in einem Linux-Container ohne Netz (Node 26, Python 3 mit mpmath), Speicher und Prozesse begrenzt.
- Kein Web, keine Kenntnis der Issues des Repos, keine Vorgeschichte, keine Vermutungen.
- Die Container tragen fortlaufende Nummern. Welche Nummer zu welcher Gruppe gehört, steht in einer Datei, die erst nach der Sichtung geöffnet wird.

## Zählregel

1. **Kandidat** ist ein Befund mit Skript, das Eingabe, Soll und Ist zeigt. Das Soll kommt aus einer Zusage in README oder API-Dokumentation oder, wo die Dokumentation korrektes Runden zusagt, aus dem mathematisch richtigen Wert (mpmath mit mindestens 50 Stellen über der verlangten Genauigkeit).
2. **Sichtung:** Ein frischer Agent bekommt alle Kandidaten gemischt und ohne Gruppenkennung. Er führt jedes Skript aus und legt Kandidaten mit derselben Ursache zusammen. Verworfen wird, was eine dokumentierte Grenze ist oder in der Änderungsliste steht. Danach prüfe ich die Liste gegen alle offenen und geschlossenen Issues und Pull Requests des Repos. Was dort schon steht, zählt als „bekannt", nicht als Treffer.
3. **Meldung:** je Ursache eine Meldung mit Minimalbeispiel, eingereicht von Klaus Arent, Einsatz von KI-Prüfern offen genannt.
4. **Treffer** ist nur, was der Maintainer als Fehler bestätigt (Antwort, Label oder Fix). Stichtag ist 30 Tage nach der letzten Meldung. Danach wird der Stand mit „bestätigt", „abgelehnt" und „unbeantwortet" veröffentlicht.
5. **Je Gruppe werden gezählt:** Kandidaten, verworfene Kandidaten (Anteil = Fehlalarmquote), gemeldete Ursachen, bestätigte Treffer. Findet nur eine Gruppe eine Ursache, wird das vermerkt.

## Sicherheitsrelevante Befunde

Hänger, Abstürze oder Speicherverbrauch, die eine Eingabe von außen auslöst, gehen nicht als Issue raus. Das Repo hat weder `SECURITY.md` noch die private Meldefunktion von GitHub. Deshalb wird zuerst über ein Issue ohne Einzelheiten nach einem privaten Kontakt gefragt. Veröffentlicht wird nach dem Fix oder nach 90 Tagen ohne Antwort.

## Erwartung vorab

Null bis drei bestätigte Treffer. decimal.js ist breit im Einsatz, hat eine große Testsuite und ist seit Jahren gepflegt.

## Was dieser Lauf nicht misst

- Streuung: Jeder Agent läuft einmal.
- Andere Modelle: Prüfer, Sichtung und Autor des Verfahrens gehören zur selben Modellfamilie. Das unabhängige Urteil kommt allein vom Maintainer.
- Kosten in Euro: Gemessen werden Laufzeit und Zahl der Agenten.

## Zeitstempel

Diese Datei wurde am 07.12.2026 vor dem Start der Prüfer in einem lokalen Commit festgehalten. Öffentlich wird sie mit dem Repo `klausarent/bruchprobe`. Bis dahin ist der Zeitstempel nur so belastbar wie ein lokaler Commit.
