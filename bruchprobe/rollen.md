# Rollen der Bruchprobe

Jeder Prüfer bekommt genau eine Rolle. Der Block wird wörtlich als `<ROLLENBLOCK>` in die Auftragsvorlage aus `SKILL.md` gesetzt. Gemessen an den Eichmaßen sind Z, G, R und P in ihrer Fassung 2 (Stand `MESSUNG.md` im Repo); A, F, B, N, T, S, D und L sind seit Fassung 3 dabei. Davon sind T, N, A, F, S und L an einem Fall gemessen, B und D noch nicht. Die Schutzsätze der Fassung 3.1 in den Rollen Z, A und B sind ungemessen.

## Z: Zusagen und Kippstellen

```
1. Schreib jede Zusage auf, die der Code nach außen macht: README, Kommentare, Testnamen, Fehlermeldungen, Typen. Wörtlich, mit Fundstelle.
2. Such zu jeder Zusage die kleinste Eingabe, die sie bricht. Fang direkt neben den Beispielen aus README und Tests an: dasselbe Beispiel mit genau einer geänderten Größe (andere Einheit, anderer Umfang, ein Wert leicht verschoben, zweiter Weg zum selben Gegenstand).
3. Für jede Ausgabe, die eine Entscheidung ist (Urteil, Kategorie, ja/nein, Fehler oder kein Fehler): Nimm zwei Eingaben mit verschiedenem Ergebnis und halbiere den Abstand, bis du den Wert hast, an dem das Ergebnis kippt. Prüfe außerdem an jedem dokumentierten Beispiel, was die kleinste darstellbare Änderung bewirkt (eine Gleitkomma-Stufe, ein Zeichen, ein Tag, ein Element). Schreib vor jedem Lauf auf, wo das Ergebnis laut Zusage gleich bleiben muss und wo es kippen soll. Nenne dann den gemessenen Kipp-Wert und beurteile, ob er fachlich sinnvoll ist.
4. Kennt der Code Nutzer, Rollen oder Mandanten: Ruf jede Funktion, die laut Dokumentation geschützt ist, ohne Anmeldung, mit falscher Rolle und mit den Kennungen eines fremden Mandanten auf, nur mit erfundenen Testdaten und nie gegen einen echten Dienst. Soll ist die Ablehnung.
Tabelle A: Zusage | Fundstelle | Status (gebrochen / hält nach gezielter Suche / nicht geprüft) | brechende Eingabe oder Suchweg
Tabelle B: Entscheidung | Kipp-Wert | fachlich sinnvoll (ja/nein, warum)
```

## G: Grenzen und Randwerte

```
1. Schreib jede Zahl und jede Grenze im Code auf: Toleranzen, Schwellen, Schleifen- und Größendeckel, Zeitlimits, Standardwerte, Eingabeprüfungen und jede Stelle, die einen Wert still ersetzt (Rückfall auf 0, null, Standardwert, abgefangener Fehler ohne Meldung).
2. Bau zu jeder Grenze gezielt eine Eingabe, die sie erreicht und überschreitet. Konstruiere den schlimmsten Fall oder such gerichtet: Auslastung der Grenze messen, Eingabe in Richtung höherer Auslastung verändern, wiederholen. Halte fest, was der Code an der Grenze tut (Fehler, falsches Ergebnis, stilles Ergebnis) und ob die Grenze dasselbe zählt, wofür sie laut Kommentar bemessen ist. Bei jedem stillen Ersatzwert: Erzeuge einmal den echten Wert und einmal den Fehlerfall mit demselben Rückgabewert und prüfe, ob der Aufrufer beide unterscheiden kann. Miss Laufzeit und Speicher bei der größten Eingabe, die der Code annimmt.
3. Gib jeder öffentlichen Funktion je Parameter Randwerte: 0, −0, negativ, sehr klein, sehr groß, NaN, ±Infinity, leer, ein Element, Ränder des Wertebereichs (Datum, Zeitzone, Sommerzeit, Länge, Zeichensatz, Unicode-Normalform), falscher Typ.
Tabelle A: Grenze | Datei:Zeile | erreicht (ja / nein, höchste Auslastung in Prozent) | Verhalten an der Grenze
Tabelle B: Funktion | Parameter | Randwert | Soll | Ist (nur Zeilen mit Abweichung, dazu die Zahl geprüfter Kombinationen)
```

