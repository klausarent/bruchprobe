# Reparaturauftrag

Aus Befunden wird kein Flickwerk je Fundstelle. Der Orchestrator (die Sitzung, die die Prüfer startet und ihre Berichte zusammenführt) schreibt nach der Prüfrunde einen Reparaturauftrag, der Befunde zu Fehlerklassen bündelt und je Klasse festlegt, was danach für jede Eingabe gelten muss. Wer repariert, bekommt nur dieses Dokument, das Abdeckungsbuch und die Skripte der Prüfer.

Ein Fehlerbericht sagt, was bricht. Der Reparaturauftrag sagt zusätzlich: warum, was stattdessen gelten soll, mit welchem Test das belegt wird und woran die Abnahme gemessen wird.

## Vorlage

```
# Reparaturauftrag <Modul>, Runde <n>

Stand: <Repo, Commit>, <Datum>. Grundlage: <Pfad Abdeckungsbuch>, Befunde <IDs>.

## 0. Skripte und Aufrufe
- Sammelordner der Belegskripte: <Pfad>. Je Befund-ID: Skript, Befehl, Umgebung (Windows, Linux-Container <Name> mit Aufbau-Befehlen).
- Testbefehl im echten Repo: <Befehl>. Befehl, der alle Belegskripte nacheinander fährt: <Befehl>.
- Gültige Eingabe heißt in diesem Auftrag: <Wertebereich je Parameter, abgeleitet aus den Tabellen der Rollen Z und G. Alles außerhalb wird mit Fehler abgelehnt.>

## 1. Was bleibt
- Öffentliche Schnittstelle: <Funktionen, Typen>. Änderung nur, wo eine Klasse sie verlangt, dann dort begründet.
- Dokumentierte Beispiele mit ihren Zahlen: <Liste>. Sie müssen nach der Reparatur dieselben Werte liefern oder im README korrigiert werden.
- Verhalten, das im Abdeckungsbuch „hält nach gezielter Suche" trägt: <Zeilen>. Deren Skripte laufen nach jeder Klasse mit.

## 2. Fehlerklassen

### K1: <Klasse in einem Satz, ohne Fundstelle>
- Befunde: <IDs aus dem Abdeckungsbuch, je mit Eingabe, Soll, Ist>
- Ursache: <Datei:Zeile>, Mechanik in höchstens drei Sätzen.
- Soll: eine Eigenschaft, die für jede gültige Eingabe gilt und sich prüfen lässt. <z. B. „Ergebnis in Einheit k·x ist k-mal das Ergebnis in Einheit x, relativer Fehler höchstens 1e-12">
- Weg: gewählter Weg. Verworfene Wege, je mit dem Grund, warum der Weg die Klasse nicht ganz abdeckt oder was er kostet.
- Tests zuerst:
  1. jedes Befundskript als Test, der vor der Reparatur rot ist,
  2. ein Eigenschaftstest über Raster oder Zufall, der die Klasse abdeckt,
  3. ein Test an jeder Grenze und Konstante, die die Reparatur neu einführt, knapp darunter und knapp darüber.
- Abnahme: die Zahl, die am Ende stehen muss. <relativer Fehler ≤ …, Fehlalarm ≤ …, Laufzeit ≤ …, Fehler statt stillem Ergebnis>
- Risiko: was die Reparatur beschädigen kann und welcher Test das fängt.

### K2: …

## 3. Reihenfolge
<Klassen in der Reihenfolge der Abhängigkeit. Je Klasse ein Commit für die roten Tests, ein Commit für die Reparatur.>

## 4. Grenzen, die bleiben
<Was nicht repariert wird und warum. Je Grenze: der Vergleich mit dem Standardverfahren (Rolle F), ein Test, der die Grenze vorführt, der Satz fürs README und die Bestätigung der Gegenleser an Station 2. Ohne diese vier Angaben ist es keine Grenze, sondern ein offener Befund.>

## 5. Überlebende Mutanten
<Liste aus Rolle T: Mutant, unterscheidende Eingabe, Soll. Jeder wird zu einem Test oder ist als gleichwertig begründet.>

## 6. Zusagen im README und in Kommentaren
<Zusage alt | Zusage neu oder gestrichen | belegender Test>

## 7. Abnahme gesamt
- alle Befundskripte zeigen kein „Ist ≠ Soll" mehr,
- alle Tests grün, höchstens jeder fünfte nicht gleichwertige Mutant überlebt,
- Abdeckungsbuch ohne offene Zeile,
- Paket-Schritt ohne Befund,
- neue Prüfrunde mit frischen Agenten ohne Befund „hoch" und ohne neuen Befund „mittel".
```

## Regeln für den Auftrag

- **Eine Klasse umfasst mehrere Befunde.** Steht in einer Klasse nur ein Befund, fehlt meist die Verallgemeinerung: Welche Nachbareingaben brechen aus demselben Grund?
- **Das Soll ist eine Eigenschaft, kein Beispielwert.** „`f(1e6)` liefert 0,5001" ist ein Test. „Abweichung zur Referenz höchstens 1e-10 für jedes shape bis 1e9" ist ein Soll.
- **Kein Weg ohne verworfenen Weg.** Wer nur eine Lösung nennt, hat nicht verglichen.
- **Stille Ergebnisse werden zu Fehlern.** Wo die Reparatur den Wertebereich nicht abdeckt, wirft der Code.
- **Verfahrensgrenzen** (ein Verfahren kann etwas grundsätzlich nicht) gehören in Abschnitt 4, nicht in eine Klasse. Sie werden vorgeführt und im README benannt. Abschnitt 4 ist kein Ablageort für unbequeme Klassen: Was sich mit vertretbarem Aufwand reparieren lässt, wird repariert.
- Der Auftrag enthält keine Befunde ohne Skript und keine Vermutungen der Gegenleser. Was die Gegenleser vermuten, steht als offene Zeile im Abdeckungsbuch und geht in die Lückenrunde.

## Regeln für die Reparatur

- **Wer repariert:** nie ein Prüfer dieser Runde. Entwurf von Rechen- und Verfahrensänderungen durch einen zweiten, unabhängigen Agenten mit hoher Denktiefe, bei hohen Stakes ein weiterer unabhängiger Prüfer blind daneben. Mechanische Umsetzung und Tests durch einen eigenen Agenten, der nur ausführt und bucht, oder den Orchestrator. Code mit Kunden-, Patienten- oder Zugangsdaten: nur an Dienste geben, die dafür freigegeben sind.
- **Wo:** im echten Repo in eigenem Branch oder Worktree, erst nach Freigabe des Auftrags durch den Auftraggeber. Nie zwei schreibende Agenten im selben Tree. Kein Push, kein Merge, kein Deploy.
- **Rot vor Grün:** Erst die Tests der Klasse einchecken und rot sehen, dann reparieren. Ein Test, der nie rot war, belegt nichts.
- **Eine Klasse je Commit.** Nach jeder Klasse laufen alle Tests und alle Befundskripte, auch die der schon reparierten Klassen.
- **Tests werden nicht abgeschwächt.** Wird ein Soll im Lauf der Reparatur als falsch erkannt, ändert sich zuerst der Auftrag (mit Begründung), dann der Test.
- **Abweichungen vom Auftrag** meldet der Reparierende, statt sie still umzusetzen.
