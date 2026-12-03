import { BEK114_MODEL } from '../data/bek114-model.js';
import { CURATED_GEMS, TRACK_LABELS } from './curated-gems.js';
import {
  MAX_SYLLABLES,
  countSyllables,
  formatNumber,
  getRhymeTargets,
  getSpokenNumber
} from './danish-numbers.js';

export { countSyllables, formatNumber, getSpokenNumber };

const WORD_MAP = new Map(BEK114_MODEL.words.map((w) => [w.word, w]));
const DEVIATION_MAP = new Map(BEK114_MODEL.deviations.map((d) => [d.word, d]));

const ALLOWED_NUMBERS = new Set([
  ...BEK114_MODEL.numbersInText.map((n) => String(n.value)),
  '114'
]);

const SHORT_PHRASES = BEK114_MODEL.phrases.filter((p) => p.syllables <= MAX_SYLLABLES);

const EXCLUDED_ATOM_WORDS = new Set([
  'nr', 'stk', 'jf', 'vha', 'januar', 'juni', 'marts', 'august', 'december', 'litra',
  'henblik', 'henhold', 'medfør', 'hensyntagen', 'led', 'afsæt', 'år', 'ret', 'kraft'
]);

const EXCLUDED_RHYME_POS = new Set([
  'forholdsord', 'bindeord', 'kendeord', 'egennavn',
  'forkortelse', 'sammensætningsled', 'engelsk', 'talord', 'stedord'
]);

const WORDS_BY_POS = {
  nounSgN: BEK114_MODEL.words.filter(
    (w) => w.pos === 'navneord' && w.form === 'ental-n' && !EXCLUDED_ATOM_WORDS.has(w.word)
  ),
  nounSgT: BEK114_MODEL.words.filter(
    (w) => w.pos === 'navneord' && w.form === 'ental-t' && !EXCLUDED_ATOM_WORDS.has(w.word)
  ),
  nounPl: BEK114_MODEL.words.filter(
    (w) => w.pos === 'navneord' && w.form === 'flertal' && !EXCLUDED_ATOM_WORDS.has(w.word)
  ),
  adjBase: BEK114_MODEL.words.filter((w) => w.pos === 'tillægsord' && w.form === 'grundform'),
  adjT: BEK114_MODEL.words.filter((w) => w.pos === 'tillægsord' && w.form === 't-form'),
  adjE: BEK114_MODEL.words.filter((w) => w.pos === 'tillægsord' && w.form === 'e-form')
};

const SAFE_NOUN_TOPICS = BEK114_MODEL.words.filter(
  (w) => w.pos === 'navneord' && !EXCLUDED_ATOM_WORDS.has(w.word) && w.form !== 'ejefald'
);

const ACTION_VERBS = BEK114_MODEL.words.filter(
  (w) =>
    w.pos === 'udsagnsord' &&
    w.form === 'navnemåde' &&
    !['kunne', 'have', 'tillade'].includes(w.word)
);

function pickRandom(list) {
  if (!list || list.length === 0) return null;
  return list[Math.floor(Math.random() * list.length)];
}

function findPartner(list, maxSyllables) {
  return pickRandom(list.filter((w) => w.syllables <= maxSyllables));
}

function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

function pickWeighted(items) {
  const totalWeight = items.reduce((sum, item) => sum + (item.weight || 1), 0);
  let r = Math.random() * totalWeight;
  for (const item of items) {
    r -= item.weight || 1;
    if (r <= 0) return item;
  }
  return items[0];
}

function buildDeviationNotes(deviationWords) {
  return [...new Set(deviationWords)]
    .map((word) => DEVIATION_MAP.get(word)?.note)
    .filter(Boolean);
}

function makeCandidate({ text, kind, track = 'fælles', strict = true, deviationWords = [], weight = 1 }) {
  return { text, kind, track, strict, deviationWords, weight };
}

/**
 * Bygger rim-kandidater for tallet n, altid med rim-ordet til sidst.
 */