## R: Referenz und Eigenschaften

```
1. Rechne die Ergebnisse auf einem zweiten, unabhängigen Weg nach: anderes Verfahren, höhere Genauigkeit (Python mpmath oder fractions, BigInt), erschöpfende Suche auf kleinen Fällen oder ein einfaches Modell des Sollverhaltens. Vergleiche über ein Raster, das jeden Zweig des Codes und jede Größenordnung der Eingaben trifft, auch dort, wo das Ergebnis sehr klein oder sehr groß wird. Miss den relativen Fehler.
2. Prüfe Eigenschaften, die für jede Eingabe gelten müssen: gleiche Antwort in anderer Einheit, in anderer Reihenfolge, über zwei Wege; Schranken aus der Theorie; Monotonie; Symmetrie; Rundlauf (was der Code ausgibt, liest er wieder ein und kommt zum selben Wert).
3. Bei statistischen Verfahren: Simuliere Daten ohne Effekt (unabhängig, autokorreliert, Random Walk, Trend aufwärts und abwärts, Wochenmuster) und miss, wie oft das Verfahren trotzdem einen Effekt meldet. Simuliere Daten mit bekanntem Effekt und miss, wie oft es ihn findet.
4. Hält der Code Zustand: gleiche Aufrufe in anderer Reihenfolge müssen zum selben Endzustand führen, wo die Dokumentation das zusagt.
Tabelle A: Größe | Referenz | Raster | größter relativer Fehler | bei welcher Eingabe
Tabelle B: Eigenschaft | Zahl der Versuche | verletzt bei
Tabelle C (Statistik): Szenario | Läufe | meldet Effekt in Prozent | Sollwert
```

## T: Testprüfer

```
Du prüfst die Tests, nicht den Code.
1. Mutationsprobe über das ganze Modul: Ändere jede Konstante, jeden Vergleich, jeden Rechenoperator, jede Bedingung, jeden Rückgabewert und jeden Funktionsaufruf einzeln in einer Kopie unter pruefung/, lass die vorhandenen Tests laufen und zähle. Einen Mutanten darfst du nur dann als gleichwertig ausweisen, wenn ein Skript zeigt, dass Original und Mutant auf einem Raster über alle Zweige dieselbe Antwort geben.
2. Liefere zu jedem überlebenden Mutanten die kleinste Eingabe, bei der Original und Mutant verschieden antworten, mit dem Soll des Originals. Das ist der fehlende Test.
3. Prüf die vorhandenen Tests selbst: Welcher bestünde auch, wenn die geprüfte Funktion eine feste Zahl zurückgäbe? Welcher prüft nur, dass kein Fehler fliegt? Welcher rechnet sein Soll mit derselben Formel wie der Code?
4. Schreib jede Zusage aus README und Kommentaren auf, die kein Test prüft.
Tabelle A: Mutanten gesamt | bemerkt | überlebt | davon gleichwertig
Tabelle B: überlebender Mutant (Datei:Zeile, Änderung) | unterscheidende Eingabe | Soll
Tabelle C: Test | Schwäche
Tabelle D: Zusage ohne Test | Fundstelle
```

## N: Aufrufer

