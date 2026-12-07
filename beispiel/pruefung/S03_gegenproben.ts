// Gegenproben: gezielte Eingaben an den Zusagen, die nach der Suche halten sollen.
import { anteiligeUmstellung, berechneRabatt, Rechnungslauf, type Tarif } from "../modul/abrechnung.ts";
import { berechneSteuer, formatiereBetrag, parseBetrag } from "../modul/geld.ts";
import { lokalesDatum, parseDatum, parseDauer } from "../modul/zeit.ts";
import { ende, pruefe } from "./_hilfe.ts";
import { basis, pro, readmeBeispiel } from "./_readme.ts";

// Zusage 6: Server-Zeitzone spielt keine Rolle (TZ zur Laufzeit umschalten, wirkt in Node sofort)
const tzErgebnisse = new Set<string>();
for (const tz of ["UTC", "Europe/Berlin", "Pacific/Kiritimati", "Pacific/Pago_Pago", "America/St_Johns", "Asia/Kathmandu", "Australia/Lord_Howe"]) {
  process.env.TZ = tz;
  const r = readmeBeispiel();
  const d = lokalesDatum("2024-03-31T00:30:00+01:00", "+02:00");
  tzErgebnisse.add(`${new Date(0).getTimezoneOffset() === 0 ? "" : ""}${r.rechnung.zahlbetrag}|${r.rechnung.periodeEnde}|${d.jahr}-${d.monat}-${d.tag}`);
}
process.env.TZ = "UTC";
pruefe("README-Beispiel + lokalesDatum unter 7 Server-Zeitzonen: Anzahl verschiedener Ergebnisse", 1, () => tzErgebnisse.size);
pruefe("Zeitpunkt ohne Versatz wird abgelehnt", "SyntaxError", () => lokalesDatum("2024-04-15T23:30:00", "+02:00"));
pruefe("Zweiter Weg: Zeitpunkt 2024-04-16T01:30+02:00 (= 15.04. 23:30Z) in +02:00", { jahr: 2024, monat: 4, tag: 16 }, () => lokalesDatum("2024-04-16T01:30:00+02:00", "+02:00"));

// Zusage 3: Steuer einmal auf die Summe
const fuenfzig: Tarif = { id: "t", name: "T", preisNetto: 50, periode: "P1M" };
pruefe("Rechnung 50 + 50 Cent, 19 %: Steuer auf 100 = 19 (pro Position wären es 20)", 19, () =>
  new Rechnungslauf("RE").abrechnen({ kundeId: "k", tarif: fuenfzig, periodeStart: "2024-05-01", zusatzPositionen: [{ text: "z", netto: 50 }] }).steuer);
pruefe("berechneSteuer(50, 19) (README)", 10, () => berechneSteuer(50, 19));

// Zusage 4: Tagesgenaue Anteile nach echter Periodenlänge, Wechseltag gehört zum neuen Tarif
const anteil = (start: string, z: string, t1: Tarif = basis, t2: Tarif = pro) => anteiligeUmstellung({ alterTarif: t1, neuerTarif: t2, periodeStart: start, zeitpunkt: z, zeitzone: "Z" })[1].text;
pruefe("Februar 2024, Wechsel 2024-02-15", "Pro, 15/29 Tage", () => anteil("2024-02-01", "2024-02-15T12:00:00Z"));
pruefe("März 2024, Wechsel 2024-03-15", "Pro, 17/31 Tage", () => anteil("2024-03-01", "2024-03-15T12:00:00Z"));
pruefe("Februar 2023, Wechsel 2023-02-15", "Pro, 14/28 Tage", () => anteil("2023-02-01", "2023-02-15T12:00:00Z"));
const j1: Tarif = { id: "j1", name: "J1", preisNetto: 10000, periode: "P1Y" };
const j2: Tarif = { id: "j2", name: "J2", preisNetto: 20000, periode: "P1Y" };
pruefe("Jahrestarif 2024 (366 Tage), Wechsel 2024-12-31", "J2, 1/366 Tage", () => anteil("2024-01-01", "2024-12-31T12:00:00Z", j1, j2));
pruefe("Jahrestarif 2025 (365 Tage), Wechsel 2025-01-01", "J2, 365/365 Tage", () => anteil("2025-01-01", "2025-01-01T00:00:00Z", j1, j2));
pruefe("Wechsel am letzten Tag 2024-04-30", "Pro, 1/30 Tage", () => anteil("2024-04-01", "2024-04-30T23:59:59.999Z"));

