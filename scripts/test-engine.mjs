import assert from 'node:assert/strict';
import {
  countSyllables,
  formatNumber,
  generateCallout,
  getSpokenNumber,
  validateCallout
} from '../js/callout-engine.js';
import { createGameStore } from '../js/game-store.js';

assert.equal(formatNumber(8), '08');
assert.equal(formatNumber(46), '46');
assert.equal(getSpokenNumber(8), 'otte');
assert.equal(getSpokenNumber(46), 'seksogfyrre');
assert.equal(getSpokenNumber(70), 'halvfjerds');

let strictCount = 0;
let strictErrors = 0;
let overSyllables = 0;

for (let n = 1; n <= 90; n += 1) {
  const seen = [];
  for (let i = 0; i < 15; i += 1) {
    const callout = generateCallout(n, { strict: true, avoidTexts: seen });
    seen.push(callout.text);
    const check = validateCallout(callout, true);
    const syl = countSyllables(callout.text);
    strictCount += 1;
    if (!check.ok) {
      strictErrors += 1;
      console.error(`STRIKS FEJL [${n}]: "${callout.text}"`, check);
    }
    if (syl > 5) {
      overSyllables += 1;
      console.error(`FOR LANG [${n}] (${syl} stav.): "${callout.text}"`);
    }
  }
}

let flexCount = 0;
let flexErrors = 0;
let flexWithNotes = 0;

for (let n = 1; n <= 90; n += 1) {
  const seen = [];
  for (let i = 0; i < 10; i += 1) {
    const callout = generateCallout(n, { strict: false, avoidTexts: seen });
    seen.push(callout.text);
    const check = validateCallout(callout, false);
    const syl = countSyllables(callout.text);
    flexCount += 1;
    if (callout.notes.length > 0) flexWithNotes += 1;
    if (!check.ok) {
      flexErrors += 1;
      console.error(`§ 5 FEJL [${n}]: "${callout.text}"`, check);
    }
    if (syl > 5) {
      overSyllables += 1;
      console.error(`FOR LANG § 5 [${n}] (${syl} stav.): "${callout.text}"`);
    }
  }
}

console.log(`Testet striks:         ${strictCount} opråb (${strictErrors} fejl)`);
console.log(`Testet § 5-fravigelse: ${flexCount} opråb (${flexErrors} fejl, ${flexWithNotes} med § 5-note)`);
console.log(`Over 5 stavelser:      ${overSyllables}`);

assert.equal(strictErrors, 0, 'Forventede 0 fejl i striks tilstand');
assert.equal(flexErrors, 0, 'Forventede 0 fejl i § 5-fravigelse');
assert.equal(overSyllables, 0, 'Forventede 0 opråb over 5 stavelser');

// Regressionstest for danske sammensatte tal (fx 49 = niogfyrre, 79 = nioghalvfjerds)
for (const [num, expectedSuffix] of [
  [49, 'fyrre'],
  [79, 'halvfjerds']
]) {
  for (const strict of [true, false]) {
    for (let i = 0; i < 50; i += 1) {
      const c = generateCallout(num, { strict });
      assert.notEqual(c.kind, 'Endetal-rim', `${num} må aldrig bruge Endetal-rim`);
      assert.ok(!c.text.includes('Samtidig'), `${num} må ikke rime via 'Samtidig'`);
      if (c.kind.startsWith('Rim på') || c.kind.startsWith('§ 5-rim på')) {
        assert.ok(
          c.kind.endsWith(expectedSuffix),
          `Forventede rim på '${expectedSuffix}' for ${num}, men fik '${c.kind}' (${c.text})`
        );
      }
    }
  }
}

// Regressionstest: Første kald på tal med rim skal altid give et rim eller BEK-tal
for (const n of [2, 6, 9, 20, 40, 49, 70, 79, 80, 90]) {
  for (let i = 0; i < 20; i += 1) {
    const c = generateCallout(n, { strict: true, avoidTexts: [] });
    assert.ok(
      c.kind !== 'BEK-udråb' && c.kind !== 'BEK-citat',
      `Forventede rim/BEK-tal på første kald for ${n}, men fik '${c.kind}': ${c.text}`
    );
  }
}

