/**
 * Rechnungen: anteilige Tarifwechsel, Rabatte, Guthaben und wiederholbare
 * Rechnungsläufe.
 */

import { type Cent, berechneSteuer, pruefeCent, rundeKaufmaennisch } from "./geld.ts";
import { addiereDauer, formatiereDatum, lokalesDatum, parseDatum, parseDauer, tageZwischen } from "./zeit.ts";

export interface Tarif {
  readonly id: string;
  readonly name: string;
  /** Nettopreis pro Abrechnungszeitraum */
  readonly preisNetto: Cent;
  /** ISO-8601-Dauer des Abrechnungszeitraums, z. B. "P1M" oder "P1Y" */
  readonly periode: string;
}

export interface Position {
  readonly text: string;
  readonly netto: Cent;
}

export interface Rabatt {
  /** 0 bis 100 */
  readonly prozent: number;
  /** Höchstbetrag des Rabatts für die ganze Rechnung */
  readonly maxCent?: Cent;
}

export interface Umstellung {
  readonly alterTarif: Tarif;
  readonly neuerTarif: Tarif;
  /** Beginn des laufenden Abrechnungszeitraums, JJJJ-MM-TT */
  readonly periodeStart: string;
  /** Zeitpunkt des Wechsels mit Versatz, z. B. "2024-04-15T23:30:00Z" */
  readonly zeitpunkt: string;
  /** Zeitzone des Kunden als Versatz, z. B. "+02:00" */
  readonly zeitzone: string;
}

/**
 * Tarifwechsel mitten im Zeitraum. Ergebnis sind zwei Positionen: eine
 * Gutschrift für die nicht mehr genutzten Tage des alten Tarifs und die
 * Nachberechnung derselben Tage zum neuen Tarif.
 *
 * Maßgeblich ist der Kalendertag des Wechsels in der Zeitzone des Kunden, und
 * dieser Tag zählt bereits zum neuen Tarif. Der Tagessatz ergibt sich aus der
 * tatsächlichen Länge des Zeitraums (28 bis 31 Tage bei P1M), nicht aus
 * pauschal 30 Tagen.
 */
export function anteiligeUmstellung(u: Umstellung): Position[] {
  if (u.alterTarif.periode !== u.neuerTarif.periode) {
    throw new RangeError("Alter und neuer Tarif müssen denselben Abrechnungsrhythmus haben");
  }
  pruefeCent(u.alterTarif.preisNetto, "Preis alter Tarif");
  pruefeCent(u.neuerTarif.preisNetto, "Preis neuer Tarif");

  const start = parseDatum(u.periodeStart);
  const ende = addiereDauer(start, parseDauer(u.alterTarif.periode));
  const wechsel = lokalesDatum(u.zeitpunkt, u.zeitzone);

  const tageGesamt = tageZwischen(start, ende);
  const tageRest = tageZwischen(wechsel, ende);
  if (tageRest <= 0 || tageRest > tageGesamt) {
    throw new RangeError(
      `Wechsel am ${formatiereDatum(wechsel)} liegt außerhalb des Zeitraums ` +
        `${formatiereDatum(start)} bis ${formatiereDatum(ende)}`,
    );
  }

  const anteil = `${tageRest}/${tageGesamt} Tage`;
  return [
    {
      text: `Gutschrift ${u.alterTarif.name}, ${anteil}`,
      netto: rundeKaufmaennisch((-u.alterTarif.preisNetto * tageRest) / tageGesamt),
    },
    {
      text: `${u.neuerTarif.name}, ${anteil}`,
      netto: rundeKaufmaennisch((u.neuerTarif.preisNetto * tageRest) / tageGesamt),
    },
  ];
}

/**
 * Prozentrabatt auf die positiven Positionen einer Rechnung. Gutschriftzeilen
 * bleiben unrabattiert, sonst würde der Rabatt die Gutschrift schmälern.
 * `maxCent` deckelt den Rabatt der ganzen Rechnung, und ein Rabatt drückt die
 * Rechnung nie unter null.
 */
export function berechneRabatt(positionen: readonly Position[], rabatt: Rabatt): Cent {
  if (!(rabatt.prozent >= 0 && rabatt.prozent <= 100)) {
    throw new RangeError(`Rabatt muss zwischen 0 und 100 Prozent liegen, war ${rabatt.prozent}`);
  }
  const grenze = rabatt.maxCent === undefined ? Infinity : pruefeCent(rabatt.maxCent, "maxCent");
  if (grenze < 0) throw new RangeError("maxCent darf nicht negativ sein");

  let summe = 0;
  for (const position of positionen) {
    if (position.netto <= 0) continue;
    const anteil = position.netto * (rabatt.prozent / 100);
    summe += Math.min(rundeKaufmaennisch(anteil), grenze);
  }
  const rechnungsSumme = positionen.reduce((s, p) => s + p.netto, 0);
  return Math.min(summe, Math.max(rechnungsSumme, 0));
}

export interface Auftrag {
  readonly kundeId: string;
  readonly tarif: Tarif;
  /** Beginn des abzurechnenden Zeitraums, JJJJ-MM-TT */
  readonly periodeStart: string;
  readonly zusatzPositionen?: readonly Position[];
  readonly rabatt?: Rabatt;
}