// Zusage 7: Strenge Parser (Daten/Beträge), Nachbarn der Beispiele
pruefe('parseDatum("2023-02-29")', "RangeError", () => parseDatum("2023-02-29"));
pruefe('parseDatum("2024-04-31")', "RangeError", () => parseDatum("2024-04-31"));
pruefe('parseDatum("2024-4-01")', "SyntaxError", () => parseDatum("2024-4-01"));
pruefe('parseDatum("2024-04-01\n")', "SyntaxError", () => parseDatum("2024-04-01\n"));
pruefe('parseDatum("2024-04-01T00:00")', "SyntaxError", () => parseDatum("2024-04-01T00:00"));
pruefe('parseBetrag("12.34")', "SyntaxError", () => parseBetrag("12.34"));
pruefe('parseBetrag("12,345")', "SyntaxError", () => parseBetrag("12,345"));
pruefe('parseBetrag("1,234.56")', "SyntaxError", () => parseBetrag("1,234.56"));
pruefe('parseBetrag("0,29")', 29, () => parseBetrag("0,29"));
pruefe('parseBetrag("999.999.999,99")', 99999999999, () => parseBetrag("999.999.999,99"));
pruefe('formatiereBetrag(5)', "0,05 €", () => formatiereBetrag(5));
pruefe('parseDauer("P2W")', { monate: 0, tage: 14 }, () => parseDauer("P2W"));
pruefe('parseDauer("P1MT")', "SyntaxError", () => parseDauer("P1MT"));
pruefe('parseDauer("p1m")', "SyntaxError", () => parseDauer("p1m"));

// Zusage 8: nie unter null
const pos = (n: number) => ({ text: "x", netto: n });
pruefe("Rabatt 50 % auf [2000, -1999]: höchstens Summe 1", 1, () => berechneRabatt([pos(2000), pos(-1999)], { prozent: 50 }));
pruefe("Rabatt 100 % auf [2000, -2500]", 0, () => berechneRabatt([pos(2000), pos(-2500)], { prozent: 100 }));
pruefe("Rabatt 100,0001 %", "RangeError", () => berechneRabatt([pos(1)], { prozent: 100.0001 }));
pruefe("Rabatt NaN %", "RangeError", () => berechneRabatt([pos(1)], { prozent: NaN }));

// Zusage 9: negativer Betrag wird Guthaben
pruefe("Downgrade-Rechnung brutto -1190 -> Guthaben 1190, Zahlbetrag 0", "1190|0", () => {
  const l = new Rechnungslauf("RE");
  const r = l.abrechnen({ kundeId: "k", tarif: basis, periodeStart: "2024-05-01", zusatzPositionen: [pos(-2000)] });
  return `${l.guthabenVon("k")}|${r.zahlbetrag}`;
});

// Zusage 10: Guthaben nur einmal, auch wenn zwischen den Aufrufen neues Guthaben kommt
pruefe("Wiederholung nach neuer Gutschrift verbraucht nichts", 700, () => {
  const l = new Rechnungslauf("RE");
  l.gutschreiben("k", 500);
  const a = { kundeId: "k", tarif: basis, periodeStart: "2024-04-01" };
  l.abrechnen(a);
  l.gutschreiben("k", 700);
  l.abrechnen(a);
  return l.guthabenVon("k");
});
// abrechnung.ts:168-170: ungültiger Auftrag fällt auch bei Wiederholung auf
pruefe("Wiederholung mit inzwischen ungültigem Tarifpreis 10.5", "RangeError", () => {
  const l = new Rechnungslauf("RE");
  const t: Tarif = { id: "t", name: "T", preisNetto: 1000, periode: "P1M" };
  l.abrechnen({ kundeId: "k", tarif: t, periodeStart: "2024-04-01" });
  return l.abrechnen({ kundeId: "k", tarif: { ...t, preisNetto: 10.5 }, periodeStart: "2024-04-01" });
});
ende();
