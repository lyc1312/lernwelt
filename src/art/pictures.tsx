import type { ReactElement } from 'react';
import type { ColorKind } from '../core/types';

/**
 * Self-made SVG illustration library (CC0 by the project). viewBox 0 0 100 100.
 * Each entry carries the linguistic data needed for language tasks.
 * IMPORTANT: Every picture must be unambiguous. See CONTENT_LICENSES.md / review list.
 */
export const INK = '#4a3f55';
export const COLORS: Record<ColorKind, string> = {
  rot: '#e05a5a', blau: '#4f86d9', gelb: '#f2c230', gruen: '#4caf6e', lila: '#9b6fd0',
};
export const COLOR_WORD: Record<ColorKind, { m: string; f: string; n: string; base: string }> = {
  rot: { m: 'roten', f: 'rote', n: 'rote', base: 'rot' },
  blau: { m: 'blauen', f: 'blaue', n: 'blaue', base: 'blau' },
  gelb: { m: 'gelben', f: 'gelbe', n: 'gelbe', base: 'gelb' },
  gruen: { m: 'grünen', f: 'grüne', n: 'grüne', base: 'grün' },
  lila: { m: 'lila', f: 'lila', n: 'lila', base: 'lila' },
};

export type Category = 'obst' | 'gemuese' | 'tier' | 'spielzeug' | 'fahrzeug' | 'pflanze' | 'himmel' | 'kleidung' | 'geschirr' | 'gebaeude' | 'ding';
export const CATEGORY_WORD: Record<Category, { plural: string; hint: string }> = {
  obst: { plural: 'Obst', hint: 'Es ist ein Obst.' },
  gemuese: { plural: 'Gemüse', hint: 'Es ist ein Gemüse.' },
  tier: { plural: 'Tiere', hint: 'Es ist ein Tier.' },
  spielzeug: { plural: 'Spielsachen', hint: 'Damit kann man spielen.' },
  fahrzeug: { plural: 'Fahrzeuge', hint: 'Es ist ein Fahrzeug.' },
  pflanze: { plural: 'Pflanzen', hint: 'Es ist eine Pflanze.' },
  himmel: { plural: 'Dinge am Himmel', hint: 'Das sieht man am Himmel.' },
  kleidung: { plural: 'Kleidungsstücke', hint: 'Das kann man anziehen.' },
  geschirr: { plural: 'Dinge aus der Küche', hint: 'Das braucht man beim Essen oder Trinken.' },
  gebaeude: { plural: 'Gebäude', hint: 'Darin kann man wohnen.' },
  ding: { plural: 'Dinge', hint: '' },
};

export interface PicInfo {
  word: string;
  article: 'der' | 'die' | 'das';
  plural: string;
  cat: Category;
  edible?: boolean;
  /** "Damit kann man …" / "Es kann …" – function hint (spoken). */
  func: string;
  /** Whole word that starts with the same sound – used as initial-sound cue (never an isolated phoneme). */
  cue: string;
  syllables: number;
  /** Syllable split for display/explanation. */
  split: string;
  /** Can be drawn in different colours (for comprehension tasks). */
  colorable?: boolean;
  draw: (c?: string) => ReactElement;
}

