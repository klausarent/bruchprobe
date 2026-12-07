// Tabelle B: Kipp-Werte per Halbierung. Vor jedem Lauf steht die Erwartung laut Zusage.
import { anteiligeUmstellung, berechneRabatt, Rechnungslauf } from "../modul/abrechnung.ts";
import { berechneSteuer, parseBetrag, rundeKaufmaennisch } from "../modul/geld.ts";
import { istSchaltjahr, lokalesDatum, parseDatum, parseDauer, parseZeitzone } from "../modul/zeit.ts";
import { basis, pro, readmeBeispiel } from "./_readme.ts";

const ok = (f: () => unknown) => { try { f(); return true; } catch { return false; } };
const iso = (ms: number) => new Date(ms).toISOString();
/** Kleinstes x in (lo, hi], für das pred(x) === pred(hi), vorausgesetzt pred(lo) !== pred(hi). */
function halbiere(lo: number, hi: number, pred: (x: number) => unknown): number {
  const ziel = JSON.stringify(pred(hi));
  if (JSON.stringify(pred(lo)) === ziel) return NaN;
  while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (JSON.stringify(pred(m)) === ziel) hi = m; else lo = m; }
  return hi;
}
// Halbierung über die Bitmuster positiver Doubles (monoton geordnet)
const dv = new DataView(new ArrayBuffer(8));
const bits = (x: number) => { dv.setFloat64(0, x); return dv.getBigInt64(0); };
const vonBits = (b: bigint) => { dv.setBigInt64(0, b); return dv.getFloat64(0); };
function halbiereDouble(lo: number, hi: number, pred: (x: number) => unknown): number {
  let a = bits(lo), b = bits(hi); const ziel = JSON.stringify(pred(hi));
  while (b - a > 1n) { const m = (a + b) / 2n; if (JSON.stringify(pred(vonBits(m))) === ziel) b = m; else a = m; }
  return vonBits(b);
}
const zeile = (titel: string, erwartung: string, gemessen: string) =>
  console.log(`\n## ${titel}\n   Erwartung laut Zusage: ${erwartung}\n   Gemessen:              ${gemessen}`);

// K1 Rundung
zeile("K1a rundeKaufmaennisch 2 -> 3", "kippt bei genau 2,5 (2,5 -> 3)",
  `kleinster Wert mit 3: ${halbiereDouble(2, 3, rundeKaufmaennisch)}; Nachbar darunter ${vonBits(bits(2.5) - 1n)} -> ${rundeKaufmaennisch(vonBits(bits(2.5) - 1n))}`);
zeile("K1b rundeKaufmaennisch -2 -> -3 (Betrag wächst)", "kippt bei genau -2,5 (-2,5 -> -3)",
  `kleinster Betrag mit -3: ${-halbiereDouble(2, 3, (x) => rundeKaufmaennisch(-x))}; -2,5 -> ${rundeKaufmaennisch(-2.5)}, Nachbar -${vonBits(bits(2.5) + 1n)} -> ${rundeKaufmaennisch(-vonBits(bits(2.5) + 1n))}`);

// K2 Steuer 19 %
zeile("K2a Steuer 19 %: 0 -> 1 Cent", "netto 3 (0,57 Cent), netto 2 bleibt 0", `netto ${halbiere(0, 100, (n) => berechneSteuer(n, 19) >= 1)}`);
zeile("K2b Steuer 19 %: 9 -> 10 Cent (README 0,50 € -> 0,10 €)", "netto 50 (9,5 -> 10); 49 -> 9", `netto ${halbiere(0, 100, (n) => berechneSteuer(n, 19) >= 10)}; 49 -> ${berechneSteuer(49, 19)}, 51 -> ${berechneSteuer(51, 19)}`);
zeile("K2c Steuer 19 % negativ: -9 -> -10 Cent", "netto -50 (Spiegelbild von K2b)", `netto -${halbiere(0, 100, (n) => berechneSteuer(-n, 19) <= -10)}; -50 -> ${berechneSteuer(-50, 19)}`);

