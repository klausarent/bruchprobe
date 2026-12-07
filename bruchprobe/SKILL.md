---
name: bruchprobe
description: Nutzen auf ausdrücklichen Auftrag (/bruchprobe, „fahr eine Bruchprobe auf …"). Bei „prüf den Code", „ist das gut?" oder vor einer Veröffentlichung von Code, der Zahlen berechnet, Geld oder Personendaten berührt, Sperren steuert oder Eingaben parst: die Bruchprobe vorschlagen, Umfang nennen und erst nach Freigabe starten.
---

# Bruchprobe

Fassung 3.1 vom 07.12.2026. Was an dieser Fassung gemessen ist und was nicht: `MESSUNG.md` im Repo https://github.com/klausarent/bruchprobe.

Wer den Code geschrieben hat, prüft ihn nicht. Frische Agenten ohne Vorwissen bekommen je eine eigene Kopie und je eine Rolle, führen den Code aus und suchen Eingaben, die Zusagen brechen. Aus den Befunden entsteht ein Reparaturauftrag, danach wird repariert und mit neuen Agenten erneut geprüft. Die Gegenleser lesen an vier festen Stationen gegen.

Ein Prüfer reicht nicht: Ein einzelner Lauf übersah Hauptfehler, die ein anderer fand. Die Annahme dahinter ist, dass Rollen mit verschiedenem Blick mehr finden als gleich viele gleiche Prüfer. An einem Fall kamen Erstnennungen aus jeder Rollengruppe, einen Vergleichslauf mit gleichen Prüfern gab es nicht. Deshalb verschiedene Rollen, jede mit Pflichttabellen statt freier Fundliste.

Dateien im selben Ordner: `rollen.md` (Rollenblöcke, wörtlich zu verwenden), `reparaturauftrag.md` (Vorlage und Regeln).

## Abschottung und Freigaben

- **Die Kopie ist keine Abschottung.** Prüfer führen den Code und eigene Skripte mit den Rechten des Nutzers aus. Die Regeln im Auftrag („nur in diesem Ordner", „kein Netz") sind Anweisungen ohne technische Sperre. Vor dem Start prüfen und dem Auftraggeber sagen: Läuft die Sitzung in einer virtuellen Maschine oder einem Konto ohne Zugangsdaten? Wenn nein, die Rollen A und B nur nach ausdrücklicher Freigabe starten.
- **Nie gegen echte Dienste.** Code, der eine Datenbank, einen Zahldienst oder eine fremde Schnittstelle anspricht, wird nur gegen Attrappen oder eine leere Testinstanz geprüft. Zugangsdaten gehören weder in die Kopie noch in die Umgebung des Prüfers.
- **Freigabe vor dem Start:** besetzte Rollen und Zahl der Agenten nennen, auf das Ja des Auftraggebers warten.
- **Freigabe vor der Reparatur:** Nach dem Reparaturauftrag (Schritt 8) ist Halt. Repariert wird erst, wenn der Auftraggeber den Auftrag freigegeben hat.
- **Kein Push, kein Merge, kein Deploy** durch die Agenten. Vor der Reparatur prüfen, dass das Repo keine ungesicherten Änderungen hat.

## Pflicht und Ausnahme

| Code | Bruchprobe |
|---|---|
| Rechnet Zahlen, nach denen jemand entscheidet (Statistik, Attribution, Preise, Abrechnung) | immer |
| Geld, Personendaten, Anmeldung, Mandantentrennung | immer |
| Sperren, Warteschlangen, parallele Abläufe, Wiederanlauf | immer |
| Parser, Datums- und Zeitzonenlogik, Import/Export | immer |
| Alles, was öffentlich gezeigt wird | immer |
| Oberfläche, Texte, Konfiguration, Klebecode | nur wenn der Auftraggeber es verlangt |

Treffen mehrere Zeilen zu, gilt die strengere. „Immer" heißt: vorschlagen, Umfang nennen und nach Freigabe fahren.

## Rollen

| Kürzel | Rolle | sucht | wann |
|---|---|---|---|
| Z | Zusagen und Kippstellen | kleinste Eingabe gegen jede Zusage, Kipp-Wert jeder Entscheidung | immer |
| G | Grenzen und Randwerte | jede Konstante und jeden Deckel gezielt erreichen, stille Ersatzwerte | immer |
| R | Referenz und Eigenschaften | Nachrechnen auf zweitem Weg, Eigenschaften, Simulation | immer |
| T | Testprüfer | Mutationsprobe über das ganze Modul, fehlende Tests | immer |
| N | Aufrufer | naheliegende Bedienfehler, Lücken zwischen Dokumentation und Code | Modul hat README oder exportierte Schnittstelle |
| A | Angreifer | böswillige Eingaben, Lastangriffe, fremde Daten, Lecks | Eingaben von außen, Geld, Personendaten, Anmeldung, Dateien, Pfade, Netz |
| B | Störfall | Ausfall jeder Abhängigkeit an jedem Schritt, Dauerlauf, Last | Zustand, Dateien, Netz, Sperren, parallele Abläufe |
| P | anderes Betriebssystem | zwei Wege zur selben Ressource, Linux im Container | Dateisystem, Netz, Prozesse, Sperren |
| F | Fachprüfer | Annahmen des Verfahrens gegen den Einsatzzweck, Vergleich mit Standardverfahren | Statistik, Abrechnung, Algorithmen mit Lehrbuchfassung |
| D | Rundlauf und Altdaten | ausgeben und wieder einlesen, Daten früherer Fassungen, beschädigte Daten | Parser, Import/Export, gespeicherte Daten |
| S | Architekt | doppelte Tatsachen, Änderungsprobe, nicht erzwungene Bedingungen | mehr als zwei Dateien oder über 300 Zeilen, und vor jeder Veröffentlichung |
| L | Lückenrunde | alle offenen Zeilen des Abdeckungsbuchs | nach Gegenlese-Station 1 |

Für Code, der öffentlich gezeigt wird: alle Rollen, deren Bedingung zutrifft. Dieselbe Rolle zweimal zu besetzen ist erlaubt, wenn die Streuung gemessen werden soll, ersetzt aber keine fehlende Rolle.

## Ablauf

1. **Paket-Schritt** im echten Repo: `npm audit --json` und `npm outdated` (bei anderen Sprachen das Gegenstück). Jede Audit-Meldung ab „moderate" ist ein Befund. Veraltete Pakete zählen nur, wenn eine Hauptversion fehlt oder die Audit-Meldung daran hängt.
2. **Kopien anlegen** in einem temporären Ordner außerhalb des Repos, **eine je Prüfer**: das Modul mit Tests, `package.json`, Lockfile und `node_modules` (mitkopieren, nicht neu installieren), ohne `.git`, ohne `.env` und ihre Varianten (`.env.*`, `.dev.vars`), ohne Schlüsseldateien, ohne Kundendaten, ohne Dateien früherer Prüfer. Stehen Zugangsdaten im Code selbst: abbrechen und dem Auftraggeber melden. Braucht das Modul Geschwister-Pakete aus dem Repo, kommen diese mit. Vorhandene Tests in jeder Kopie einmal laufen lassen.
3. **Prüfrunde:** je zutreffender Rolle einen frischen Subagenten ohne Gesprächsverlauf gleichzeitig starten, nie einen Agenten, der den Gesprächsverlauf erbt. Auftrag wörtlich aus der Vorlage, Rollenblock wörtlich aus `rollen.md`, nichts hinzufügen: keine eigene Einschätzung, keine vermuteten Schwachstellen, kein Lob, keine Entstehungsgeschichte, keine Befunde früherer Läufe.
4. **Zusammenführen.** Jedes Skript zu einer Zeile mit Status „gebrochen" selbst ausführen, bevor sie zählt, gleich aus welchem Bericht. Alle Belegskripte in einen Sammelordner legen und jedem Befund eine ID geben (Rolle und laufende Nummer, zum Beispiel G-07). Bei jedem Befund „hoch" die Zusage an ihrer Fundstelle nachlesen. Aus allen Tabellen das **Abdeckungsbuch** bauen. Das darf ein eigener Agent tun, der nur ausführt und bucht, nicht bewertet.
5. **Gegenlese-Station 1, Befunde:** Abdeckungsbuch, Befundliste und Code vorlegen. Frage: Welche Bruchstellen fehlen, welcher Befund beruht auf falsch gelesener Zusage? Was die Gegenleser vermuten, wird offene Zeile im Abdeckungsbuch, nie Befund.
6. **Lückenrunde:** Ein weiterer frischer Agent (Rolle L) bekommt alle offenen Zeilen: „nicht geprüft", „nicht erreicht", Vermutungen der Gegenleser. Zeilen, keine Befunde.
7. **Reparaturauftrag** schreiben nach `reparaturauftrag.md`. Die Zusagen, gegen die geprüft wurde, dem Auftraggeber in Alltagssprache vorlegen: Stimmt eine Zusage fachlich nicht, wird sie vor der Reparatur berichtigt.
8. **Gegenlese-Station 2, Auftrag:** Reparaturauftrag vorlegen. Frage: falsche Klassenbildung, Soll nicht prüfbar, bessere Wege, fehlende Abnahmezahlen? Enthält der Auftrag Rechen- oder Verfahrensänderungen: zusätzlich ein zweiter, unabhängiger Agent mit hoher Denktiefe blind daneben. Danach Halt bis zur Freigabe des Auftraggebers.
9. **Reparieren** nach den Regeln in `reparaturauftrag.md`: im echten Repo in eigenem Branch, rote Tests zuerst, eine Klasse je Commit, ohne Push.
10. **Gegenlese-Station 3, Diff:** nach jeder Reparaturrunde den Diff des Branches den Gegenlesern vorlegen, dazu den Reparaturauftrag als Datei. Frage: Fehler, übersehene Anforderungen, riskante Annahmen? Einwände werden behoben oder im Bericht begründet abgelehnt.
11. **Neue Prüfrunde** mit frischen Agenten in denselben Rollen auf einer Kopie des reparierten Stands. Sie erfahren nichts von der Vorrunde.
12. **Ende**, wenn eine volle Prüfrunde keinen Befund „hoch" und keinen neuen Befund „mittel" bringt, das Abdeckungsbuch keine offene Zeile hat, höchstens jeder fünfte Mutant überlebt (gleichwertige zählen nicht mit, die rohe Zahl wird trotzdem gemeldet) und der Paket-Schritt nach der letzten Reparatur ohne Befund läuft. Sonst zurück zu 4. Nach drei Reparaturrunden: Rest als bekannte Grenze dokumentieren, jede einzeln von den Gegenlesern an Gegenlese-Station 2 bestätigt, und dem Auftraggeber vorlegen. Die Abschlussmeldung nennt sie dann ausdrücklich: „bricht bekanntermaßen bei …".
13. **Gegenlese-Station 4, Abschluss:** README, Tests und Abschlussmeldung vorlegen. Frage: Welche Zusage im README ist durch keinen Test belegt, welche Zahl in der Meldung ist nicht nachvollziehbar? Findet die Station eine solche Stelle: Test ergänzen oder Zusage streichen, dann zurück zu Schritt 10.
14. **Der Auftraggeber bekommt Zahlen**, siehe Abschlussmeldung.

## Auftragsvorlage (wörtlich, nur Platzhalter füllen)

```
Im Ordner <PFAD> liegt <WAS, eine Zeile> samt Tests. Es soll <ZWECK: produktiv bei Kunden laufen / öffentlich als Beispiel für guten Code gezeigt werden>.

Aufgabe: Prüfe den Code in der Rolle unten. Führe aus, was du behauptest.

Rolle:
<ROLLENBLOCK aus rollen.md>

Rahmen:
- Arbeite nur in diesem Ordner. Kein Web, keine Paketinstallation, kein Git.
- Abhängigkeiten sind installiert. Code ausführen: <AUFRUF>. Tests: <TESTBEFEHL>. <ZUSATZWERKZEUGE, zum Beispiel: Python mit mpmath ist vorhanden.> Eigene Hilfsdateien nur im neuen Unterordner pruefung/. Vorhandene Dateien nicht ändern.
- Nichts außerhalb dieses Ordners lesen, schreiben oder löschen. Keine echten Dienste, keine echten Zugangsdaten. Störfälle und Angriffe, die den Rechner selbst träfen (volle Platte, fremde Dateien, Speicher sprengen), stellst du an Attrappen in pruefung/ nach und begrenzt Speicher und Laufzeit.
- Ein Befund zählt nur mit einem Skript in pruefung/, das ihn ohne Zutun zeigt: Eingabe, Soll, Ist.
- „Hält" darfst du nur schreiben, wenn du gezielt gesucht hast. Zufallseingaben allein sind keine gezielte Suche.
- Ein Skript, das „hält" belegt, enthält eine Gegenprobe: eine Eingabe oder eine absichtlich verfälschte Kopie, bei der es anschlägt.
- Kein einzelner Rechenlauf länger als zehn Minuten. Wähl Raster und Wiederholungen so, dass das reicht, und schreib unter „nicht geprüft", was du dafür gekürzt hast.

Antwort am Ende, auf Deutsch. Schreib sie vollständig in die Datei pruefung/BERICHT.md und gib sie danach aus:
1. Urteil in zwei bis drei Sätzen.
2. Die Tabellen der Rolle, vollständig, auch die Zeilen ohne Befund.
3. Befunde, je Zeile: Datei:Zeile, Schwere, Problem, Eingabe mit Soll und Ist, Quelle des Solls (Zusage mit Fundstelle, Referenzrechnung oder Norm), Skript. Schwere: „hoch" heißt falsches Ergebnis, Datenverlust oder Schaden ohne Fehlermeldung bei einer Eingabe, die im dokumentierten oder üblichen Einsatzbereich liegt. „mittel" heißt dasselbe bei einer Eingabe außerhalb des üblichen Bereichs, die der Code aber annimmt, oder eine irreführende Fehlermeldung. „niedrig" ist alles Übrige.
4. Was du nicht geprüft hast.
```

## Gegenleser an den vier Stationen

- **Aufgabe der Gegenleser:** gegenlesen, widersprechen, weitere Bruchstellen vorschlagen. Sie prüfen nicht durch Ausführen. Ein Einwand eines Gegenlesers ohne Skript ist nie ein Befund, sondern eine offene Zeile, die ein Prüfer ausführt.
- **Wer liest gegen:** ein oder mehrere Modelle einer anderen Modellfamilie als der Autor des Codes. Steht keins bereit, ein frischer Agent ohne Gesprächsverlauf. Vorgelegt werden nur die genannten Dateien.
- **Sensible Daten:** Code mit Kunden-, Patienten- oder Zugangsdaten geht nur an Dienste, die dafür freigegeben sind.
- **Antwortet nur ein Gegenleser:** Station gilt als halb besetzt. Bei Station 2 und 3 dann einen zweiten, unabhängigen Agenten blind dazunehmen.
- **Im Bericht:** je Station, wer geantwortet hat, worin die Gegenleser übereinstimmen, worin nicht, was umgesetzt und was mit welchem Grund abgelehnt wurde.

## Vorbereitung für Rolle P (Docker)

Warnung: Der Container bekommt `SYS_ADMIN` und `NET_ADMIN`, der Prüfer ist darin root, und ein Ordner des Rechners ist beschreibbar eingehängt. Wer Docker bedient, hat praktisch die Rechte des Rechners. Rolle P gehört deshalb in eine virtuelle Maschine oder auf einen Rechner ohne Zugangsdaten. `npm ci` läuft mit Netz und führt Installationsskripte der Pakete aus, das Netz wird erst danach getrennt.

Container mit eigenem Linux-`npm ci`, weil unter Windows installierte Pakete dort nicht laufen. Code in ein Linux-Verzeichnis kopieren, nicht aus Windows einhängen. `pruefung/` einhängen, damit der Agent Skripte von Windows aus schreibt.

```bash
# Git Bash unter Windows: MSYS_NO_PATHCONV=1 vor jeden docker-Befehl mit Linux-Pfad
docker run -d --name bp-<fall> --cap-add SYS_ADMIN --cap-add NET_ADMIN -v "<KOPIE als Windows-Pfad>\pruefung:/work/pruefung" node:<Hauptversion von `node --version`>-slim sleep infinity
docker exec bp-<fall> mkdir -p /work/faelle
docker cp <KOPIE>/package.json bp-<fall>:/work/ && docker cp <KOPIE>/package-lock.json bp-<fall>:/work/ && docker cp <KOPIE>/<modulordner> bp-<fall>:/work/<modulordner>
docker exec -w /work bp-<fall> sh -c "npm ci && apt-get update -qq && apt-get install -y -qq iproute2"   # ip für Netz-Namensräume
docker network disconnect bridge bp-<fall>
docker exec -w /work bp-<fall> <TESTBEFEHL>   # muss grün sein, bevor der Agent startet
```

Aufruf für den Agenten: `docker exec -w /work bp-<fall> <befehl>`. In den Rahmen des Auftrags gehört zusätzlich: Container nicht löschen, nicht neu starten, nicht mit einem Netz verbinden; vorhanden sind mount, unshare, ip und su. Der Prüfer arbeitet als root, für Rechtefälle gibt es zusätzlich den Nutzer `node` ohne root. Prüfer, die Ports oder Sperren anfassen, laufen auf derselben Maschine: Befunde mit Portkonflikt einzeln nachstellen. Der Container bleibt bis zur Abnahme der Reparatur bestehen, weil die Belegskripte der Rolle P ihn brauchen; erst danach `docker rm -f bp-<fall>`.

## Abdeckungsbuch

Eine Tabelle je Modul, zusammengeführt aus allen Berichten:

| ID | Art | Punkt | Fundstelle | Status | Rolle | Beleg |
|---|---|---|---|---|---|---|
| G-07 | Zusage / Grenze / Entscheidung / Systemannahme / Angriff / Störfall / Vermutung Gegenleser | wörtlich | Datei:Zeile | gebrochen / hält nach gezielter Suche / nicht geprüft / nicht erreicht (x %) | Kürzel | Skript |

Jede Zeile braucht ein Skript als Beleg, auch „hält": ohne Skript mit Eingabe, Soll und Ist gilt die Zeile als „nicht geprüft". Die Sollliste kommt aus dem Code, nicht aus den Berichten: alle `export`-Zeilen des Moduls per Suche, dazu jede Wirkung nach außen (Datei, Sperre, Port, Nachricht). Was davon in keiner Zeile vorkommt, wird als offene Zeile nachgetragen. Nennt ein Prüfer eine Zusage oder Grenze, die ein anderer nicht in seiner Tabelle hat, bleibt sie als Zeile stehen. „Hält" mit bloßen Zufallseingaben wird zu „nicht erreicht".

## Abschlussmeldung an den Auftraggeber

Zuerst ein Absatz in Alltagssprache: Was geht für Nutzer oder Kunden schief, wenn der Code so bleibt, und was wurde nicht geprüft. Eine Freigabe „kann live" spricht die Bruchprobe nicht aus, sie prüft ein Modul und nicht die Anwendung.

Dann fünf Zahlen, vorher und nachher: Befunde hoch/mittel/niedrig, offene Zeilen im Abdeckungsbuch von Gesamtzahl, überlebende Mutanten von Gesamtzahl (roh und nach Abzug der als gleichwertig eingestuften, mit Namen des Werkzeugs), Fehlalarmrate des geprüften Verfahrens (nur bei Statistik-Code), Paket-Meldungen. Dazu: besetzte Rollen und Zahl der Agenten, Zahl der Reparaturrunden, je Gegenlese-Station das Ergebnis in einem Satz, die bekannten Grenzen mit ihrem vorführenden Test und die Listen „nicht geprüft" der Agenten unverändert.

## Gedanken, bei denen die Bruchprobe trotzdem läuft

| Gedanke | Tatsache |
|---|---|
| „Die Tests sind grün." | Grün belegt nur die geprüften Punkte. Bei `bring-den-test` überlebten 285 von 341 Mutanten grüne Tests. |
| „Die Gegenleser haben es gelesen." | Die Lese-Runden ließen diese Fehler stehen, ausführende Agenten fanden sie. Die Gegenleser liefern Einwände und Vermutungen, Belege liefern die Prüfer. |
| „Ich habe es selbst gründlich getestet." | Autoren-Tests bestätigen den Fall, für den der Code gebaut wurde. |
| „Ich gebe dem Agenten meine Vermutungen mit, das spart Zeit." | Ein Agent mit Hypothese liefert die Hypothese bestätigt zurück. Vermutungen gehen als Zeilen in die Lückenrunde, nie in die Prüfrunde. |
| „Ein Prüfer reicht, der letzte war gründlich." | Ein Prüfer übersah zwei von vier öffentlich gezeigten Hauptfehlern, die ein anderer Lauf fand. |
| „Dann nehme ich eben sechs gleiche Prüfer." | Ungemessen. An JourneySim kamen Erstnennungen aus jeder Rollengruppe, ein Lauf mit sechs gleichen Prüfern fehlt als Vergleich. |
| „1200 Zufallseingaben ohne Abweichung, die Zusage hält." | Zufall erreichte den Deckel zu 86 %. Der Bruch lag bei 100 %. |
| „Der Befund ist klar, ich repariere die Stelle." | Eine geflickte Fundstelle lässt die Klasse stehen. Erst der Auftrag mit Soll als Eigenschaft, dann rote Tests, dann die Reparatur. |
| „Ein anderes Modell fand den Code hervorragend." | Lob auf die Frage „ist das gut?" ist keine Messung. |
| „Kleine Änderung." | Die Tabelle oben entscheidet nach Art des Codes, nicht nach Größe des Diffs. |

Diese Tabelle gilt für den, der den Code geschrieben hat. Sagt der Auftraggeber Nein oder will er nur die Kurzfassung (Rollen Z und T), dann gilt das.

## Grenzen

- Das Soll stammt aus README, Kommentaren und Tests des geprüften Codes oder vom Prüfer. Ist die Zusage fachlich falsch, wird gegen das Falsche geprüft. Rolle T nimmt das Verhalten des Originals als Soll und kann damit einen vorhandenen Rechenfehler als Test festschreiben. Deshalb die Spalte „Quelle des Solls" und die Vorlage der Zusagen an den Auftraggeber.
- Autor, Prüfer und Zähler sind dieselbe Modellfamilie. Blinde Flecken des Modells haben alle Rollen.
- Die Mutantenquote hängt am Werkzeug. Die Prüfer schreiben ihre Mutationsprobe selbst, Zahlen aus verschiedenen Läufen sind nicht vergleichbar. „Gleichwertig auf einem Raster" ist kein Beweis der Gleichwertigkeit.
- Prüft Module, keine Gesamtarchitektur. Last über mehrere Dienste, Mandantentrennung im laufenden System und Wiederherstellung brauchen eine Messung am laufenden System.
- Code mit Kunden-, Patienten- oder Zugangsdaten: nur an Dienste geben, die dafür freigegeben sind.
- Prüft den Quellstand, nicht die Auslieferung. Ob das gebaute Paket in leerer Umgebung startet und alte Datenbestände nach einem Versionswechsel liest, braucht einen eigenen Installationstest.
- Auch mehrere Rollen und Runden sind eine Stichprobe. Was unter „nicht geprüft" steht, ist ungeprüft. „Unbrechbar" ist keine zulässige Aussage, zulässig ist: wie viele Runden mit welchen Rollen ohne schweren Befund.
