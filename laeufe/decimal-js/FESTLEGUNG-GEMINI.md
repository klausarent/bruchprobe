# Festlegung: Bruchprobe an decimal.js (Zweitlauf Gemini)

Geschrieben am 07.12.2026, bevor der erste Gemini-Prüfer gestartet wurde. Ergänzt den zeitgleich laufenden Erstlauf auf Claude Opus (`FESTLEGUNG.md`) um eine zweite, unabhängige Modellfamilie auf demselben Prüfling und mit demselben Versuchsaufbau. Das Ergebnis wird veröffentlicht, auch bei null Treffern oder wenn Gemini hinter Opus zurückbleibt.

## Prüfling

- Repo: [MikeMcl/decimal.js](https://github.com/MikeMcl/decimal.js), Zweig `master`, Commit `b1d1e311eb272b16f5b2ca0e0d1f4c4fa8558edf` vom 30.08.2026 (npm 10.6.0).
- Geprüft wird `decimal.js` gegen die Zusagen in `README.md`, `decimal.d.ts` und `doc/API.html`. Jeder Prüfer bekommt eine eigene Kopie des Repos ohne `.git`, mit Tests, Änderungsliste und Dokumentation.
- Kein Gemini-Agent liest vorab oder während des Laufs Berichte, Skripte oder Zuordnungen aus dem Opus-Lauf (`2026-12-07-decimal-js`).

## Aufbau

Zwei Gruppen mit je vier frischen Subagenten ohne Gesprächsverlauf (`Model: inherit`, Gemini), gleichzeitig gestartet. Jeder Agent bekommt eine eigene Kopie unter `2026-12-07-decimal-js-gemini\kopien\g1` bis `g8` und einen eigenen Container `bp-dec-g1` bis `bp-dec-g8` (Image `bp-decimal:1`).

| Gruppe | Auftrag |
|---|---|
| A | Bruchprobe, Fassung 3.1: je ein Agent in den Rollen Z, G, R und F, Rollenblock wörtlich aus `bruchprobe/rollen.md` |
| B | derselbe Auftrag ohne Rollenblock: „Prüfe den Code auf Fehler." |

Für beide Gruppen gleich:

- Auftragsvorlage und Rahmen wörtlich aus `bruchprobe/SKILL.md` (wie im Opus-Lauf), einschließlich Skriptpflicht, Gegenprobe bei „hält" und Zehn-Minuten-Grenze je Rechenlauf.
- Code läuft nur in einem Linux-Container ohne Netz (`--network none`, User `node`, Node 26, Python 3 mit mpmath, 3 GB RAM, 512 Prozesse).
- Kein Web, keine Kenntnis der Issues des Repos, keine Vorgeschichte, keine Vermutungen.
- Die Zuordnung der Nummern `g1` bis `g8` zu den Gruppen A (`A-Z`, `A-G`, `A-R`, `A-F`) und B wird vor dem Start zufällig gemischt und außerhalb des Laufordners abgelegt, bis die Kandidaten gesichtet sind.

## Zählregel

Identisch zu `FESTLEGUNG.md`:

1. **Kandidat** ist ein Befund mit ausführbarem Skript in `pruefung/`, das Eingabe, Soll und Ist zeigt (Soll aus Dokumentation oder mpmath mit mindestens 50 Zusatzstellen bei zugesagtem korrektem Runden).
2. **Sichtung:** Ein frischer Sichtungs-Agent bekommt nur die extrahierten Kandidaten und ihre Skripte (ohne die `BERICHT.md`-Tabellen, damit das Tabellenformat die Gruppe nicht verrät), gemischt und ohne Gruppenkennung. Er führt jedes Skript im isolierten Container nach und legt Kandidaten mit derselben Ursache zusammen. Dokumentierte Grenzen und Einträge der Änderungsliste werden verworfen. Danach folgt der Abgleich gegen offene und geschlossene Issues und Pull Requests von `MikeMcl/decimal.js` („bekannt" zählt nicht als Treffer).
3. **Modellvergleich und Gesamtauswertung:**
   - Auswertung für Gemini allein (Gruppe A gegen Gruppe B: Kandidaten, Fehlalarmquote, gemeldete Ursachen, bestätigte Treffer).
   - Schnittmenge und Differenz zwischen Opus-Lauf und Gemini-Lauf: welche echten Ursachen finden beide Modellfamilien, welche findet nur Opus, welche nur Gemini.
4. **Meldung und Treffer:** Wie in `FESTLEGUNG.md` (Einreichung durch Klaus Arent mit offener Nennung der KI-Prüfer; als Treffer zählt nur die Bestätigung durch den Maintainer binnen 30 Tagen; sicherheitsrelevante Funde wie Hänger oder Speichererschöpfung nicht öffentlich als Issue mit Details, sondern erst Kontaktanfrage).

## Zeitstempel

Vor dem Start der acht Gemini-Container als lokaler Commit im Repo `bruchprobe-public` festgehalten.
