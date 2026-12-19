/**
 * Buchstabennamen (nicht Laute!) für die Sprachausgabe.
 *
 * Regel: Nie einen einzelnen Buchstaben direkt an die Sprachausgabe geben – immer den Namen
 * aus dieser festen Tabelle verwenden. Einzellaute (/m/, /a/ …) bleiben gesperrt, bis
 * fachlich geprüfte Aufnahmen vorliegen (AUDIO_MANIFEST.json, phoneme_*).
 */
export const LETTER_NAMES: Record<string, string> = {
  A: 'A', B: 'Be', C: 'Ze', D: 'De', E: 'E', F: 'Ef', G: 'Ge', H: 'Ha', I: 'I', J: 'Jot',
  K: 'Ka', L: 'El', M: 'Em', N: 'En', O: 'O', P: 'Pe', Q: 'Ku', R: 'Er', S: 'Es', T: 'Te',
  U: 'U', V: 'Vau', W: 'We', X: 'Ix', Y: 'Ypsilon', Z: 'Zet', Ä: 'Ä', Ö: 'Ö', Ü: 'Ü', ß: 'Eszett',
};

/** Name of a letter, e.g. "b" → "Be". Throws for characters without a table entry. */
export function letterName(ch: string): string {
  const key = ch === 'ß' ? 'ß' : ch.toUpperCase();
  const name = LETTER_NAMES[key];
  if (!name) throw new Error(`Kein Buchstabenname für „${ch}“`);
  return name;
}

const isUpper = (ch: string) => ch !== 'ß' && ch === ch.toUpperCase() && ch !== ch.toLowerCase();

/** "großes Be" / "kleines Be" (spoken; the name is always written capitalised for the speech engine). */
export function letterWithCase(ch: string): string {
  return `${isUpper(ch) ? 'großes' : 'kleines'} ${letterName(ch)}`;
}
