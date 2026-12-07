import { parseDauer } from "../modul/zeit.ts";
import { belege, ermittle } from "./_beleg.ts";
// README Zusage 7: Dauer ohne Länge ("P", "P0D") wird abgelehnt.
const ist = ermittle(() => parseDauer("P"));
belege("D2", "Leere ISO-Dauer wird akzeptiert", 'parseDauer("P")', "Fehler", ist);
