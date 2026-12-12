import { int, pick, sample, shuffle } from '../core/rng';
import type { Activity, ColorKind, Level, OpenTask, SizeKind, Visual } from '../core/types';
import { CATEGORY_WORD, PICS, PIC_NAMES, picsBy, indefNom, type Category } from '../art/pictures';
import { choice, withCorrect } from './helpers';

const ALL: Level[] = [1, 2, 3, 4, 5];

/* ---------- Benennen & Beschreiben (open, expressive) ---------- */
const NOUNS = PIC_NAMES.filter((n) => n !== 'kiste');
const benennen: Activity = {
  id: 'sprache.benennen', world: 'sprache', title: 'Was ist das?', dimension: 'Aktiver Wortschatz, Wortfindung, Beschreiben',
  goal: 'Dinge selbst benennen, ihre Funktion erklären und sie beschreiben. Hilfen kommen schrittweise.',
  icon: { t: 'pic', name: 'apfel' }, levels: ALL,
  reviewNote: 'Bildauswahl und Anlaut-Hinweiswörter von Logopädin prüfen lassen.',
  generate(level, r): OpenTask {
    if (level === 4) {
      const cat = pick(r, ['tier', 'obst', 'himmel', 'kleidung'] as Category[]);
      const ex = picsBy((p) => p.cat === cat).slice(0, 4);
      const word = CATEGORY_WORD[cat].plural;
      return {
        kind: 'open', prompt: `Nenne drei ${word}, die du kennst.`, stimulus: { t: 'text', text: word, big: true },
        scaffolds: [`Denk an ${cat === 'tier' ? 'den Bauernhof oder den Zoo' : cat === 'obst' ? 'den Obstkorb' : cat === 'himmel' ? 'den Tag und die Nacht' : 'deinen Kleiderschrank'}.`, `Zum Beispiel: ${PICS[ex[0]].word}. Fällt dir noch etwas ein?`],
        model: `${word} sind zum Beispiel: ${ex.map((n) => PICS[n].word).join(', ')}.`,
        parentNote: 'Alle passenden Antworten zählen – auch Wörter, die nicht in der App vorkommen.',
      };
    }
    if (level === 5) {
      const [a, b] = pick(r, [['apfel', 'birne'], ['hund', 'katze'], ['sonne', 'mond'], ['becher', 'loeffel'], ['ball', 'apfel'], ['vogel', 'fisch']]);
      return {
        kind: 'open', prompt: `Was ist gleich und was ist anders bei ${PICS[a].article === 'der' ? 'dem' : PICS[a].article === 'die' ? 'der' : 'dem'} ${PICS[a].word} und ${PICS[b].article === 'die' ? 'der' : 'dem'} ${PICS[b].word}?`,
        promptText: 'Was ist gleich? Was ist anders?',
        stimulus: { t: 'row', items: [{ t: 'pic', name: a }, { t: 'pic', name: b }] },
        scaffolds: ['Beide …', `${PICS[a].article === 'der' ? 'Der' : PICS[a].article === 'die' ? 'Die' : 'Das'} ${PICS[a].word} … aber ${PICS[b].article === 'der' ? 'der' : PICS[b].article === 'die' ? 'die' : 'das'} ${PICS[b].word} …`],
        model: `${PICS[a].func} ${PICS[b].func}`,
        parentNote: 'Vergleichen fördert Begriffsbildung und Satzverknüpfungen (aber, beide, und).',
      };
    }
    const name = level === 2 ? pick(r, picsBy((p) => /Damit|Daraus|Den|Darin/.test(p.func))) : pick(r, NOUNS);
    const p = PICS[name];
    if (level === 1) {
      return {
        kind: 'open', prompt: 'Was ist das? Sag es laut.', stimulus: { t: 'pic', name },
        scaffolds: [CATEGORY_WORD[p.cat].hint || p.func, p.func, `Es fängt so an wie ${p.cue}.`, `Das ist ${indefNom(name)}.`].filter(Boolean),
        model: `Das ist ${indefNom(name)}.`,
      };
    }
    if (level === 2) {
      return {
        kind: 'open', prompt: `Das ist ${indefNom(name)}. Was kann man damit machen?`, promptText: 'Was kann man damit machen?', stimulus: { t: 'pic', name },
        scaffolds: [`Mit ${p.article === 'die' ? 'der' : 'dem'} ${p.word} kann man …`, p.func], model: p.func,
      };
    }
    return {
      kind: 'open', prompt: `Beschreibe ${p.article === 'der' ? 'den' : p.article} ${p.word}. Wie sieht es aus? Was macht man damit?`, promptText: 'Beschreibe das Bild.', stimulus: { t: 'pic', name },
      scaffolds: ['Welche Farbe hat es?', 'Ist es groß oder klein? Rund oder lang?', p.func], model: `${p.article === 'der' ? 'Der' : p.article === 'die' ? 'Die' : 'Das'} ${p.word}: ${p.func}`,
    };
  },
};