export interface Rechnung {
  readonly nummer: string;
  readonly kundeId: string;
  readonly periodeStart: string;
  /** Erster Tag nach dem Zeitraum (halboffen) */
  readonly periodeEnde: string;
  readonly positionen: readonly Position[];
  readonly rabatt: Cent;
  readonly netto: Cent;
  readonly steuer: Cent;
  readonly brutto: Cent;
  readonly guthabenVerrechnet: Cent;
  readonly zahlbetrag: Cent;
}

/**
 * Rechnungsläufe mit Gedächtnis. Ein Lauf darf beliebig oft wiederholt werden,
 * etwa nach einem Absturz: Für jeden Kunden und Zeitraum entsteht höchstens
 * eine Rechnung, Guthaben wird nur einmal verbraucht, und die Rechnungsnummern
 * bleiben lückenlos fortlaufend.
 */
export class Rechnungslauf {
  private letzteNummer = 0;
  private readonly rechnungen = new Map<string, Rechnung>();
  private readonly guthaben = new Map<string, Cent>();

  private readonly nummernkreis: string;
  private readonly steuersatz: number;

  constructor(nummernkreis: string, steuersatz = 19) {
    if (!/^[A-Z0-9-]+$/.test(nummernkreis)) {
      throw new SyntaxError(`Nummernkreis darf nur A-Z, 0-9 und "-" enthalten: "${nummernkreis}"`);
    }
    this.nummernkreis = nummernkreis;
    this.steuersatz = steuersatz;
  }

  gutschreiben(kundeId: string, betrag: Cent): void {
    pruefeCent(betrag, "Gutschrift");
    if (betrag <= 0) throw new RangeError("Gutschriften müssen positiv sein");
    this.guthaben.set(kundeId, this.guthabenVon(kundeId) + betrag);
  }

  guthabenVon(kundeId: string): Cent {
    return this.guthaben.get(kundeId) ?? 0;
  }

  alleRechnungen(): Rechnung[] {
    return [...this.rechnungen.values()];
  }

  abrechnen(auftrag: Auftrag): Rechnung {
    // Der Entwurf wird auch bei einer Wiederholung vollständig berechnet. So
    // fällt ein inzwischen ungültiger Auftrag sofort auf, statt dass still die
    // alte Rechnung zurückkommt.
    const entwurf = this.erstelleEntwurf(auftrag);
    // Kunde, Zeitraum und Tarif bestimmen eine Abrechnung eindeutig.
    const schluessel = `${auftrag.kundeId}|${entwurf.periodeStart}|${auftrag.tarif.id}`;
    const vorhanden = this.rechnungen.get(schluessel);
    if (vorhanden) return vorhanden;

    const rechnung = this.verrechneGuthaben(entwurf);
    this.rechnungen.set(schluessel, rechnung);
    return rechnung;
  }

  private erstelleEntwurf(auftrag: Auftrag): Rechnung {
    if (auftrag.kundeId.trim() === "") throw new RangeError("Kunden-ID fehlt");
    pruefeCent(auftrag.tarif.preisNetto, "Tarifpreis");

    const start = parseDatum(auftrag.periodeStart);
    const ende = addiereDauer(start, parseDauer(auftrag.tarif.periode));
    const positionen: Position[] = [
      {
        text: `${auftrag.tarif.name} ${formatiereDatum(start)} bis ${formatiereDatum(ende)}`,
        netto: auftrag.tarif.preisNetto,
      },
      ...(auftrag.zusatzPositionen ?? []),
    ];
    for (const p of positionen) pruefeCent(p.netto, `Position "${p.text}"`);

    const rabatt = auftrag.rabatt ? berechneRabatt(positionen, auftrag.rabatt) : 0;
    const netto = positionen.reduce((s, p) => s + p.netto, 0) - rabatt;
    const steuer = berechneSteuer(netto, this.steuersatz);

    return {
      nummer: this.naechsteNummer(),
      kundeId: auftrag.kundeId,
      periodeStart: formatiereDatum(start),
      periodeEnde: formatiereDatum(ende),
      positionen,
      rabatt,
      netto,
      steuer,
      brutto: netto + steuer,
      guthabenVerrechnet: 0,
      zahlbetrag: netto + steuer,
    };
  }

  private naechsteNummer(): string {
    this.letzteNummer += 1;
    return `${this.nummernkreis}-${String(this.letzteNummer).padStart(5, "0")}`;
  }

  private verrechneGuthaben(entwurf: Rechnung): Rechnung {
    const vorhanden = this.guthabenVon(entwurf.kundeId);
    if (entwurf.brutto < 0) {
      // Negative Rechnung, etwa nach einem Downgrade: Der Betrag wird Guthaben.
      this.guthaben.set(entwurf.kundeId, vorhanden - entwurf.brutto);
      return { ...entwurf, zahlbetrag: 0 };
    }
    // Guthaben deckt höchstens den Rechnungsbetrag, der Rest bleibt stehen.
    const verrechnet = Math.min(vorhanden, entwurf.netto);
    this.guthaben.set(entwurf.kundeId, vorhanden - verrechnet);
    return { ...entwurf, guthabenVerrechnet: verrechnet, zahlbetrag: entwurf.brutto - verrechnet };
  }
}
