// Gemeinsame Hilfen für die Befund-Skripte: Eingabe, Soll, Ist ausgeben.
let fehler = 0;
export function ergebnis(f: () => unknown): string {
  try {
    return JSON.stringify(f());
  } catch (e: any) {
    return `${e?.constructor?.name}: ${e?.message}`;
  }
}
export function pruefe(eingabe: string, soll: unknown, f: () => unknown): void {
  const ist = ergebnis(f);
  const sollText = typeof soll === "string" && /Error/.test(soll) ? soll : JSON.stringify(soll);
  const ok = typeof soll === "string" && /Error/.test(soll) ? ist.startsWith(soll) : ist === sollText;
  if (!ok) fehler++;
  console.log(`${ok ? "OK   " : "BRUCH"} | Eingabe: ${eingabe}\n      | Soll:    ${sollText}\n      | Ist:     ${ist}`);
}
export function ende(): void {
  console.log(fehler ? `\n${fehler} Zusage(n) gebrochen.` : "\nKeine Abweichung.");
  process.exitCode = fehler ? 1 : 0;
}