/* ---------- Sätze bilden (open, scaffolded) ---------- */
interface SceneDef { scene: string; who: string; s1: string; s2: string; s3: string; story: string; q: string }
const SCENES: SceneDef[] = [
  { scene: 'hund_schlaeft', who: 'Der Hund', q: 'Was macht der Hund?', s1: 'Der Hund schläft.', s2: 'Der Hund schläft auf dem Boden.', s3: 'Der Hund schläft, weil er müde ist.', story: 'Der Hund hat lange gespielt. Jetzt ist er müde und schläft. Später wacht er wieder auf.' },
  { scene: 'katze_trinkt', who: 'Die Katze', q: 'Was macht die Katze?', s1: 'Die Katze trinkt.', s2: 'Die Katze trinkt aus der Schüssel.', s3: 'Die Katze trinkt, weil sie Durst hat.', story: 'Die Katze hat Durst. Sie trinkt aus ihrer Schüssel. Danach putzt sie sich.' },
  { scene: 'vogel_nest', who: 'Der Vogel', q: 'Was macht der Vogel?', s1: 'Der Vogel sitzt.', s2: 'Der Vogel sitzt im Nest.', s3: 'Der Vogel sitzt im Nest, weil er auf die Eier aufpasst.', story: 'Der Vogel passt auf seine Eier auf. Bald schlüpfen kleine Vögel.' },
  { scene: 'fisch_schwimmt', who: 'Der Fisch', q: 'Was macht der Fisch?', s1: 'Der Fisch schwimmt.', s2: 'Der Fisch schwimmt im Wasser.', s3: 'Der Fisch schwimmt im Wasser, weil er dort lebt.', story: 'Der Fisch schwimmt durch das Wasser. Er sucht etwas zu fressen.' },
  { scene: 'hund_ball', who: 'Der Hund', q: 'Was macht der Hund?', s1: 'Der Hund spielt.', s2: 'Der Hund spielt mit dem Ball.', s3: 'Der Hund spielt mit dem Ball, weil ihm das Spaß macht.', story: 'Der Hund sieht einen Ball. Er läuft hin und spielt damit. Danach ist er müde.' },
  { scene: 'vogel_fliegt', who: 'Der Vogel', q: 'Was macht der Vogel?', s1: 'Der Vogel fliegt.', s2: 'Der Vogel fliegt am Himmel.', s3: 'Der Vogel fliegt, weil er zu seinem Nest will.', story: 'Der Vogel fliegt hoch am Himmel. Er fliegt nach Hause zu seinem Nest.' },
  { scene: 'katze_schlaeft', who: 'Die Katze', q: 'Was macht die Katze?', s1: 'Die Katze schläft.', s2: 'Die Katze schläft auf dem Boden.', s3: 'Die Katze schläft, weil sie müde ist.', story: 'Die Katze hat gefressen. Jetzt macht sie es sich gemütlich und schläft.' },
];

