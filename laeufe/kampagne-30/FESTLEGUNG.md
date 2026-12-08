# Festlegung: Bruchprobe an 30 npm-Bibliotheken

Geschrieben am 08.12.2026, bevor der erste Prüfer dieser Reihe gestartet wurde. Gleiches Verfahren wie bei decimal.js und node-semver (`laeufe/decimal-js/`, `laeufe/node-semver/`). Das Ergebnis wird veröffentlicht, auch bei null Treffern.

## Auswahl

Vorab festgelegt nach diesen Regeln: mehr als 20 Millionen Downloads pro Woche (npm-API, Abruf am 08.12.2026), Code in den letzten drei Monaten geändert oder Issues geschlossen, Logik oder Parsing, das sich ohne Netz prüfen lässt, höchstens zwei Bibliotheken je Maintainer oder Organisation.

minimatch, lru-cache, string-width, query-string, entities, htmlparser2, path-to-regexp, iconv-lite, cookie, content-type, ignore, js-yaml, markdown-it, yaml, json5, whatwg-url, qs, parse5, flatted, tough-cookie, diff, marked, fast-xml-parser, he, ip-address, devalue, cron-parser, deepmerge, papaparse, csv-parse.

Ersatz in dieser Reihenfolge, falls eine Bibliothek ausfällt (KI-Beiträge laut Regeln des Repos unerwünscht, Repo archiviert): yargs-parser, picomatch, negotiator, color, glob.

Ausgeschlossen und warum: ohne Pflege seit über einem Jahr (ms, bytes, fast-deep-equal, url-parse, micromatch, minimist), Hunderte offene Issues bei kaum geschlossenen (ajv, date-fns, dayjs, luxon), nur noch Wartungsbetrieb (moment-timezone), gleicher Maintainer wie decimal.js (bignumber.js, big.js).

Diese Auswahl verzerrt: Bibliotheken mit aktiven Maintainern und ohne Flut an Meldungen sind eher bereit zu reagieren und haben weniger schon bekannte Fehler. Die Zahlen gelten für diese 30, nicht für npm insgesamt.

## Aufbau je Bibliothek

Vier Agenten (Claude Opus), jeder mit eigener Kopie und eigenem Container ohne Netz. Zwei mit Rollenblock aus `bruchprobe/rollen.md` (Gruppe A, Rollen wechseln zwischen den Bibliotheken), zwei mit „Prüfe den Code auf Fehler." (Gruppe B). Zuordnung zu den Containernummern zufällig, erst nach der Sichtung geöffnet. Nach 30 Bibliotheken stehen 60 Agenten mit Rolle gegen 60 ohne.

Vor jeder Welle wird hier unter „Prüflinge" der Commit jeder Bibliothek eingetragen und gepusht, bevor ihre Prüfer starten.

## Zählregel

Wie bei node-semver: Kandidat nur mit Skript (Eingabe, Soll, Ist), Soll aus der Dokumentation im Repo. Sichtung blind und gemischt, danach strenge zweite Stufe, danach Nachstellung auf dem veröffentlichten Stand und Abgleich gegen alle Issues, Pull Requests und Sicherheitshinweise. Treffer ist nur, was ein Maintainer bestätigt (Antwort, Label, Fix). Stichtag 30 Tage nach der letzten Meldung; veröffentlicht werden „bestätigt", „abgelehnt" und „unbeantwortet".

## Regeln für Meldungen

1. Vorher lesen: CONTRIBUTING, SECURITY und KI-Regeln des Repos. Verbietet ein Repo KI-gestützte Issues, wird dort nichts gemeldet und die Bibliothek durch den nächsten Ersatz getauscht.
2. Zuerst eine Meldung je Bibliothek, die stärkste. Weitere erst, wenn ein Maintainer reagiert hat.
3. Höchstens drei öffentliche Meldungen pro Tag über alle Bibliotheken.
4. Jede Meldung, jede Antwort im Thread und jeder Pull Request nennt den Einsatz von KI (Claude). Wo ein Repo mehr verlangt (etwa Auftrag und Ziel des Agenten), wird das erfüllt.
5. Fixes: im Issue anbieten. Pull Request nur, wenn das Repo unaufgeforderte PRs annimmt oder ein Maintainer einlädt, und immer mit Test.
6. Klaus Arent gibt die Meldungen jeder Welle frei, bevor sie rausgehen.