// K3 Kalendertag des Kunden
const tagKipp = (zone: string) => iso(halbiere(Date.parse("2024-04-15T08:00:00Z"), Date.parse("2024-04-16T12:00:00Z"), (ms) => lokalesDatum(iso(ms), zone).tag >= 16));
for (const [zone, erw] of [["Z", "2024-04-16T00:00:00.000Z"], ["+02:00", "2024-04-15T22:00:00.000Z (README-Beispiel 23:30Z liegt 1,5 h dahinter)"], ["+05:30", "2024-04-15T18:30:00.000Z"], ["+14:00", "2024-04-15T10:00:00.000Z"], ["-00:30", "2024-04-16T00:30:00.000Z"], ["-03:30", "2024-04-16T03:30:00.000Z"]]) {
  zeile(`K3 Tageswechsel 15.->16.04. in Zone ${zone}`, erw, tagKipp(zone));
}

// K4 Wechsel innerhalb/außerhalb des Zeitraums
const umst = (ms: number, zone: string) => ok(() => anteiligeUmstellung({ alterTarif: basis, neuerTarif: pro, periodeStart: "2024-04-01", zeitpunkt: iso(ms), zeitzone: zone }));
zeile("K4a Umstellung: Ende des Zeitraums, Zone +02:00", "ab 2024-04-30T22:00:00.000Z Fehler (lokal 1. Mai), davor erlaubt",
  iso(halbiere(Date.parse("2024-04-30T12:00:00Z"), Date.parse("2024-05-01T12:00:00Z"), (ms) => umst(ms, "+02:00"))));
zeile("K4b Umstellung: Beginn des Zeitraums, Zone +02:00", "ab 2024-03-31T22:00:00.000Z erlaubt (lokal 1. April)",
  iso(halbiere(Date.parse("2024-03-31T12:00:00Z"), Date.parse("2024-04-01T12:00:00Z"), (ms) => umst(ms, "+02:00"))));
zeile("K4c Umstellung: Ende des Zeitraums, Zone -03:30", "ab 2024-05-01T03:30:00.000Z Fehler",
  iso(halbiere(Date.parse("2024-04-30T12:00:00Z"), Date.parse("2024-05-01T12:00:00Z"), (ms) => umst(ms, "-03:30"))));

// K5 Rabatt
const pos = (n: number) => ({ text: "x", netto: n });
zeile("K5a Rabatt 50 %, max 500, eine Position: Deckel greift", "netto 999 (499,5 -> 500), danach konstant 500", `netto ${halbiere(0, 5000, (n) => berechneRabatt([pos(n)], { prozent: 50, maxCent: 500 }) >= 500)}`);
zeile("K5b Rabatt 50 %, max 500, zwei gleiche Positionen: Rabatt > 500", "nie (Deckel für die ganze Rechnung)", `je Position netto ${halbiere(0, 5000, (n) => berechneRabatt([pos(n), pos(n)], { prozent: 50, maxCent: 500 }) > 500)} (Rabatt dort ${berechneRabatt([pos(501), pos(501)], { prozent: 50, maxCent: 500 })})`);
zeile("K5c Rabatt 10 %: 0 -> 1 Cent", "netto 5 (0,5 -> 1)", `netto ${halbiere(0, 100, (n) => berechneRabatt([pos(n)], { prozent: 10 }) >= 1)}`);
zeile("K5d Rabatt 29 %: 14 -> 15 Cent", "netto 50 (14,5 -> 15)", `netto ${halbiere(0, 100, (n) => berechneRabatt([pos(n)], { prozent: 29 }) >= 15)}`);
zeile("K5e Rabatt 10 % auf [2000, -x]: Rabatt wird gekappt (nie unter null)", "x = 1801 (Summe 199 < Rabatt 200)", `x = ${halbiere(0, 2000, (x) => berechneRabatt([pos(2000), pos(-x)], { prozent: 10 }) < 200)}; bei x=2000: ${berechneRabatt([pos(2000), pos(-2000)], { prozent: 10 })}`);

// K6 Guthaben
zeile("K6a README-Beispiel: Guthaben, ab dem Zahlbetrag 0 ist", "Guthaben 2618 (= brutto)", (() => { const g = halbiere(0, 10000, (x) => readmeBeispiel(x).rechnung.zahlbetrag === 0); return Number.isNaN(g) ? `nie im Bereich 0..10000; Zahlbetrag bei 10000: ${readmeBeispiel(10000).rechnung.zahlbetrag}` : `Guthaben ${g}`; })());
zeile("K6b README-Beispiel: Guthaben, ab dem der Zahlbetrag nicht mehr sinkt", "2618", `${halbiere(0, 10000, (x) => readmeBeispiel(x).rechnung.zahlbetrag === readmeBeispiel(10000).rechnung.zahlbetrag)}`);
const neg = (x: number) => { const l = new Rechnungslauf("RE"); l.abrechnen({ kundeId: "k", tarif: basis, periodeStart: "2024-05-01", zusatzPositionen: [pos(-x)] }); return l.guthabenVon("k") > 0; };
zeile("K6c Negative Rechnung wird Guthaben: Gutschriftzeile -x auf Basis 1000", "x = 1001 (netto -1)", `x = ${halbiere(0, 5000, neg)}`);