const saetze: Activity = {
  id: 'sprache.saetze', world: 'sprache', title: 'Sätze bauen', dimension: 'Satzbildung, Grammatik, Erzählen',
  goal: 'Vom Wort zum Satz: Wer? Was? Wo? Warum? – mit schrittweisen Satzanfängen als Hilfe.',
  icon: { t: 'scene', scene: 'hund_ball' }, levels: ALL,
  reviewNote: 'Satzmodelle (Österreichisches Standarddeutsch) fachlich prüfen.',
  generate(level, r): OpenTask {
    const s = pick(r, SCENES);
    const verb = s.s1.replace(s.who + ' ', '').replace('.', '');
    if (level === 1) return { kind: 'open', prompt: `Wer ${verb} da?`, stimulus: { t: 'scene', scene: s.scene }, scaffolds: [`Das ist …`], model: `${s.who}.` };
    if (level === 2) return { kind: 'open', prompt: s.q, stimulus: { t: 'scene', scene: s.scene }, scaffolds: [`${s.who} …`], model: s.s1 };
    if (level === 3) return { kind: 'open', prompt: `${s.q} Und wo?`, stimulus: { t: 'scene', scene: s.scene }, scaffolds: [`${s.who} …`, s.s1.replace('.', ' …')], model: s.s2 };
    if (level === 4) return { kind: 'open', prompt: `${s.q} Und warum?`, stimulus: { t: 'scene', scene: s.scene }, scaffolds: [s.s1, s.s3.split(',')[0] + ', weil …'], model: s.s3, parentNote: 'Nebensätze mit „weil“: Verb steht am Ende. Bei Fehlern einfach die richtige Form natürlich wiederholen.' };
    return { kind: 'open', prompt: 'Erzähl mir eine kleine Geschichte zu dem Bild. Was passiert vorher, was passiert danach?', promptText: 'Erzähl eine Geschichte.', stimulus: { t: 'scene', scene: s.scene }, scaffolds: ['Zuerst …', 'Dann …', 'Am Ende …'], model: s.story };
  },
};

/* ---------- Sprachverständnis (choice) ---------- */
const COLORABLE = picsBy((p) => !!p.colorable);
const STEM: Record<ColorKind, string> = { rot: 'rot', blau: 'blau', gelb: 'gelb', gruen: 'grün', lila: 'lila' };
const decl = (stem: string, end: 'e' | 'en') => (stem === 'lila' ? 'lila' : stem + end);
/** Definite noun phrase with declined adjectives, accusative or nominative. */
export function np(name: string, adjs: string[], cas: 'acc' | 'nom'): string {
  const p = PICS[name];
  const art = cas === 'acc' && p.article === 'der' ? 'den' : p.article;
  const end = cas === 'acc' && p.article === 'der' ? 'en' : 'e';
  return [art, ...adjs.map((a) => decl(a, end)), p.word].join(' ');
}

