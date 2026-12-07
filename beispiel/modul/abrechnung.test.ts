import assert from "node:assert/strict";
import { test } from "node:test";

import { anteiligeUmstellung, berechneRabatt, Rechnungslauf, type Tarif } from "./abrechnung.ts";
import { berechneSteuer, formatiereBetrag, parseBetrag } from "./geld.ts";
import { addiereDauer, formatiereDatum, parseDatum, parseDauer } from "./zeit.ts";

const basis: Tarif = { id: "basis", name: "Basis", preisNetto: 1000, periode: "P1M" };
const pro: Tarif = { id: "pro", name: "Pro", preisNetto: 2000, periode: "P1M" };

test("Beträge werden in deutscher Schreibweise gelesen und ausgegeben", () => {
  assert.equal(parseBetrag("1.234,56"), 123456);
  assert.equal(parseBetrag("12,5 €"), 1250);
  assert.equal(parseBetrag("-3,20 EUR"), -320);
  assert.equal(parseBetrag("0,29"), 29);
  assert.throws(() => parseBetrag("12.34"), SyntaxError);
  assert.equal(formatiereBetrag(-123456), "-1.234,56 €");
});

test("Steuer wird kaufmännisch auf ganze Cent gerundet", () => {
  assert.equal(berechneSteuer(1000, 19), 190);
  assert.equal(berechneSteuer(50, 19), 10);
  assert.equal(berechneSteuer(150, 7), 11);
});

test("Monatsenden bleiben Monatsenden, unmögliche Daten werden abgelehnt", () => {
  const plus = (start: string, dauer: string) =>
    formatiereDatum(addiereDauer(parseDatum(start), parseDauer(dauer)));
  assert.equal(plus("2024-01-31", "P1M"), "2024-02-29");
  assert.equal(plus("2024-03-31", "P1M"), "2024-04-30");
  assert.equal(plus("2024-01-15", "P2W"), "2024-01-29");
  assert.throws(() => parseDatum("2023-02-29"), RangeError);
  assert.throws(() => parseDauer("PT1H"), SyntaxError);
});

test("Tarifwechsel wird tagesgenau in der Zeitzone des Kunden berechnet", () => {
  // 23:30 UTC am 15. April ist in +02:00 bereits der 16. April:
  // 15 von 30 Tagen entfallen auf den neuen Tarif.
  const positionen = anteiligeUmstellung({
    alterTarif: basis,
    neuerTarif: pro,
    periodeStart: "2024-04-01",
    zeitpunkt: "2024-04-15T23:30:00Z",
    zeitzone: "+02:00",
  });
  assert.deepEqual(
    positionen.map((p) => p.netto),
    [-500, 1000],
  );
});

test("Rabatt mit Obergrenze", () => {
  const position = { text: "Pro", netto: 2000 };
  assert.equal(berechneRabatt([position], { prozent: 50, maxCent: 500 }), 500);
  assert.equal(berechneRabatt([position], { prozent: 10 }), 200);
});

test("Wiederholter Rechnungslauf bucht nichts doppelt", () => {
  const lauf = new Rechnungslauf("RE-2024");
  lauf.gutschreiben("k1", 500);
  const auftrag = { kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" };

  const erste = lauf.abrechnen(auftrag);
  const zweite = lauf.abrechnen(auftrag);

  assert.equal(zweite, erste);
  assert.equal(erste.nummer, "RE-2024-00001");
  assert.equal(erste.brutto, 1190);
  assert.equal(erste.zahlbetrag, 690);
  assert.equal(lauf.guthabenVon("k1"), 0);
  assert.equal(lauf.alleRechnungen().length, 1);
});