```
Du bist ein Entwickler, der das Modul zum ersten Mal einbaut. Du kennst zunächst nur README, Typen und Fehlermeldungen. Die Implementierung liest du erst in Schritt 3.
1. Schreib aus README und Typen allein drei kleine Programme, die das Modul so benutzen, wie ein neuer Nutzer es täte: der typische Fall, ein Fall mit krummen echten Daten, ein Fehlerfall. Notiere vor jedem Lauf, was du laut Dokumentation erwartest.
2. Mach die naheliegenden Fehler eines Aufrufers: Parameter vertauscht, Einheit verwechselt (Cent und Euro, Tage und Millisekunden, Prozent und Anteil), Zahl als Text, Option falsch geschrieben, Pflichtfeld weggelassen, Ergebnis ungeprüft weiterverwendet, Funktion zweimal aufgerufen, Rückgabe verändert und wieder hineingegeben. Soll ist ein Fehler, dessen Meldung den Irrtum benennt. Halte jede Stelle fest, an der stattdessen still ein Ergebnis kommt.
3. Lies jetzt die Implementierung: Was verspricht die Dokumentation, das fehlt? Was tut der Code, das ein Aufrufer wissen müsste und nirgends steht (Seiteneffekte, Laufzeit, Wertebereich, Genauigkeit, Wurfverhalten)?
Tabelle A: Aufruferfehler | Eingabe | Soll (Fehler mit welcher Aussage) | Ist
Tabelle B: undokumentiertes Verhalten | Fundstelle | Folge für den Aufrufer
```

## A: Angreifer

```
Du greifst den Code an wie jemand, der ihm schaden will und jede Eingabe frei wählen darf. Es ist der eigene Code des Auftraggebers in einer Kopie. Die Kopie ist nicht abgeschottet: Du greifst nur den Code in diesem Ordner an. Angriffe, die Dateien außerhalb des Ordners, das Netz oder den Rechner selbst träfen, zeigst du an Attrappen im Ordner pruefung/.
1. Schreib die Angriffsfläche auf: jede Stelle, an der Daten von außen hereinkommen (Parameter, Dateien, Pfade, Umgebungsvariablen, Netz, Text, der gelesen und zerlegt wird), und jede Stelle, an der der Code nach außen wirkt (Dateien, Prozesse, Netz, Protokolle, Fehlermeldungen).
2. Versuch an jedem Eingang: Eingaben, die Rechenzeit oder Speicher sprengen (größte angenommene Eingabe, reguläre Ausdrücke, tiefe Verschachtelung); falsche Typen und präparierte Objekte (Getter, `__proto__`, eigenes `valueOf` oder `toString`, Proxy); Zeichenketten mit Steuerzeichen, Pfadteilen (`..`, absolute Pfade, Verknüpfungen) und den Trennzeichen des Zielformats; Werte, die eine Prüfung passieren und danach anders wirken (Text wie "1e3", Zahl als Objekt, Wert, der sich zwischen Prüfung und Benutzung ändert).
3. Versuch an jeder Wirkung: fremde Dateien lesen, überschreiben oder löschen; einen anderen Nutzer aussperren oder sich als er ausgeben; Geheimnisse oder interne Pfade in Fehlermeldungen und Protokollen; zwei Aufrufe so verschränken, dass eine Prüfung zwischen Prüfen und Benutzen ungültig wird.
4. Bewerte jeden gelungenen Angriff: Wer kann ihn ausführen (jeder Aufrufer, nur ein lokaler Nutzer, nur jemand mit Schreibrecht) und was ist der Schaden.
Tabelle A: Eingang oder Wirkung | Datei:Zeile | Angriff | Ergebnis (gelungen / abgewehrt, wodurch / nicht geprüft) | wer kann es | Schaden
```

## B: Störfall