function buildRhymeCallouts(n, allowDeviations) {
  const { rhymes, spokenEnd } = getRhymeTargets(n);
  if (!rhymes.length) return [];

  const candidates = [];
  const strictKind = `Rim på ${spokenEnd}`;
  const devKind = `§ 5-rim på ${spokenEnd}`;

  for (const rhymeKey of rhymes) {
    const matchingWords = BEK114_MODEL.words.filter(
      (w) =>
        w.rhyme === rhymeKey &&
        w.syllables <= MAX_SYLLABLES &&
        !EXCLUDED_RHYME_POS.has(w.pos) &&
        w.form !== 'ejefald' &&
        !EXCLUDED_ATOM_WORDS.has(w.word) &&
        w.word.length >= 2
    );

    for (const w of matchingWords) {
      const track = w.tracks[0] || 'fælles';
      if (w.word === 'gennemføre') {
        for (const text of ['Gennemføre!', 'Kan gennemføre!', 'Skal gennemføre!', 'At gennemføre!']) {
          candidates.push(makeCandidate({ text, kind: strictKind, track }));
        }
        continue;
      }

      if (w.word === 'tværs') {
        const variants = [
          { text: 'På tværs!', track: 'fælles' },
          { text: 'Design på tværs!', track: 'fælles' },
          { text: 'Kode på tværs!', track: 'coded' },
          { text: 'Foto på tværs!', track: 'fotografisk' },
          { text: 'Lyd på tværs!', track: 'fælles' }
        ];
        for (const v of variants) {
          candidates.push(makeCandidate({ text: v.text, kind: strictKind, track: v.track }));
        }
        continue;
      }

      let text = `${capitalize(w.word)}!`;
      if (w.pos === 'udsagnsord' && w.form === 'navnemåde' && w.syllables <= 4) {
        const prefix = Math.random() < 0.5 ? 'Kan' : 'At';
        text = `${prefix} ${w.word}!`;
      } else if (w.pos === 'navneord' && w.syllables <= 3) {
        const partner = findPartner(SAFE_NOUN_TOPICS, MAX_SYLLABLES - 1 - w.syllables);
        if (partner && partner.word !== w.word) {
          text = `${capitalize(partner.word)} og ${w.word}!`;
        }
      }

      candidates.push(makeCandidate({ text, kind: strictKind, track }));
    }

    for (const p of SHORT_PHRASES.filter((phrase) => phrase.rhyme === rhymeKey)) {
      candidates.push(makeCandidate({ text: `${capitalize(p.text)}!`, kind: strictKind, track: p.track }));
    }

    if (allowDeviations) {
      const matchingDevs = BEK114_MODEL.deviations.filter(
        (d) => d.rhyme === rhymeKey && d.syllables <= MAX_SYLLABLES
      );
      for (const d of matchingDevs) {
        let text = `${capitalize(d.word)}!`;
        if (d.pos === 'navneord' && d.form === 'ental-n' && d.syllables <= 3) {
          text = Math.random() < 0.5 ? `En ${d.word}!` : `Ny ${d.word}!`;
        } else if (d.pos === 'navneord' && d.form === 'ental-t' && d.syllables <= 4) {
          text = `Et ${d.word}!`;
        }
        candidates.push(
          makeCandidate({ text, kind: devKind, strict: false, deviationWords: [d.word] })
        );
      }
    }
  }

  return candidates;
}

/**
 * Bygger et kort, skævt 2-5 stavelses "bureaukrat-udråb" af BEK-ord.
 */