const verstehen: Activity = {
  id: 'sprache.verstehen', world: 'sprache', title: 'Hör genau hin', dimension: 'Sprachverständnis',
  goal: 'Gesprochene Anweisungen verstehen: Eigenschaften, Lagewörter, Verneinungen.',
  icon: { t: 'pic', name: 'ball', color: 'rot' }, levels: ALL,
  generate(level, r) {
    if (level === 1) {
      const [t, ...d] = sample(r, NOUNS, 3);
      const w = withCorrect(r, { t: 'pic', name: t }, d.map((n) => ({ t: 'pic', name: n } as Visual)), { correct: PICS[t].word, distractors: d.map((n) => PICS[n].word) });
      return choice({ prompt: `Zeig mir ${np(t, [], 'acc')}.`, ...w, explain: `Hier ist ${np(t, [], 'nom')}.` });
    }
    if (level === 2 || level === 3 || level === 5) {
      const name = pick(r, COLORABLE);
      const [c1, c2, c3] = sample(r, ['rot', 'blau', 'gelb', 'gruen'] as ColorKind[], 3);
      if (level === 2) {
        const opts: Visual[] = [c1, c2, c3].map((c) => ({ t: 'pic', name, color: c }));
        const w = withCorrect(r, opts[0], opts.slice(1));
        return choice({ prompt: `Zeig mir ${np(name, [STEM[c1]], 'acc')}.`, ...w, explain: `Hier ist ${np(name, [STEM[c1]], 'nom')}.` });
      }
      const sizes: SizeKind[] = ['klein', 'gross'];
      const combos = [c1, c2].flatMap((c) => sizes.map((s) => ({ c, s })));
      const opts: Visual[] = combos.map(({ c, s }) => ({ t: 'pic', name, color: c, size: s }));
      const order = shuffle(r, opts.map((_, i) => i));
      const options = order.map((i) => opts[i]);
      if (level === 3) {
        const target = int(r, 0, 3);
        const { c, s } = combos[target];
        const adjs = [s === 'klein' ? 'klein' : 'groß', STEM[c]];
        return choice({ prompt: `Zeig mir ${np(name, adjs, 'acc')}.`, options, correct: [order.indexOf(target)], explain: `Hier ist ${np(name, adjs, 'nom')}.` });
      }
      const target = combos.findIndex(({ c, s }) => c === c2 && s === 'gross');
      const p = PICS[name];
      return choice({
        prompt: `Zeig mir ${np(name, [], 'acc')}, ${p.article} nicht ${STEM[c1]} ist und auch nicht klein ist.`, promptText: `Nicht ${STEM[c1]} und nicht klein.`,
        options, correct: [order.indexOf(target)], explain: `Nicht ${STEM[c1]} und nicht klein: Das ist ${np(name, ['groß', STEM[c2]], 'nom')}.`,
        parentNote: 'Verneinungen und zwei Bedingungen gleichzeitig behalten (Sprachverständnis + Arbeitsgedächtnis).',
      });
    }
    // level 4: prepositions
    const rels = shuffle(r, ['auf', 'unter', 'neben'] as const);
    const extra = r() < 0.5;
    const opts: Visual[] = rels.map((rel) => ({ t: 'place', obj: 'tisch', rel }));
    if (extra) opts.push({ t: 'place', obj: 'kiste', rel: 'in' });
    const target = int(r, 0, opts.length - 1);
    const v = opts[target] as Extract<Visual, { t: 'place' }>;
    const phrase = v.obj === 'kiste' ? 'in der Kiste' : `${v.rel} dem Tisch`;
    return choice({ prompt: `Wo ist die Katze ${phrase}? Zeig mir das Bild.`, promptText: `Die Katze ist ${phrase}.`, options: opts, correct: [target], bigOptions: true, explain: `Hier ist die Katze ${phrase}.` });
  },
};

/* ---------- Oberbegriffe (multi-select) ---------- */
const oberbegriffe: Activity = {
  id: 'sprache.oberbegriffe', world: 'sprache', title: 'Was gehört dazu?', dimension: 'Oberbegriffe, Kategorien',
  goal: 'Alle Dinge einer Kategorie finden – später mit zwei Bedingungen.',
  icon: { t: 'row', items: [{ t: 'pic', name: 'hund' }, { t: 'pic', name: 'katze' }] }, levels: ALL,
  generate(level, r) {
    if (level === 5) {
      const targets = ['apfel', 'erdbeere'];
      const distract = ['banane', 'birne', 'ball', 'auto', 'hut', 'karotte'];
      const items = shuffle(r, [...targets, ...sample(r, distract, 4)]);
      return choice({
        prompt: 'Tippe auf alles Obst, das rot ist.', multi: true,
        options: items.map((n) => ({ t: 'pic', name: n, color: n === 'ball' || n === 'auto' || n === 'hut' ? 'rot' : undefined } as Visual)),
        correct: items.map((n, i) => (targets.includes(n) ? i : -1)).filter((i) => i >= 0), optionLabels: items.map((n) => PICS[n].word),
        explain: 'Rotes Obst sind hier der Apfel und die Erdbeere. Der Ball ist rot, aber kein Obst.',
      });
    }
    const cats: { cat: string; pred: (n: string) => boolean; q: string }[] = [
      { cat: 'tier', pred: (n) => PICS[n].cat === 'tier', q: 'Tippe auf alle Tiere.' },
      { cat: 'essen', pred: (n) => !!PICS[n].edible, q: 'Tippe auf alles, was man essen kann.' },
      { cat: 'himmel', pred: (n) => PICS[n].cat === 'himmel', q: 'Tippe auf alles, was man am Himmel sehen kann.' },
      { cat: 'kleidung', pred: (n) => PICS[n].cat === 'kleidung', q: 'Tippe auf alles, was man anziehen kann.' },
    ];
    const c = level <= 2 ? pick(r, cats.slice(0, 2)) : pick(r, cats);
    const total = level === 1 ? 4 : level === 2 ? 6 : 8;
    const nT = level === 1 ? 2 : 3;
    const tPool = NOUNS.filter(c.pred), dPool = NOUNS.filter((n) => !c.pred(n));
    const t = sample(r, tPool, Math.min(nT, tPool.length));
    const items = shuffle(r, [...t, ...sample(r, dPool, total - t.length)]);
    return choice({
      prompt: c.q, multi: true, options: items.map((n) => ({ t: 'pic', name: n } as Visual)),
      correct: items.map((n, i) => (c.pred(n) ? i : -1)).filter((i) => i >= 0), optionLabels: items.map((n) => PICS[n].word),
      explain: `Das sind: ${items.filter(c.pred).map((n) => PICS[n].word).join(', ')}.`,
    });
  },
};