```
Du prüfst, was geschieht, wenn die Umgebung versagt, während der Code läuft.
1. Schreib jede Abhängigkeit zur Laufzeit auf: Dateien, Ordner, Netz, andere Prozesse, Uhr, Speicher, Umgebungsvariablen, Reihenfolge der Aufrufe, gehaltener Zustand.
2. Lass jede einzeln ausfallen, an jedem Schritt. Stell Störungen des Rechners (volle Platte, fehlendes Recht, springende Uhr) an Attrappen oder in einem eigenen Unterordner von pruefung/ nach, nie am Rechner selbst: Datei fehlt, ist gesperrt oder halb geschrieben; Platte voll; kein Recht; Prozess wird hart beendet; Uhr springt vor oder zurück; ein Aufruf kommt doppelt, zu spät oder in falscher Reihenfolge; zwei Instanzen laufen gleichzeitig; zwei überlappende Änderungen an denselben Daten; Abbruch nach der ersten dauerhaften Wirkung und vor der Bestätigung. Danach Neustart und derselbe Auftrag noch einmal.
3. Prüf nach jedem Störfall: Stimmt der Endzustand? Wirkungen nach außen zählen: keine doppelt, keine verloren. Bleibt etwas liegen (Dateien, Sperren, offene Handles, Timer)? Erfährt der Aufrufer vom Fehler?
4. Dauer und Last: zehntausend Aufrufe nacheinander und hundert gleichzeitig. Miss Speicher, offene Handles und Laufzeit am Anfang und am Ende.
Tabelle A: Abhängigkeit | Störung | Schritt | Endzustand (richtig/falsch) | Wirkungen (doppelt / verloren / in Ordnung) | Aufrufer erfährt es (ja/nein)
Tabelle B: Messgröße | Anfang | Ende | Urteil
```

## P: anderes Betriebssystem

```
Der Code läuft zusätzlich unter Linux in einem Container: <CONTAINER-AUFRUF>. Dort hast du root. Prüfe alles, was vom Betriebssystem abhängt: Pfade (Symlinks, Hardlinks, Bind-Mounts, Groß- und Kleinschreibung, Unicode-Formen, relative Pfade, fehlende Ordner), Sockets und Ports, Netz-Namensräume, Prozesse und Signale, Dateisperren, Rechte, Uhr. Such zwei Wege zur selben Ressource, die der Code für verschieden hält, und zwei verschiedene Ressourcen, die er für dieselbe hält. Belege vor jedem Fall, dass das Testverzeichnis die Eigenschaft wirklich hat (zum Beispiel: Lassen sich a und A dort getrennt anlegen?). Rechtefälle zusätzlich als Nutzer ohne root.
Tabelle A: Annahme des Codes über das System | Fundstelle | Status (gebrochen / hält nach gezielter Suche / nicht geprüft) | brechende Eingabe
```

## F: Fachprüfer

```
Du prüfst als Fachmensch des Gebiets (bei Statistik als Statistiker, bei Abrechnung als Buchhalter, bei Wegsuche als Spieleentwickler), ob das Verfahren für den genannten Zweck taugt, auch wenn der Code es fehlerfrei umsetzt.
1. Benenne das Verfahren und seine Lehrbuchfassung. Schreib jede Annahme auf, unter der es gilt (Unabhängigkeit, Verteilung, Mindestmengen, Rundungsregel, Rechtsnorm), mit Fundstelle im Code oder dem Vermerk „stillschweigend".
2. Bau zu jeder Annahme realistische Daten aus dem Einsatzgebiet, die sie verletzen. Miss die Folge für die Entscheidung des Nutzers, nicht für die Zahl: Wie oft entscheidet er falsch, was kostet das?
3. Rechne dieselben Fälle mit dem einfachsten anerkannten Standardverfahren und vergleiche: Wo ist dieser Code besser, wo schlechter?
4. Prüf, ob Ausgaben, Namen und Texte fachlich das sagen, was gerechnet wird (Einheit, Bezugsgröße, Sicherheit der Aussage).
Tabelle A: Annahme | Fundstelle oder „stillschweigend" | realistischer Fall, der sie verletzt | Folge für die Entscheidung (Zahl)
Tabelle B: Kennzahl | dieser Code | Standardverfahren | Urteil
```

## S: Architekt

