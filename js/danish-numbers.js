import { BEK114_MODEL } from '../data/bek114-model.js';

export const MAX_SYLLABLES = 5;

const WORD_SYLLABLES = new Map(
  BEK114_MODEL.words.map((w) => [w.word, w.syllables])
);

const DEVIATION_SYLLABLES = new Map(
  BEK114_MODEL.deviations.map((d) => [d.word, d.syllables])
);

const ONES_SPOKEN = {
  1: 'en',
  2: 'to',
  3: 'tre',
  4: 'fire',
  5: 'fem',
  6: 'seks',
  7: 'syv',
  8: 'otte',
  9: 'ni'
};

const TEENS_SPOKEN = {
  10: 'ti',
  11: 'elleve',
  12: 'tolv',
  13: 'tretten',
  14: 'fjorten',
  15: 'femten',
  16: 'seksten',
  17: 'sytten',
  18: 'atten',
  19: 'nitten'
};

const TENS_SPOKEN = {
  20: 'tyve',
  30: 'tredive',
  40: 'fyrre',
  50: 'halvtreds',
  60: 'tres',
  70: 'halvfjerds',
  80: 'firs',
  90: 'halvfems'
};

const ONE_SYLLABLE_NUMBERS = new Set([1, 2, 3, 5, 6, 7, 9, 10, 12, 60, 80]);
const TWO_SYLLABLE_NUMBERS = new Set([
  4, 8, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 70, 90
]);

/**
 * Formaterer et bankotal med foranstillet nul (fx 8 -> "08").
 * @param {number} n
 * @returns {string}
 */
export function formatNumber(n) {
  return String(n).padStart(2, '0');
}

/**
 * Returnerer den danske udtale af et bankotal fra 1 til 90.
 * @param {number} n
 * @returns {string}
 */
export function getSpokenNumber(n) {
  const num = Number(n);
  if (!Number.isInteger(num) || num < 1 || num > 90) return '';
  if (num < 10) return ONES_SPOKEN[num];
  if (num < 20) return TEENS_SPOKEN[num];

  const tens = Math.floor(num / 10) * 10;
  const ones = num % 10;
  if (ones === 0) return TENS_SPOKEN[tens];
  return `${ONES_SPOKEN[ones]}og${TENS_SPOKEN[tens]}`;
}

/**
 * Finder rim-nøgler og den udtalte endelse for et tal.
 * På danske sammensatte tal (21-89) udtales tieren sidst (fx niogfyrre -> fyrre).
 * @param {number} n
 * @returns {{ rhymes: string[], spokenEnd: string }}
 */
export function getRhymeTargets(n) {
  const num = Number(n);
  const { ones, teens, tens } = BEK114_MODEL.numberRhymes;

  if (num < 10) {
    return {
      rhymes: ones[num]?.rhymes || [],
      spokenEnd: num === 1 ? 'en / et' : ONES_SPOKEN[num]
    };
  }
  if (num < 20) {
    return {
      rhymes: teens[num]?.rhymes || [],
      spokenEnd: TEENS_SPOKEN[num]
    };
  }

  const tenPart = Math.floor(num / 10) * 10;
  return {
    rhymes: tens[tenPart]?.rhymes || [],
    spokenEnd: TENS_SPOKEN[tenPart]
  };
}

function countFallbackSyllables(token) {
  if (token === '§') return 3;
  if (/^\d+$/.test(token)) {
    const n = Number(token);
    if (ONE_SYLLABLE_NUMBERS.has(n)) return 1;
    if (TWO_SYLLABLE_NUMBERS.has(n)) return 2;
    if (n === 11) return 3;
    return 2;
  }
  const groups = token.toLowerCase().match(/[aeiouyæøåé]+/g);
  return Math.max(1, groups ? groups.length : 1);
}

/**
 * Tæller det samlede antal danske stavelser i et banko-udråb.
 * @param {string} text
 * @returns {number}
 */
export function countSyllables(text) {
  const tokens = text.match(/§|[A-Za-zÆØÅæøåÉé][A-Za-zÆØÅæøåÉé0-9’'-]*|\d+/g) || [];
  let total = 0;

  for (const tok of tokens) {
    const key = tok.toLowerCase();
    const known = WORD_SYLLABLES.get(key) ?? DEVIATION_SYLLABLES.get(key);
    total += known ?? countFallbackSyllables(tok);
  }
  return total;
}