/* ---------- Silben (choice, uses TTS for whole words) ---------- */
const silben: Activity = {
  id: 'sprache.silben', world: 'sprache', title: 'Silben klatschen', dimension: 'Phonologische Bewusstheit (Silbenebene)',
  goal: 'Wörter in Silben gliedern und Silben zählen.',
  icon: { t: 'claps', n: 2 }, levels: [1, 2, 3, 4, 5], ttsSensitive: true,
  reviewNote: 'Ganze Wörter per Sprachsynthese des Geräts – manuelle Hörprüfung der Wörter ausstehend. Silbengrenzen fachlich prüfen.',
  generate(level, r) {
    if (level >= 4) {
      const pool = NOUNS;
      let a = pick(r, pool), b = pick(r, pool);
      let guard = 0;
      while ((PICS[a].syllables === PICS[b].syllables || a === b) && guard++ < 50) b = pick(r, pool);
      const askMore = level === 4 || r() < 0.5;
      const target = (PICS[a].syllables > PICS[b].syllables) === askMore ? a : b;
      const opts = shuffle(r, [a, b]);
      return choice({
        prompt: `Welches Wort ist ${askMore ? 'länger, also mehr' : 'kürzer, also weniger'} Silben: ${PICS[opts[0]].word} oder ${PICS[opts[1]].word}?`,
        promptText: askMore ? 'Welches Wort hat mehr Silben?' : 'Welches Wort hat weniger Silben?',
        options: opts.map((n) => ({ t: 'pic', name: n } as Visual)), correct: [opts.indexOf(target)], optionLabels: opts.map((n) => PICS[n].word), bigOptions: true,
        explain: `${PICS[a].split}: ${PICS[a].syllables}. ${PICS[b].split}: ${PICS[b].syllables}.`,
      });
    }
    const maxS = level === 1 ? 2 : level === 2 ? 3 : 4;
    const name = pick(r, NOUNS.filter((n) => PICS[n].syllables <= maxS));
    const p = PICS[name];
    const nums = Array.from({ length: maxS }, (_, i) => i + 1);
    return choice({
      prompt: `${p.word}. Wie oft klatschen wir bei ${p.word}?`, promptText: `Wie oft klatschen wir?`,
      stimulus: { t: 'pic', name }, options: nums.map((n) => ({ t: 'claps', n } as Visual)), correct: [p.syllables - 1], optionLabels: nums.map(String),
      audio: { a: 'speak', text: p.word },
      explain: `${p.split}. ${p.syllables === 1 ? 'Einmal' : `${p.syllables} Mal`} klatschen.`,
      parentNote: 'Gemeinsam laut und rhythmisch klatschen; die Silben dabei deutlich, aber natürlich sprechen.',
    });
  },
};

export const SPRACHE: Activity[] = [benennen, saetze, verstehen, oberbegriffe, silben];