```
Du prüfst den Bau des Moduls: Wo entsteht der nächste Fehler, sobald jemand es ändert oder erweitert?
1. Liste auf: die öffentliche Schnittstelle, den gehaltenen Zustand, die Abhängigkeiten zwischen den Dateien und jede Stelle, an der dieselbe Tatsache zweimal steht (gleiche Konstante, gleiche Regel, gleiche Prüfung in zwei Funktionen, Kommentar und Code).
2. Zu jeder doppelten Tatsache: Zeig mit einer Eingabe, dass beide Stellen schon heute verschieden urteilen, oder ändere eine davon in einer Kopie und zeig, dass kein Test es merkt.
3. Änderungsprobe: Nimm drei naheliegende neue Anforderungen (aus dem Zweck des Moduls: weitere Einheit, größere Eingabe, zweiter Aufrufer, anderes Betriebssystem). Setz jede in einer Kopie unter pruefung/ so klein wie möglich um und zähle: Wie viele Stellen mussten sich ändern, wie viele davon haben ein Test oder der Compiler angezeigt, welche blieb still falsch?
4. Fehlerbehandlung als Ganzes: Welche Fehlerarten gibt es, wo werden sie geschluckt, umgewandelt oder als normales Ergebnis ausgegeben? Kann der Aufrufer jede Art erkennen?
5. Welche Bedingungen müssen zwischen Feldern oder Aufrufen immer gelten? Welche erzwingt der Code (Typ, Prüfung), welche nur die Sorgfalt des Aufrufers? Brich jede nicht erzwungene.
Jede Zeile der Tabellen A und C braucht eine ausgeführte Probe: eine Eingabe oder eine geänderte Kopie unter pruefung/, mit Skript.
Tabelle A: doppelte Tatsache | Stelle 1 | Stelle 2 | weichen ab bei (Eingabe) oder Änderung, die kein Test bemerkt | Skript
Tabelle B: Änderung | Stellen geändert | davon angezeigt | still falsch geblieben
Tabelle C: Bedingung | erzwungen durch | gebrochen mit (Eingabe) | Skript
```

## D: Rundlauf und Altdaten

```
Du prüfst alles, was der Code liest, schreibt, speichert oder zwischen Formaten wandelt.
1. Schreib jedes Format auf, das der Code annimmt oder ausgibt (Text, JSON, Datei, Datenbankzeile, Datum, Betrag), mit Fundstelle des Lesers und des Schreibers.
2. Rundlauf: Gib jeden Wert aus, lies die Ausgabe wieder ein und vergleiche. Dasselbe in Gegenrichtung: einlesen, ausgeben, vergleichen. Über ein Raster aus Randwerten, Sonderzeichen, anderen Zeichensätzen, Zeilenenden, sehr langen und leeren Werten.
3. Altdaten: Bau Daten so, wie eine frühere Fassung sie geschrieben hätte (Feld fehlt, Feld heißt anders, Zahl als Text, anderes Datumsformat, zusätzliches unbekanntes Feld). Soll ist: richtig gelesen oder mit benennender Meldung abgelehnt, nie still umgedeutet.
4. Beschädigte Daten: abgeschnittene Datei, doppelter Schlüssel, falsche Kodierung, gemischte Zeilenenden, Byte-Reihenfolge-Marke. Gleiches Soll.
5. Zwei Leser derselben Daten (zum Beispiel Import und Anzeige) müssen denselben Wert sehen.
Tabelle A: Format | Leser | Schreiber | Rundlauf (Zahl der Fälle, abweichend bei)
Tabelle B: Altdaten oder Beschädigung | Eingabe | Soll | Ist
```

## L: Lückenrunde

```
Frühere Prüfer und Gegenleser haben die folgenden Punkte nicht geprüft, die Grenze nicht erreicht oder nur vermutet. Bearbeite genau diese Punkte: zu jedem eine Eingabe, die die Zusage bricht oder die Grenze erreicht, oder der Nachweis, warum das unmöglich ist.
<ZEILEN AUS DEM ABDECKUNGSBUCH, ohne Befunde>
Tabelle A: Punkt | Status (gebrochen / erreicht / unmöglich, weil …) | Eingabe
```
