import { generateCallout } from './callout-engine.js';

/**
 * Opretter en ren, DOM-fri spil-tilstandsstyring til banko-opråberen.
 * Håndterer historik, global huskeliste over brugte udtryk, manuel rettelse og nyt spil.
 */
export function createGameStore({ storage = null, onChange = null } = {}) {
  const initial = storage?.load?.();

  const initialCallouts = new Map();
  if (initial?.calloutsByNumber) {
    for (const [k, v] of Object.entries(initial.calloutsByNumber)) {
      initialCallouts.set(Number(k), v);
    }
  }

  const state = {
    strict: initial?.strict ?? true,
    currentCallout: initial?.currentCallout ?? null,
    history: [...(initial?.history ?? [])],
    drawnSet: new Set(initial?.history ?? []),
    usedTexts: new Set(initial?.usedTexts ?? []),
    calloutsByNumber: initialCallouts
  };

  function persist() {
    storage?.save?.({
      strict: state.strict,
      history: state.history,
      currentCallout: state.currentCallout,
      usedTexts: [...state.usedTexts],
      calloutsByNumber: Object.fromEntries(state.calloutsByNumber)
    });
  }

  function notify(meta = {}) {
    onChange?.(state, meta);
  }

  function isDrawn(num) {
    return state.drawnSet.has(num);
  }

  function callNumber(num, { addToHistory = true } = {}) {
    const callout = generateCallout(num, {
      strict: state.strict,
      avoidTexts: [...state.usedTexts]
    });

    state.usedTexts.add(callout.text);
    state.currentCallout = callout;
    state.calloutsByNumber.set(num, callout);

    if (addToHistory) {
      state.drawnSet.add(num);
      state.history = [num, ...state.history.filter((x) => x !== num)];
    }

    persist();
    notify({ animateCard: true });
    return callout;
  }

  /**
   * Viser et tals allerede gemte opråb uden at danne et nyt eller bruge af udtrykkene.
   * Hvis tallet blev sat manuelt uden opråb, dannes der ét første gang.
   */
  function recallNumber(num) {
    const saved = state.calloutsByNumber.get(num);
    if (!saved) {
      return callNumber(num, { addToHistory: false });
    }
    state.currentCallout = saved;
    persist();
    notify({ animateCard: true });
    return saved;
  }

  function getRemainingNumbers() {
    const remaining = [];
    for (let i = 1; i <= 90; i += 1) {
      if (!state.drawnSet.has(i)) remaining.push(i);
    }
    return remaining;
  }

  function drawRandom() {
    const remaining = getRemainingNumbers();
    if (remaining.length === 0) return null;
    const picked = remaining[Math.floor(Math.random() * remaining.length)];
    return callNumber(picked, { addToHistory: true });
  }

  function reroll() {
    if (!state.currentCallout) return null;
    return callNumber(state.currentCallout.number, { addToHistory: false });
  }

  function toggleStrictMode() {
    state.strict = !state.strict;
    if (state.currentCallout) {
      return callNumber(state.currentCallout.number, { addToHistory: false });
    }
    persist();
    notify({ animateCard: false });
    return null;
  }

  function toggleManualNumber(num) {
    if (!Number.isInteger(num) || num < 1 || num > 90) return;

    if (state.drawnSet.has(num)) {
      state.drawnSet.delete(num);
      state.history = state.history.filter((x) => x !== num);
      state.calloutsByNumber.delete(num);
      if (state.currentCallout?.number === num) {
        state.currentCallout = null;
      }
    } else {
      state.drawnSet.add(num);
      state.history = [num, ...state.history.filter((x) => x !== num)];
    }

    persist();
    notify({ animateCard: false });
  }

  function resetGame() {
    state.history = [];
    state.drawnSet.clear();
    state.currentCallout = null;
    state.usedTexts.clear();
    state.calloutsByNumber.clear();

    persist();
    notify({ animateCard: false });
  }

  function hasProgress() {
    return (
      state.drawnSet.size > 0 ||
      state.currentCallout !== null ||
      state.usedTexts.size > 0
    );
  }

  return {
    getState: () => state,
    isDrawn,
    getRemainingNumbers,
    hasProgress,
    callNumber,
    recallNumber,
    drawRandom,
    reroll,
    toggleStrictMode,
    toggleManualNumber,
    resetGame
  };
}
