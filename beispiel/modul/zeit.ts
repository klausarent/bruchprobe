/**
 * Kalendertage, Abrechnungszeiträume und Zeitzonen.
 *
 * Ein Abrechnungszeitraum besteht aus ganzen Kalendertagen und ist halboffen:
 * [start, ende). Ein Monat ab 2024-04-01 endet also am 2024-05-01, der
 * 1. Mai gehört bereits zum nächsten Zeitraum.
 *
 * Intern rechnen wir mit Tagnummern (Tage seit 1970-01-01 in UTC). Damit
 * spielen Sommerzeit und die Zeitzone des Servers keine Rolle.
 */

export interface Datum {
  readonly jahr: number;
  /** 1 bis 12 */
  readonly monat: number;
  readonly tag: number;
}

export interface Dauer {
  readonly monate: number;
  readonly tage: number;
}

const MS_PRO_TAG = 86_400_000;
const MONATSLAENGEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function istSchaltjahr(jahr: number): boolean {
  // Gregorianischer Kalender: jedes vierte Jahr, volle Jahrhunderte ausgenommen.
  return jahr % 4 === 0 && jahr % 100 !== 0;
}

export function tageImMonat(jahr: number, monat: number): number {
  if (!Number.isInteger(monat) || monat < 1 || monat > 12) {
    throw new RangeError(`Monat muss zwischen 1 und 12 liegen, war ${monat}`);
  }
  return monat === 2 && istSchaltjahr(jahr) ? 29 : MONATSLAENGEN[monat - 1];
}

const DATUM_MUSTER = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Liest ein Kalenderdatum im Format JJJJ-MM-TT. Unmögliche Daten wie
 * 2023-02-29 oder 2024-04-31 werden abgelehnt statt still in den Folgemonat
 * zu rutschen, wie es `new Date()` täte.
 */
export function parseDatum(text: string): Datum {
  const treffer = DATUM_MUSTER.exec(text);
  if (!treffer) {
    throw new SyntaxError(`Datum muss im Format JJJJ-MM-TT vorliegen: "${text}"`);
  }
  const jahr = Number(treffer[1]);
  const monat = Number(treffer[2]);
  const tag = Number(treffer[3]);
  // Date.UTC deutet Jahre unter 100 als 19xx, daher die Untergrenze.
  if (jahr < 1900 || monat < 1 || monat > 12 || tag < 1 || tag > tageImMonat(jahr, monat)) {
    throw new RangeError(`Ungültiges Datum: ${text}`);
  }
  return { jahr, monat, tag };
}

export function formatiereDatum(d: Datum): string {
  const zweistellig = (n: number) => String(n).padStart(2, "0");
  return `${String(d.jahr).padStart(4, "0")}-${zweistellig(d.monat)}-${zweistellig(d.tag)}`;
}

export function tagNummer(d: Datum): number {
  return Date.UTC(d.jahr, d.monat - 1, d.tag) / MS_PRO_TAG;
}

export function ausTagNummer(nummer: number): Datum {
  const d = new Date(nummer * MS_PRO_TAG);
  return { jahr: d.getUTCFullYear(), monat: d.getUTCMonth() + 1, tag: d.getUTCDate() };
}

/** Anzahl Tage von a bis b, ohne b selbst. Negativ, wenn b vor a liegt. */
export function tageZwischen(a: Datum, b: Datum): number {
  return tagNummer(b) - tagNummer(a);
}

const DAUER_MUSTER = /^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?$/;

/**
 * Liest eine ISO-8601-Dauer wie P1M, P1Y, P2W oder P1Y2M10D. Zeitanteile (PT…)
 * sind für Abrechnungszeiträume bedeutungslos und werden abgelehnt. Jahre
 * zählen als 12 Monate, Wochen als 7 Tage. Leere Dauern schließt das Muster
 * aus, weil es mit "P" beginnen und mit einer Einheit enden muss.
 */
export function parseDauer(text: string): Dauer {
  const treffer = DAUER_MUSTER.exec(text);
  if (!treffer) {
    throw new SyntaxError(`Ungültige ISO-8601-Dauer: "${text}"`);
  }
  const [, jahre = "0", monate = "0", wochen = "0", tage = "0"] = treffer;
  const dauer = {
    monate: Number(jahre) * 12 + Number(monate),
    tage: Number(wochen) * 7 + Number(tage),
  };
  if (dauer.monate > 1200 || dauer.tage > 36_600) {
    throw new RangeError(`Dauer ist unplausibel lang: "${text}"`);
  }
  return dauer;
}

/**
 * Addiert eine Dauer zu einem Datum: erst die Monate, dann die Tage, wie es
 * ISO 8601 vorsieht. Gibt es den Starttag im Zielmonat nicht, landen wir auf
 * dessen letztem Tag. So bleibt ein Monatsende ein Monatsende:
 * 2024-01-31 + P1M = 2024-02-29, 2024-03-31 + P1M = 2024-04-30.
 */
export function addiereDauer(start: Datum, dauer: Dauer): Datum {
  const monatsIndex = start.monat - 1 + dauer.monate;
  const jahr = start.jahr + Math.floor(monatsIndex / 12);
  const monat = (monatsIndex % 12) + 1;
  const tag = Math.min(start.tag, tageImMonat(start.jahr, monat));
  return ausTagNummer(tagNummer({ jahr, monat, tag }) + dauer.tage);
}

const ZONE_MUSTER = /^([+-]\d{2}):(\d{2})$/;

/**
 * Versatz einer Zeitzone zu UTC in Minuten: "+05:30" -> 330, "-03:30" -> -210,
 * "Z" -> 0. Kunden geben ihre Zone als festen Versatz an; Zonennamen wie
 * "Europe/Berlin" lösen wir hier bewusst nicht auf, das ist Sache der
 * Kundenverwaltung.
 */
export function parseZeitzone(text: string): number {
  if (text === "Z" || text === "UTC") return 0;
  const treffer = ZONE_MUSTER.exec(text);
  if (!treffer) {
    throw new SyntaxError(`Zeitzone muss "Z" oder ±hh:mm sein: "${text}"`);
  }
  const stunden = Number.parseInt(treffer[1], 10);
  const minuten = Number.parseInt(treffer[2], 10);
  if (Math.abs(stunden) > 14 || minuten > 59) {
    throw new RangeError(`Zeitzone außerhalb des gültigen Bereichs: "${text}"`);
  }
  return stunden * 60 + minuten;
}

const ZEITPUNKT_MUSTER =
  /^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

/**
 * Welcher Kalendertag ist ein Zeitpunkt für einen Kunden in der Zone `zone`?
 * Der Zeitpunkt muss einen eigenen Versatz tragen ("…Z" oder "…+01:00"):
 * Ohne ihn würde Date.parse in der Zeitzone des Servers deuten, und dieselbe
 * Eingabe ergäbe je nach Maschine einen anderen Tag.
 */
export function lokalesDatum(zeitpunkt: string, zone: string): Datum {
  const treffer = ZEITPUNKT_MUSTER.exec(zeitpunkt);
  if (!treffer) {
    throw new SyntaxError(`Zeitpunkt braucht Datum, Uhrzeit und Versatz: "${zeitpunkt}"`);
  }
  parseDatum(treffer[1]);
  const ms = Date.parse(zeitpunkt);
  if (Number.isNaN(ms)) {
    throw new RangeError(`Ungültiger Zeitpunkt: "${zeitpunkt}"`);
  }
  const versatzMs = parseZeitzone(zone) * 60_000;
  return ausTagNummer(Math.floor((ms + versatzMs) / MS_PRO_TAG));
}