// Fuld 90-tals spil-simulation med global huskeliste (Striks BEK)
const shuffled = Array.from({ length: 90 }, (_, idx) => idx + 1).sort(() => Math.random() - 0.5);
const globalUsed = new Set();
for (const n of shuffled) {
  const c = generateCallout(n, { strict: true, avoidTexts: [...globalUsed] });
  const check = validateCallout(c, true);
  assert.equal(check.ok, true, `Spil-simulation fejlede ordvalidering på ${n}: ${c.text}`);
  assert.ok(countSyllables(c.text) <= 5, `Spil-simulation overskred 5 stavelser på ${n}: ${c.text}`);
  globalUsed.add(c.text);
}
console.log(`90-tals spil-simulation: ${globalUsed.size} unikke opråb ud af 90 tal`);
assert.ok(
  globalUsed.size >= 85,
  `Forventede mindst 85 unikke opråb på 90 tal, men fik ${globalUsed.size}`
);

// Unit-tests for createGameStore (callNumber, toggleManualNumber, resetGame, global huskeliste)
let savedSnapshot = null;
const store = createGameStore({
  storage: {
    load: () => null,
    save: (snap) => {
      savedSnapshot = snap;
    }
  }
});

const c40 = store.callNumber(40);
assert.equal(store.isDrawn(40), true);
assert.equal(store.isDrawn(8), false);
assert.deepEqual(store.getState().history, [40]);
assert.equal(store.getState().usedTexts.has(c40.text), true);
assert.equal(savedSnapshot.history[0], 40);
assert.equal(savedSnapshot.calloutsByNumber[40].text, c40.text);

// Skift til et andet tal, og hent derefter 40 frem igen -> skal vise samme opråb uden at forbruge nyt udtryk
store.callNumber(70);
const usedCountBeforeRecall = store.getState().usedTexts.size;
const recalled40 = store.recallNumber(40);
assert.equal(recalled40.text, c40.text);
assert.equal(store.getState().currentCallout.number, 40);
assert.equal(store.getState().usedTexts.size, usedCountBeforeRecall);

// Manuel tilføjelse af 8 uden at råbe op eller bruge tekst
const usedCountBeforeManual = store.getState().usedTexts.size;
store.toggleManualNumber(8);
assert.equal(store.isDrawn(8), true);
assert.equal(store.getState().currentCallout.number, 40);
assert.equal(store.getState().usedTexts.size, usedCountBeforeManual);

// Manuel fjernelse af det aktive tal 40 rydder currentCallout og gemt opråb
store.toggleManualNumber(40);
assert.equal(store.isDrawn(40), false);
assert.equal(store.getState().calloutsByNumber.has(40), false);
assert.equal(store.getState().currentCallout, null);

// Nyt spil nulstiller hele tilstanden
store.resetGame();
assert.equal(store.getState().drawnSet.size, 0);
assert.equal(store.getState().history.length, 0);
assert.equal(store.getState().usedTexts.size, 0);
assert.equal(store.getState().calloutsByNumber.size, 0);
assert.equal(store.getState().currentCallout, null);
console.log('Unit-tests for game-store: bestået');

console.log('\nEksempler (striks):');
for (const n of [2, 6, 8, 15, 40, 49, 70, 79]) {
  const c = generateCallout(n, { strict: true });
  console.log(`  ${c.padded} (${c.spoken}) [${c.kind}, ${countSyllables(c.text)} stav.]: ${c.text}`);
}

console.log('\nEksempler (§ 5-fravigelse):');
for (const n of [3, 50, 60]) {
  let picked = null;
  for (let i = 0; i < 20; i += 1) {
    const c = generateCallout(n, { strict: false });
    if (c.notes.length > 0) {
      picked = c;
      break;
    }
  }
  if (picked) {
    console.log(`  ${picked.padded} (${picked.spoken}) [${picked.kind}, ${countSyllables(picked.text)} stav.]: ${picked.text}`);
    console.log(`     -> ${picked.notes.join(' ')}`);
  }
}
