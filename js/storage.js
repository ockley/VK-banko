export const STORAGE_KEY = 'vk-julebanko-state-v1';

/**
 * Henter gemt banko-tilstand fra localStorage med validering.
 * Returnerer null hvis intet gyldigt er gemt.
 */
export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter((n) => Number.isInteger(n) && n >= 1 && n <= 90)
      : [];

    const usedTexts = Array.isArray(parsed.usedTexts)
      ? parsed.usedTexts.filter((t) => typeof t === 'string')
      : [];

    const currentCallout =
      parsed.currentCallout && Number.isInteger(parsed.currentCallout.number)
        ? parsed.currentCallout
        : null;

    if (currentCallout && typeof currentCallout.text === 'string' && !usedTexts.includes(currentCallout.text)) {
      usedTexts.push(currentCallout.text);
    }

    const calloutsByNumber = {};
    if (parsed.calloutsByNumber && typeof parsed.calloutsByNumber === 'object') {
      for (const [k, v] of Object.entries(parsed.calloutsByNumber)) {
        const num = Number(k);
        if (
          Number.isInteger(num) &&
          num >= 1 &&
          num <= 90 &&
          v &&
          Number.isInteger(v.number) &&
          typeof v.text === 'string'
        ) {
          calloutsByNumber[num] = v;
        }
      }
    }

    if (currentCallout && !calloutsByNumber[currentCallout.number]) {
      calloutsByNumber[currentCallout.number] = currentCallout;
    }

    return {
      strict: typeof parsed.strict === 'boolean' ? parsed.strict : true,
      history,
      usedTexts,
      currentCallout,
      calloutsByNumber
    };
  } catch {
    return null;
  }
}

/**
 * Gemmer et øjebliksbillede af spillet til localStorage.
 */
export function savePersistedState(snapshot) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignorer hvis browserens storage er utilgængelig eller fuld
  }
}