// K7 Idempotenz: was zählt als dieselbe Abrechnung?
const zweiAufrufe = (a: object, b: object) => { const l = new Rechnungslauf("RE"); return l.abrechnen(a as any) === l.abrechnen(b as any) ? "dieselbe Rechnung" : "neue Rechnung"; };
const a0 = { kundeId: "k1", tarif: basis, periodeStart: "2024-04-01" };
zeile("K7 Idempotenz-Schlüssel, je eine Größe geändert", "gleicher Kunde + gleicher Zeitraum -> dieselbe Rechnung",
  [
    `identisch: ${zweiAufrufe(a0, a0)}`,
    `Rabatt neu: ${zweiAufrufe(a0, { ...a0, rabatt: { prozent: 50 } })}`,
    `Tarif-ID neu (pro): ${zweiAufrufe(a0, { ...a0, tarif: pro })}`,
    `Kunden-ID "k1 ": ${zweiAufrufe(a0, { ...a0, kundeId: "k1 " })}`,
    `Start +1 Tag (überlappend): ${zweiAufrufe(a0, { ...a0, periodeStart: "2024-04-02" })}`,
  ].join("; "));

// K8 Parser
zeile("K8a istSchaltjahr", "1900 nein, 2000 ja, 2004 ja, 2100 nein, 2400 ja", [1900, 2000, 2004, 2100, 2400].map((j) => `${j} ${istSchaltjahr(j) ? "ja" : "nein"}`).join(", "));
zeile("K8b parseDatum Jahresgrenze unten", "nicht dokumentiert (README: nur Format)", `kleinstes erlaubtes Jahr ${halbiere(1000, 2024, (j) => ok(() => parseDatum(`${j}-01-01`)))}`);
zeile("K8c parseDauer leer/lang", "P, P0D abgelehnt; obere Grenze nicht dokumentiert",
  `P ${ok(() => parseDauer("P")) ? "angenommen" : "abgelehnt"}, P0D ${ok(() => parseDauer("P0D")) ? "angenommen" : "abgelehnt"}, P1D angenommen=${ok(() => parseDauer("P1D"))}; Monate: größtes erlaubtes ${halbiere(1, 5000, (m) => !ok(() => parseDauer(`P${m}M`))) - 1}, Tage: größtes erlaubtes ${halbiere(1, 100000, (d) => !ok(() => parseDauer(`P${d}D`))) - 1}`);
zeile("K8d parseZeitzone Grenzen", "±14:00 erlaubt (reale Spanne -12:00..+14:00), Minuten 0..59",
  `größte erlaubte Stunde ${halbiere(0, 99, (h) => !ok(() => parseZeitzone(`+${String(h).padStart(2, "0")}:00`))) - 1}; +14:59 ${ok(() => parseZeitzone("+14:59")) ? "angenommen" : "abgelehnt"}; -14:00 ${ok(() => parseZeitzone("-14:00")) ? "angenommen" : "abgelehnt"}; Minuten +01:59 ${ok(() => parseZeitzone("+01:59"))}, +01:60 ${ok(() => parseZeitzone("+01:60"))}`);
zeile("K8e parseBetrag Nachbarn von README/Test", "\"12.34\" abgelehnt, \"1.234\" = 123400, \"12,34\" = 1234",
  ["12.34", "12.345", "1.234", "1.2345", "12,34", "12,345", "-0,01", "0,01"].map((s) => { try { return `"${s}" -> ${parseBetrag(s)}`; } catch (e: any) { return `"${s}" -> ${e.constructor.name}`; } }).join("; "));
zeile("K8f lokalesDatum Uhrzeit-Grenzen", "23:59:59.999 gleicher Tag; 24:00 nicht dokumentiert",
  ["2024-04-15T23:59:59.999Z", "2024-04-15T24:00:00Z", "2024-04-15T24:00:01Z", "2024-04-15T23:59:60Z"].map((z) => { try { const d = lokalesDatum(z, "Z"); return `${z} -> ${d.tag}.`; } catch (e: any) { return `${z} -> ${e.constructor.name}`; } }).join("; "));