function buildAtomCallout(allowDeviations) {
  const shortPreps = ['i', 'til', 'med', 'på'];

  const templates = [
    () => {
      const adj = findPartner(WORDS_BY_POS.adjBase, 3);
      const noun = adj ? findPartner(WORDS_BY_POS.nounSgN, MAX_SYLLABLES - adj.syllables) : null;
      return adj && noun
        ? makeCandidate({ text: `${capitalize(adj.word)} ${noun.word}!`, kind: 'BEK-udråb', track: adj.tracks[0] })
        : null;
    },
    () => {
      const adjT = findPartner(WORDS_BY_POS.adjT, 3);
      const nounT = adjT ? findPartner(WORDS_BY_POS.nounSgT, MAX_SYLLABLES - adjT.syllables) : null;
      return adjT && nounT
        ? makeCandidate({ text: `${capitalize(adjT.word)} ${nounT.word}!`, kind: 'BEK-udråb', track: nounT.tracks[0] })
        : null;
    },
    () => {
      const n1 = findPartner(SAFE_NOUN_TOPICS, 2);
      const n2 = n1 ? findPartner(SAFE_NOUN_TOPICS, MAX_SYLLABLES - 1 - n1.syllables) : null;
      return n1 && n2 && n1.word !== n2.word
        ? makeCandidate({ text: `${capitalize(n1.word)} og ${n2.word}!`, kind: 'BEK-udråb', track: n1.tracks[0] })
        : null;
    },
    () => {
      const verb = findPartner(ACTION_VERBS, 3);
      const noun = verb ? findPartner(SAFE_NOUN_TOPICS, MAX_SYLLABLES - verb.syllables) : null;
      return verb && noun
        ? makeCandidate({ text: `${capitalize(verb.word)} ${noun.word}!`, kind: 'BEK-udråb', track: noun.tracks[0] })
        : null;
    },
    () => {
      const prep = pickRandom(shortPreps);
      const noun = findPartner(SAFE_NOUN_TOPICS, MAX_SYLLABLES - 1);
      return noun
        ? makeCandidate({ text: `${capitalize(prep)} ${noun.word}!`, kind: 'BEK-udråb', track: noun.tracks[0] })
        : null;
    }
  ];

  if (allowDeviations) {
    templates.push(() => buildDeviationAtom());
  }

  for (let tries = 0; tries < 8; tries += 1) {
    const res = pickRandom(templates)();
    if (res && countSyllables(res.text) <= MAX_SYLLABLES) return res;
  }
  return makeCandidate({ text: 'I praksis!', kind: 'BEK-udråb' });
}

function buildDeviationAtom() {
  const devNounsSgN = BEK114_MODEL.deviations.filter((d) => d.pos === 'navneord' && d.form === 'ental-n');
  const devNounsSgT = BEK114_MODEL.deviations.filter((d) => d.pos === 'navneord' && d.form === 'ental-t');
  const devAdjBase = BEK114_MODEL.deviations.filter((d) => d.pos === 'tillægsord' && d.form === 'grundform');
  const devVerbPres = BEK114_MODEL.deviations.filter((d) => d.pos === 'udsagnsord' && d.form === 'nutid');

  const roll = Math.random();
  if (roll < 0.35 && devNounsSgN.length > 0 && devAdjBase.length > 0) {
    const adj = findPartner(devAdjBase, 3);
    const noun = adj ? findPartner(devNounsSgN, MAX_SYLLABLES - adj.syllables) : null;
    if (adj && noun) {
      return makeCandidate({
        text: `${capitalize(adj.word)} ${noun.word}!`,
        kind: '§ 5-udråb',
        strict: false,
        deviationWords: [adj.word, noun.word]
      });
    }
  }
  if (roll < 0.7 && devNounsSgT.length > 0) {
    const nounT = findPartner(devNounsSgT, MAX_SYLLABLES - 1);
    if (nounT) {
      return makeCandidate({
        text: `Et ${nounT.word}!`,
        kind: '§ 5-udråb',
        strict: false,
        deviationWords: [nounT.word]
      });
    }
  }
  const verb = findPartner(devVerbPres, 3);
  const obj = verb ? findPartner(SAFE_NOUN_TOPICS, MAX_SYLLABLES - verb.syllables) : null;
  if (verb && obj) {
    return makeCandidate({
      text: `${capitalize(verb.word)} ${obj.word}!`,
      kind: '§ 5-udråb',
      strict: false,
      deviationWords: [verb.word]
    });
  }
  return null;
}

/**
 * Trin 2-pulje med skæve citater og atom-udråb, der undgår tidligere brugte tekster.
 */