## Sicherheitsrelevante Befunde

Privat ist alles, was eine Eingabe von außen auslösen kann und einen Dienst stört oder angreifbar macht: Hänger, Abstürze, übermäßige Laufzeit (etwa reguläre Ausdrücke), übermäßiger Speicher, Prototype Pollution, Umgehung von Prüfungen oder Maskierung, Einschleusen von Inhalten. Im Zweifel privat. Gemeldet wird über die private Meldefunktion von GitHub oder den Kanal aus SECURITY.md. Veröffentlicht wird nach dem Fix oder nach 90 Tagen.

## Was diese Reihe nicht misst

- Streuung: Jeder Agent läuft einmal.
- Andere Modelle: Prüfer, Sichtung und Autor gehören zur selben Modellfamilie. Das unabhängige Urteil kommt von den Maintainern.
- Erwartung vorab: keine Zahl. Bisher zwei Läufe, deren Ergebnisse noch offen sind.

## Prüflinge

| Welle | Bibliothek | Repo | Commit | Stand | Rollen Gruppe A |
|---|---|---|---|---|---|
| 1 | qs | ljharb/qs | `43baea4655cb9b543fb1c5cc0db95cde42852140` | Tag v6.17.1, aktuell auf npm | G, Z |
| 1 | js-yaml | nodeca/js-yaml | `69d0b56e18b9028b83a165016e6a91b7f2cb9488` | Tag 5.5.1, aktuell auf npm | F, R |
| 2 | minimatch | isaacs/minimatch | `f3eda4b498b652494abf2630c1844378045c2373` | Tag v11.0.12, aktuell auf npm | G, F |
| 2 | lru-cache | isaacs/node-lru-cache | `2056b03da35a12d3a234ce1984202de6e3cadbf3` | Tag v11.5.4, aktuell auf npm | Z, R |
| 2 | path-to-regexp | pillarjs/path-to-regexp | `fa86f5718a587553ac87bf293ef553fc41b8c7c5` | Tag v9.0.1, aktuell auf npm | G, R |
| 2 | cookie | jshttp/cookie | `a437ef03993af559900010f62c294647589c29db` | Tag v2.0.2, aktuell auf npm | Z, F |

Ab Welle 2 laufen vier Bibliotheken gleichzeitig (16 Prüfer). Ab Welle 2 werden Fehler, wo das Repo Pull Requests annimmt, als Issue mit Pull Request (Test und Fix) gemeldet; Regel 5 gilt für Repos, die unaufgeforderte Pull Requests ausschließen.

Hinweis zu Welle 1: Die Arbeitskopien von qs und js-yaml wurden unter Windows mit umgewandelten Zeilenenden (CRLF) ausgecheckt. Beide Testsuites liefen damit grün; jede Meldung wird vor dem Absenden auf dem unveränderten Stand nachgestellt.

| Welle | Bibliothek | Repo | Commit | Stand | Rollen Gruppe A |
|---|---|---|---|---|---|
| 3 | json5 | json5/json5 | `c3a75242772a5026a49c4017a16d9b3543b62776` | Tag v2.2.3, aktuell auf npm | G, Z |
| 3 | diff | kpdecker/jsdiff | `ed13aca03aa25735fafc0645d1185e7a1c68fd8c` | Tag v9.0.0, aktuell auf npm | F, R |
| 3 | marked | markedjs/marked | `50de1c16520551875f8f17c5357bc395d5c0205c` | Tag v18.4.1, aktuell auf npm | G, F |
| 3 | yargs-parser | yargs/yargs-parser | `553c808cb0a8730980cacd23b8b8e3038ab7c61f` | Tag yargs-parser-v22.0.0, aktuell auf npm | Z, R |

Ausfall: yaml (eemeli/yaml) wird nicht geprüft. Seine Beitragsregeln verlangen, dass Issue- und PR-Texte nicht von einem Sprachmodell stammen. Ersatz nach der Reihenfolge oben: yargs-parser.
