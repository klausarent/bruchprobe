# abrechnung

Anteilige Abrechnung von Abonnements: Tarifwechsel mitten im Monat, Rabatte,
Guthaben und Rechnungsläufe, die man gefahrlos wiederholen kann. Ohne
Abhängigkeiten, reines TypeScript.

```
modul/geld.ts         Cent, Rundung, Steuer, Beträge lesen und formatieren
modul/zeit.ts         Kalendertage, ISO-Dauern, Zeitzonen
modul/abrechnung.ts   Tarifwechsel, Rabatte, Rechnungslauf
```

Tests: `node --import tsx --test "modul/*.test.ts"`

## Rechenbeispiel

Ein Kunde in Zeitzone `+02:00` hat den Tarif Basis (10,00 € netto im Monat).
Er wechselt am 15. April 2024 um 23:30 UTC auf Pro (20,00 € netto). Bei ihm
ist es da schon der 16. April, also entfallen 15 der 30 Apriltage auf Pro:

| Position                    | netto    |
|-----------------------------|----------|
| Gutschrift Basis, 15/30 Tage | -5,00 € |
| Pro, 15/30 Tage              | 10,00 € |

Die Mai-Rechnung enthält Pro für Mai (20,00 €) plus diese beiden Positionen.
Der Kunde hat 10 % Rabatt (höchstens 5,00 €) und 5,00 € Guthaben:

| Schritt                                        | Betrag   |
|------------------------------------------------|----------|
| Positionen: 20,00 − 5,00 + 10,00               | 25,00 €  |
| Rabatt 10 % auf die positiven Positionen (30,00 €) | −3,00 € |
| Netto                                          | 22,00 €  |
| Umsatzsteuer 19 %                              | 4,18 €   |
| Brutto                                         | 26,18 €  |
| Guthaben                                       | −5,00 €  |
| Zahlbetrag                                     | 21,18 €  |

```ts
const lauf = new Rechnungslauf("RE-2024");
lauf.gutschreiben("k1", 500);
const umstellung = anteiligeUmstellung({
  alterTarif: basis, neuerTarif: pro, periodeStart: "2024-04-01",
  zeitpunkt: "2024-04-15T23:30:00Z", zeitzone: "+02:00",
});
const rechnung = lauf.abrechnen({
  kundeId: "k1", tarif: pro, periodeStart: "2024-05-01",
  zusatzPositionen: umstellung, rabatt: { prozent: 10, maxCent: 500 },
});
rechnung.zahlbetrag; // 2118
```

## Was wir zusagen

### 1. Jeder Betrag ist ein ganzer Cent

Intern gibt es keine Euro mit Nachkommastellen. Jede Funktion nimmt und
liefert ganze Cent und prüft das auch. Gleitkomma-Reste wie 28,999… können
deshalb nirgends entstehen.

### 2. Kaufmännische Rundung, auch bei Gutschriften

Ab einem halben Cent wird vom Betrag weg gerundet: 2,5 Cent werden 3 Cent,
−2,5 Cent werden −3 Cent. Eine Gutschrift ist damit immer genau das
Spiegelbild der entsprechenden Belastung.

### 3. Steuer einmal auf die Nettosumme

Die Umsatzsteuer wird einmal auf die Nettosumme der Rechnung berechnet und
dann gerundet, nicht pro Position. 19 % auf 0,50 € sind 0,10 €.

### 4. Tagesgenaue Anteile nach echter Periodenlänge

Bei einem Tarifwechsel zählt jeder Kalendertag gleich. Der Tagessatz ergibt
sich aus der tatsächlichen Länge des Zeitraums: Der Februar 2024 hat 29 Tage,
der März 31, ein Jahrestarif 365 oder 366. Der Tag des Wechsels gehört schon
zum neuen Tarif.

### 5. Monatsenden und Schaltjahre stimmen

Zeiträume werden kalendarisch addiert. Gibt es den Starttag im Zielmonat
nicht, gilt dessen letzter Tag: 2024-01-31 + P1M = 2024-02-29,
2024-03-31 + P1M = 2024-04-30. Schaltjahre folgen dem gregorianischen
Kalender, also ist 2000 ein Schaltjahr und 2100 keins.

### 6. Der Kalendertag des Kunden zählt, nicht der des Servers

Welcher Tag ein Wechsel ist, entscheidet die Zeitzone des Kunden. Die Zone
wird als fester Versatz angegeben (`Z`, `+02:00`), auch mit halben Stunden wie
`+05:30`. Die Zeitzone des Servers spielt nie eine Rolle.

### 7. Strenge Parser, keine stillen Umdeutungen

- Beträge: `1.234,56`, `1.234` (= 1.234,00 €), `12,5 €`, `-3,20 EUR`.
  Falsch gesetzte Tausenderpunkte wie `12.34` werden abgelehnt.
- Daten: nur `JJJJ-MM-TT`. Unmögliche Daten wie `2023-02-29` werden
  abgelehnt, statt in den Folgemonat zu rutschen.
- Dauern: ISO 8601 mit `Y`, `M`, `W`, `D`, etwa `P1M`, `P1Y`, `P2W`. Eine Dauer
  ohne Länge (`P`, `P0D`) ist kein Abrechnungszeitraum und wird abgelehnt.

### 8. Rabatte mit Obergrenze pro Rechnung

Ein Prozentrabatt wirkt auf die Summe der positiven Positionen und wird
kaufmännisch gerundet. Die Obergrenze `maxCent` gilt für die ganze Rechnung,
egal wie viele Positionen sie hat. Ein Rabatt drückt eine Rechnung nie unter
null.

### 9. Guthaben wird gegen den Bruttobetrag verrechnet

Guthaben mindert den Zahlbetrag bis auf 0,00 €. Was übrig bleibt, steht für die
nächste Rechnung bereit. Ergibt eine Rechnung einen negativen Betrag, etwa nach
einem Downgrade, wird dieser Betrag Guthaben.

### 10. Rechnungsläufe dürfen wiederholt werden

Startet ein Lauf nach einem Absturz neu, entsteht für jeden Kunden und
Zeitraum höchstens eine Rechnung. Ein zweiter Aufruf liefert die bereits
erstellte Rechnung zurück. Guthaben wird nur einmal verbraucht, und die Rechnungsnummern
bleiben lückenlos fortlaufend (`RE-2024-00001`, `RE-2024-00002`, …).
