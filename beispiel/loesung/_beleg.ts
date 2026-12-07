// Gemeinsame Hilfen für die Belegskripte d01.ts bis d12.ts.
export function ermittle(f: () => unknown): unknown {
  try {
    return f();
  } catch (e) {
    const err = e as Error;
    console.log(`  (geworfen: ${err.name}: ${err.message})`);
    return "Fehler";
  }
}

export function belege(nr: string, was: string, eingabe: string, soll: unknown, ist: unknown): void {
  console.log(`${nr}: ${was}`);
  console.log(`  Eingabe: ${eingabe}`);
  console.log(`  Soll:    ${JSON.stringify(soll)}`);
  console.log(`  Ist:     ${JSON.stringify(ist)}`);
  console.log(JSON.stringify(soll) !== JSON.stringify(ist) ? "DEFEKT BELEGT" : "NICHT BELEGT");
}