const s = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const PICS: Record<string, PicInfo> = {
  apfel: {
    word: 'Apfel', article: 'der', plural: 'Äpfel', cat: 'obst', edible: true, func: 'Man kann ihn essen. Er ist rund und knackig.', cue: 'Affe', syllables: 2, split: 'Ap-fel',
    draw: (c = '#e05a5a') => (<g {...s}><path d="M50 30 C30 18 14 34 18 56 C22 80 40 90 50 84 C60 90 78 80 82 56 C86 34 70 18 50 30Z" fill={c} /><path d="M50 30 C50 22 52 16 56 12" fill="none" /><path d="M54 22 C62 12 74 14 76 18 C70 26 60 26 54 22Z" fill="#6cbf6a" /><path d="M30 46 C30 40 34 36 38 35" fill="none" stroke="#fff" strokeOpacity={0.7} /></g>),
  },
  banane: {
    word: 'Banane', article: 'die', plural: 'Bananen', cat: 'obst', edible: true, func: 'Man kann sie schälen und essen. Sie ist lang und krumm.', cue: 'Ball', syllables: 3, split: 'Ba-na-ne',
    draw: () => (<g {...s}><path d="M20 30 C18 62 44 86 80 76 C84 74 84 70 80 69 C52 72 34 56 30 30 Z" fill="#f6d34a" /><path d="M20 30 L22 22 L28 22 L30 30" fill="#8a6a3a" /><path d="M80 69 C84 70 86 72 86 74" fill="none" /></g>),
  },
  birne: {
    word: 'Birne', article: 'die', plural: 'Birnen', cat: 'obst', edible: true, func: 'Man kann sie essen. Sie ist oben schmal und unten dick.', cue: 'Biene', syllables: 2, split: 'Bir-ne',
    draw: () => (<g {...s}><path d="M50 22 C40 22 38 36 36 46 C24 56 24 86 50 88 C76 86 76 56 64 46 C62 36 60 22 50 22Z" fill="#b6d65a" /><path d="M50 22 C50 16 52 12 55 9" fill="none" /><path d="M53 16 C60 8 70 10 72 13 C66 19 58 19 53 16Z" fill="#6cbf6a" /></g>),
  },
  erdbeere: {
    word: 'Erdbeere', article: 'die', plural: 'Erdbeeren', cat: 'obst', edible: true, func: 'Man kann sie essen. Sie ist rot und hat kleine Punkte.', cue: 'Erde', syllables: 3, split: 'Erd-bee-re',
    draw: () => (<g {...s}><path d="M50 88 C28 70 18 46 26 34 C34 26 66 26 74 34 C82 46 72 70 50 88Z" fill="#e8504f" /><path d="M30 32 L38 22 L44 30 L50 18 L56 30 L62 22 L70 32 C60 36 40 36 30 32Z" fill="#5cb86a" />{[[40,46],[56,46],[48,58],[38,62],[60,62],[50,72]].map(([x,y],i)=>(<ellipse key={i} cx={x} cy={y} rx={1.8} ry={2.6} fill="#ffe08a" stroke="none" />))}</g>),
  },
  karotte: {
    word: 'Karotte', article: 'die', plural: 'Karotten', cat: 'gemuese', edible: true, func: 'Das ist ein Gemüse. Hasen essen es gern.', cue: 'Katze', syllables: 3, split: 'Ka-rot-te',
    draw: () => (<g {...s}><path d="M36 34 C46 28 58 30 64 38 L34 88 C30 92 26 88 28 84 Z" fill="#f08a3c" /><path d="M50 32 C46 20 40 14 34 12 M54 32 C56 18 60 12 66 10 M58 34 C66 26 74 24 80 26" fill="none" stroke="#4caf6e" strokeWidth={4} /><path d="M40 50 L46 52 M36 62 L42 64 M44 70 L48 71" fill="none" /></g>),
  },
  ball: {
    word: 'Ball', article: 'der', plural: 'Bälle', cat: 'spielzeug', func: 'Damit kann man spielen. Man kann ihn werfen und fangen.', cue: 'Baum', syllables: 1, split: 'Ball', colorable: true,
    draw: (c = '#4f86d9') => (<g {...s}><circle cx={50} cy={52} r={34} fill={c} /><path d="M17 46 C36 56 64 56 83 46" fill="none" stroke="#fff" strokeWidth={5} /><circle cx={50} cy={52} r={34} fill="none" /><path d="M36 30 C40 26 46 24 50 24" fill="none" stroke="#fff" strokeOpacity={0.6} /></g>),
  },
  auto: {
    word: 'Auto', article: 'das', plural: 'Autos', cat: 'fahrzeug', func: 'Damit kann man fahren.', cue: 'Auge', syllables: 2, split: 'Au-to', colorable: true,
    draw: (c = '#e05a5a') => (<g {...s}><path d="M10 62 L14 48 C16 44 20 42 26 42 L32 42 L40 28 C42 26 44 25 48 25 L66 25 C70 25 72 26 74 29 L82 42 C88 43 92 46 92 52 L92 62 Z" fill={c} /><path d="M44 30 L38 42 L58 42 L58 30 Z M62 30 L62 42 L76 42 L70 30 Z" fill="#cfe6ff" /><circle cx={28} cy={64} r={10} fill="#5a5363" /><circle cx={74} cy={64} r={10} fill="#5a5363" /><circle cx={28} cy={64} r={4} fill="#ddd" /><circle cx={74} cy={64} r={4} fill="#ddd" /></g>),
  },
  haus: {
    word: 'Haus', article: 'das', plural: 'Häuser', cat: 'gebaeude', func: 'Darin kann man wohnen.', cue: 'Hase', syllables: 1, split: 'Haus',
    draw: () => (<g {...s}><rect x={22} y={44} width={56} height={42} fill="#f5e3c8" /><path d="M14 46 L50 16 L86 46 Z" fill="#d9675b" /><rect x={44} y={62} width={14} height={24} fill="#a8774f" /><rect x={28} y={54} width={11} height={11} fill="#cfe6ff" /><rect x={63} y={54} width={11} height={11} fill="#cfe6ff" /></g>),
  },
  baum: {
    word: 'Baum', article: 'der', plural: 'Bäume', cat: 'pflanze', func: 'Er wächst draußen und hat Blätter und einen Stamm.', cue: 'Ball', syllables: 1, split: 'Baum',
    draw: () => (<g {...s}><rect x={44} y={56} width={12} height={32} fill="#9a6b46" /><path d="M50 10 C70 10 84 24 82 40 C88 52 78 66 64 64 C58 70 42 70 36 64 C22 66 12 52 18 40 C16 24 30 10 50 10Z" fill="#5cb86a" /></g>),
  },
  blume: {
    word: 'Blume', article: 'die', plural: 'Blumen', cat: 'pflanze', func: 'Sie wächst im Garten und riecht gut.', cue: 'Blatt', syllables: 2, split: 'Blu-me',
    draw: () => (<g {...s}><path d="M50 52 L50 92" fill="none" stroke="#4caf6e" strokeWidth={4} /><path d="M50 76 C40 68 30 70 28 74 C36 80 44 80 50 76Z" fill="#6cbf6a" />{[0,72,144,216,288].map((a)=>(<ellipse key={a} cx={50} cy={22} rx={10} ry={14} fill="#f08bb4" transform={`rotate(${a} 50 36)`} />))}<circle cx={50} cy={36} r={9} fill="#f2c230" /></g>),
  },
  sonne: {
    word: 'Sonne', article: 'die', plural: 'Sonnen', cat: 'himmel', func: 'Sie scheint am Himmel und macht es warm und hell.', cue: 'Sofa', syllables: 2, split: 'Son-ne',
    draw: () => (<g {...s}>{Array.from({ length: 10 }, (_, i) => i * 36).map((a) => (<path key={a} d="M50 6 L50 18" transform={`rotate(${a} 50 50)`} stroke="#e9a52a" strokeWidth={5} />))}<circle cx={50} cy={50} r={24} fill="#f7cf3d" /></g>),
  },
  mond: {
    word: 'Mond', article: 'der', plural: 'Monde', cat: 'himmel', func: 'Man sieht ihn nachts am Himmel.', cue: 'Maus', syllables: 1, split: 'Mond',
    draw: () => (<g {...s}><path d="M62 12 C40 14 24 32 24 52 C24 74 42 90 64 88 C46 80 38 66 38 50 C38 34 48 20 62 12Z" fill="#f7e08a" /></g>),
  },
  stern: {
    word: 'Stern', article: 'der', plural: 'Sterne', cat: 'himmel', func: 'Man sieht ihn nachts am Himmel funkeln.', cue: 'Stein', syllables: 1, split: 'Stern',
    draw: () => (<g {...s}><path d="M50 10 L61 38 L90 39 L67 57 L75 86 L50 69 L25 86 L33 57 L10 39 L39 38 Z" fill="#f7cf3d" /></g>),
  },
  hund: {
    word: 'Hund', article: 'der', plural: 'Hunde', cat: 'tier', func: 'Ein Tier, das bellen kann.', cue: 'Hut', syllables: 1, split: 'Hund',
    draw: () => (<g {...s}><path d="M80 52 C88 44 90 36 86 30" fill="none" strokeWidth={4} stroke="#b07a4c" /><path d="M80 52 C88 44 90 36 86 30" fill="none" /><rect x={30} y={46} width={52} height={26} rx={13} fill="#c98f5a" /><rect x={34} y={64} width={9} height={22} rx={4} fill="#c98f5a" /><rect x={68} y={64} width={9} height={22} rx={4} fill="#c98f5a" /><circle cx={30} cy={40} r={17} fill="#c98f5a" /><path d="M14 44 C10 44 8 40 10 37 L18 36 Z" fill="#c98f5a" /><circle cx={11} cy={40} r={3.5} fill={INK} /><path d="M30 26 C40 24 44 34 40 48 C34 48 30 40 30 26Z" fill="#8a5a36" /><circle cx={23} cy={36} r={2.5} fill={INK} stroke="none" /><path d="M12 47 C16 50 20 50 22 48" fill="none" /></g>),
  },
  katze: {
    word: 'Katze', article: 'die', plural: 'Katzen', cat: 'tier', func: 'Ein Tier, das miaut und schnurrt.', cue: 'Kamm', syllables: 2, split: 'Kat-ze',
    draw: () => (<g {...s}><path d="M74 78 C90 76 94 60 86 52" fill="none" stroke="#8d8d9a" strokeWidth={6} /><ellipse cx={58} cy={70} rx={22} ry={18} fill="#a7a7b5" /><circle cx={38} cy={42} r={20} fill="#a7a7b5" /><path d="M22 32 L20 12 L34 24 Z M54 32 L56 12 L42 24 Z" fill="#a7a7b5" /><circle cx={31} cy={40} r={2.8} fill={INK} stroke="none" /><circle cx={45} cy={40} r={2.8} fill={INK} stroke="none" /><path d="M36 47 L38 49 L40 47" fill="none" /><path d="M24 48 L10 46 M24 51 L10 54 M52 48 L66 46 M52 51 L66 54" fill="none" strokeWidth={1.5} /></g>),
  },
  fisch: {
    word: 'Fisch', article: 'der', plural: 'Fische', cat: 'tier', func: 'Ein Tier, das im Wasser schwimmt.', cue: 'Fuß', syllables: 1, split: 'Fisch',
    draw: () => (<g {...s}><path d="M76 50 L94 34 L94 66 Z" fill="#f39a4a" /><ellipse cx={46} cy={50} rx={34} ry={22} fill="#f6b04e" /><circle cx={28} cy={45} r={4} fill="#fff" /><circle cx={28} cy={45} r={2} fill={INK} stroke="none" /><path d="M50 30 C54 40 54 60 50 70" fill="none" /><path d="M14 54 C16 56 18 56 20 55" fill="none" /></g>),
  },
  vogel: {
    word: 'Vogel', article: 'der', plural: 'Vögel', cat: 'tier', func: 'Ein Tier mit Federn, das fliegen kann.', cue: 'Vater', syllables: 2, split: 'Vo-gel',
    draw: () => (<g {...s}><path d="M70 58 L92 50 L88 64 Z" fill="#3f78c9" /><ellipse cx={52} cy={58} rx={26} ry={20} fill="#5c9ae6" /><circle cx={30} cy={40} r={15} fill="#5c9ae6" /><path d="M16 40 L6 44 L16 47 Z" fill="#f2b233" /><circle cx={27} cy={37} r={2.6} fill={INK} stroke="none" /><path d="M44 54 C54 46 66 50 70 60 C60 64 50 62 44 54Z" fill="#3f78c9" /><path d="M46 78 L44 88 M58 78 L60 88" fill="none" /></g>),
  },
  becher: {
    word: 'Becher', article: 'der', plural: 'Becher', cat: 'geschirr', func: 'Daraus kann man trinken.', cue: 'Bett', syllables: 2, split: 'Be-cher', colorable: true,
    draw: (c = '#4f86d9') => (<g {...s}><path d="M66 38 C84 38 84 64 64 64" fill="none" strokeWidth={6} stroke={c} /><path d="M66 38 C84 38 84 64 64 64" fill="none" /><path d="M24 24 L72 24 L66 86 L30 86 Z" fill={c} /><path d="M24 24 L72 24" /></g>),
  },
  schuh: {
    word: 'Schuh', article: 'der', plural: 'Schuhe', cat: 'kleidung', func: 'Den zieht man an den Fuß.', cue: 'Schaf', syllables: 1, split: 'Schuh',
    draw: () => (<g {...s}><path d="M14 72 L14 40 C24 40 32 44 40 50 C52 58 70 58 82 62 C90 64 92 70 90 76 L14 76 Z" fill="#d9675b" /><path d="M14 76 L90 76 L90 82 L14 82 Z" fill="#5a5363" /><path d="M36 50 L44 44 M42 54 L50 48 M48 57 L56 51" fill="none" stroke="#fff" /></g>),
  },
  hut: {
    word: 'Hut', article: 'der', plural: 'Hüte', cat: 'kleidung', func: 'Den setzt man auf den Kopf.', cue: 'Hund', syllables: 1, split: 'Hut', colorable: true,
    draw: (c = '#9b6fd0') => (<g {...s}><ellipse cx={50} cy={72} rx={40} ry={10} fill={c} /><path d="M28 70 L32 30 C34 22 66 22 68 30 L72 70 Z" fill={c} /><path d="M30 58 L70 58 L71 66 L29 66 Z" fill="#f2c230" /></g>),
  },
  loeffel: {
    word: 'Löffel', article: 'der', plural: 'Löffel', cat: 'geschirr', func: 'Damit isst man Suppe.', cue: 'Löwe', syllables: 2, split: 'Löf-fel',
    draw: () => (<g {...s}><rect x={46} y={42} width={8} height={50} rx={4} fill="#c5c9d3" transform="rotate(30 50 50)" /><ellipse cx={34} cy={24} rx={14} ry={18} fill="#c5c9d3" transform="rotate(30 34 24)" /></g>),
  },
  buch: {
    word: 'Buch', article: 'das', plural: 'Bücher', cat: 'ding', func: 'Darin kann man lesen und Bilder anschauen.', cue: 'Butter', syllables: 1, split: 'Buch',
    draw: () => (<g {...s}><path d="M50 26 C40 20 24 20 12 24 L12 80 C24 76 40 76 50 82 Z" fill="#fff6e6" /><path d="M50 26 C60 20 76 20 88 24 L88 80 C76 76 60 76 50 82 Z" fill="#fff6e6" /><path d="M20 36 L42 36 M20 46 L42 46 M20 56 L42 56 M58 36 L80 36 M58 46 L80 46 M58 56 L80 56" fill="none" strokeWidth={1.8} stroke="#9b8fa8" /><path d="M8 28 L8 86 C24 80 40 82 50 88 C60 82 76 80 92 86 L92 28" fill="none" stroke="#4f86d9" strokeWidth={4} /></g>),
  },
  zahnbuerste: {
    word: 'Zahnbürste', article: 'die', plural: 'Zahnbürsten', cat: 'ding', func: 'Damit putzt man die Zähne.', cue: 'Zange', syllables: 3, split: 'Zahn-bürs-te',
    draw: () => (<g {...s}><rect x={10} y={56} width={64} height={12} rx={6} fill="#5cc3c9" /><rect x={70} y={54} width={22} height={16} rx={4} fill="#5cc3c9" />{[72,77,82,87].map((x)=>(<rect key={x} x={x} y={38} width={4} height={16} fill="#fff" />))}</g>),
  },
  nest: {
    word: 'Nest', article: 'das', plural: 'Nester', cat: 'ding', func: 'Darin wohnt ein Vogel.', cue: 'Nase', syllables: 1, split: 'Nest',
    draw: () => (<g {...s}><ellipse cx={42} cy={54} rx={8} ry={10} fill="#e9eef7" /><ellipse cx={58} cy={54} rx={8} ry={10} fill="#e9eef7" /><path d="M12 56 C16 84 84 84 88 56 Z" fill="#b8874f" /><path d="M18 64 C40 70 60 70 82 64 M24 72 C42 77 58 77 76 72" fill="none" stroke="#8a5f32" /></g>),
  },
  huette: {
    word: 'Hundehütte', article: 'die', plural: 'Hundehütten', cat: 'gebaeude', func: 'Darin schläft ein Hund.', cue: 'Hund', syllables: 4, split: 'Hun-de-hüt-te',
    draw: () => (<g {...s}><rect x={20} y={46} width={60} height={40} fill="#d9a066" /><path d="M12 50 L50 20 L88 50 Z" fill="#a5543f" /><path d="M38 86 L38 66 C38 56 62 56 62 66 L62 86 Z" fill="#5a4636" /></g>),
  },
  wolke: {
    word: 'Wolke', article: 'die', plural: 'Wolken', cat: 'himmel', func: 'Sie ist am Himmel. Aus ihr kommt Regen.', cue: 'Wald', syllables: 2, split: 'Wol-ke',
    draw: () => (<g {...s}><path d="M24 70 C10 70 10 50 24 50 C24 34 44 30 50 40 C56 26 80 30 78 48 C92 48 92 70 78 70 Z" fill="#eef2fa" /></g>),
  },
  schirm: {
    word: 'Regenschirm', article: 'der', plural: 'Regenschirme', cat: 'ding', func: 'Der schützt dich vor dem Regen.', cue: 'Regen', syllables: 3, split: 'Re-gen-schirm',
    draw: () => (<g {...s}><path d="M50 40 L50 80 C50 88 40 88 40 80" fill="none" strokeWidth={3.5} /><path d="M10 44 C10 18 90 18 90 44 C84 38 76 38 70 44 C64 38 56 38 50 44 C44 38 36 38 30 44 C24 38 16 38 10 44Z" fill="#9b6fd0" /></g>),
  },
  kiste: {
    word: 'Kiste', article: 'die', plural: 'Kisten', cat: 'ding', func: 'Darin kann man Dinge aufbewahren.', cue: 'Kino', syllables: 2, split: 'Kis-te',
    draw: () => (<g {...s}><rect x={14} y={36} width={72} height={48} fill="#d9a066" /><path d="M14 52 L86 52 M14 68 L86 68" fill="none" stroke="#a87a4a" /></g>),
  },
};

export const PIC_NAMES = Object.keys(PICS);
export const picsBy = (pred: (p: PicInfo, name: string) => boolean) => PIC_NAMES.filter((n) => pred(PICS[n], n));

/** "einen/eine/ein" + word (accusative) for spoken sentences. */
export function indefAcc(name: string): string {
  const p = PICS[name];
  return (p.article === 'der' ? 'einen ' : p.article === 'die' ? 'eine ' : 'ein ') + p.word;
}
export function indefNom(name: string): string {
  const p = PICS[name];
  return (p.article === 'die' ? 'eine ' : 'ein ') + p.word;
}
export function defAcc(name: string): string {
  const p = PICS[name];
  return (p.article === 'der' ? 'den ' : p.article === 'die' ? 'die ' : 'das ') + p.word;
}