function buildFallbackCandidates(allowDeviations, avoidSet) {
  const pool = [];
  const seenLocal = new Set();

  const unseenPhrases = SHORT_PHRASES.filter((p) => !avoidSet.has(`${capitalize(p.text)}!`));
  const phraseSource = unseenPhrases.length > 0 ? unseenPhrases : SHORT_PHRASES;

  for (let i = 0; i < Math.min(4, phraseSource.length); i += 1) {
    const phrase = pickRandom(phraseSource);
    const text = `${capitalize(phrase.text)}!`;
    if (!seenLocal.has(text)) {
      seenLocal.add(text);
      pool.push(makeCandidate({ text, kind: 'BEK-citat', track: phrase.track, weight: 2 }));
    }
  }

  let atomCount = 0;
  for (let attempt = 0; attempt < 24 && atomCount < 6; attempt += 1) {
    const atom = buildAtomCallout(allowDeviations);
    if (countSyllables(atom.text) > MAX_SYLLABLES) continue;
    if (avoidSet.has(atom.text) || seenLocal.has(atom.text)) continue;
    seenLocal.add(atom.text);
    pool.push({ ...atom, weight: atom.strict ? 2 : 3 });
    atomCount += 1;
  }

  if (pool.length === 0) {
    for (let i = 0; i < 4; i += 1) {
      const atom = buildAtomCallout(allowDeviations);
      pool.push({ ...atom, weight: atom.strict ? 2 : 3 });
    }
  }

  const valid = pool.filter((c) => countSyllables(c.text) <= MAX_SYLLABLES);
  const unseen = valid.filter((c) => !avoidSet.has(c.text));
  return unseen.length > 0 ? unseen : valid;
}

/**
 * Genererer et kort banko-opråb (maks. 5 stavelser) for tallet n (1-90).
 * Prioriterer usete rim og BEK-tal før skæve BEK-udråb.
 * @param {number} n - Bankotal 1..90
 * @param {{ strict?: boolean, avoidTexts?: string[] }} options
 */
export function generateCallout(n, options = {}) {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > 90) {
    throw new RangeError(`Ugyldigt bankotal: ${n}. Skal være 1–90.`);
  }

  const strict = options.strict !== false;
  const allowDeviations = !strict;
  const avoidSet = new Set(options.avoidTexts || []);

  // Trin 1: Rim & BEK-tal først
  const priorityPool = [];
  const gems = (CURATED_GEMS[num] || []).filter((g) => (strict ? g.strict : true));
  for (const g of gems) {
    priorityPool.push({ ...g, weight: g.strict === false ? 5 : 4, deviationWords: g.deviationWords || [] });
  }
  for (const r of buildRhymeCallouts(num, allowDeviations)) {
    priorityPool.push({ ...r, weight: r.kind.startsWith('§ 5') ? 4 : 3 });
  }

  const validPriority = priorityPool.filter((c) => countSyllables(c.text) <= MAX_SYLLABLES);
  const unseenPriority = validPriority.filter((c) => !avoidSet.has(c.text));

  // Trin 2: Skæve BEK-udråb når tallet ikke har flere usete rim
  let activePool = unseenPriority;
  if (activePool.length === 0) {
    const fallback = buildFallbackCandidates(allowDeviations, avoidSet);
    activePool = fallback.length > 0 ? fallback : validPriority;
  }
  if (activePool.length === 0) {
    activePool = [buildAtomCallout(allowDeviations)];
  }

  const chosen = pickWeighted(activePool);
  const notes = chosen.strict ? [] : buildDeviationNotes(chosen.deviationWords || []);

  return {
    number: num,
    padded: formatNumber(num),
    spoken: getSpokenNumber(num),
    text: chosen.text,
    kind: chosen.kind,
    track: chosen.track,
    trackLabel: TRACK_LABELS[chosen.track] || 'BEK 114',
    strictUsed: chosen.strict !== false,
    deviationWords: chosen.deviationWords || [],
    notes
  };
}

/**
 * Validerer at alle ord i et opråb stammer fra BEK nr 114 (eller dokumenterede § 5-fravigelser).
 */
export function validateCallout(callout, strict = true) {
  const tokens = callout.text.match(/[A-Za-zÆØÅæøåÉé][A-Za-zÆØÅæøåÉé0-9’'-]*|\d+/g) || [];
  const unknown = [];
  const deviationsFound = [];

  for (const rawTok of tokens) {
    if (/^\d+$/.test(rawTok)) {
      if (!ALLOWED_NUMBERS.has(rawTok)) unknown.push(rawTok);
      continue;
    }

    const key = rawTok.toLowerCase();
    if (WORD_MAP.has(key)) continue;

    if (!strict && DEVIATION_MAP.has(key)) {
      deviationsFound.push(key);
      continue;
    }

    unknown.push(rawTok);
  }

  const missingNotes =
    !strict && deviationsFound.length > 0 && (!callout.notes || callout.notes.length === 0);

  return {
    ok: unknown.length === 0 && !missingNotes,
    unknown,
    deviationsFound,
    missingNotes
  };
}
