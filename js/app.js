import { formatNumber } from './danish-numbers.js';
import { createGameStore } from './game-store.js';
import { loadPersistedState, savePersistedState } from './storage.js';

const DEFAULT_INPUT_HINT = 'Tast 2 cifre (01–90) eller 1 ciffer + OK';
const RESET_CONFIRM_MS = 4000;

const els = {
  modeToggle: document.getElementById('modeToggle'),
  modeLabel: document.getElementById('modeLabel'),
  openBoardBtn: document.getElementById('openBoardBtn'),
  boardCount: document.getElementById('boardCount'),
  kindBadge: document.getElementById('kindBadge'),
  trackBadge: document.getElementById('trackBadge'),
  calloutBody: document.getElementById('calloutBody'),
  heroNumber: document.getElementById('heroNumber'),
  heroSpoken: document.getElementById('heroSpoken'),
  calloutText: document.getElementById('calloutText'),
  deviationNote: document.getElementById('deviationNote'),
  rerollBtn: document.getElementById('rerollBtn'),
  drawBtn: document.getElementById('drawBtn'),
  drawBtnLabel: document.getElementById('drawBtnLabel'),
  historyPills: document.getElementById('historyPills'),
  digitBufferBox: document.getElementById('digitBufferBox'),
  digitSlot1: document.getElementById('digitSlot1'),
  digitSlot2: document.getElementById('digitSlot2'),
  inputHint: document.getElementById('inputHint'),
  backspaceBtn: document.getElementById('backspaceBtn'),
  confirmBtn: document.getElementById('confirmBtn'),
  boardDialog: document.getElementById('boardDialog'),
  closeBoardBtn: document.getElementById('closeBoardBtn'),
  boardGridDesktop: document.getElementById('boardGridDesktop'),
  boardGridModal: document.getElementById('boardGridModal'),
  boardStatusDesktop: document.getElementById('boardStatusDesktop'),
  boardStatusModal: document.getElementById('boardStatusModal'),
  editDesktopBtn: document.getElementById('editDesktopBtn'),
  editModalBtn: document.getElementById('editModalBtn'),
  editHintDesktop: document.getElementById('editHintDesktop'),
  editHintModal: document.getElementById('editHintModal'),
  resetDesktopBtn: document.getElementById('resetDesktopBtn'),
  resetModalBtn: document.getElementById('resetModalBtn'),
  digitButtons: [...document.querySelectorAll('[data-digit]')]
};

const ui = {
  buffer: '',
  editMode: false,
  confirmResetPending: false,
  confirmResetTimer: null
};

const store = createGameStore({
  storage: { load: loadPersistedState, save: savePersistedState },
  onChange: (gameState, meta) => renderAll(gameState, meta)
});

function clearResetConfirmation() {
  ui.confirmResetPending = false;
  if (ui.confirmResetTimer) {
    clearTimeout(ui.confirmResetTimer);
    ui.confirmResetTimer = null;
  }
}

function showInputError(message) {
  els.digitBufferBox.classList.remove('is-error');
  void els.digitBufferBox.offsetWidth;
  els.digitBufferBox.classList.add('is-error');
  els.inputHint.textContent = message;
  els.inputHint.classList.add('is-error');
  ui.buffer = '';
  renderBuffer();
}

function resetInputHint() {
  els.inputHint.textContent = DEFAULT_INPUT_HINT;
  els.inputHint.classList.remove('is-error');
}

function submitBufferedNumber() {
  const val = Number(ui.buffer);
  if (val < 1 || val > 90) {
    showInputError(`Ugyldigt tal (${ui.buffer}) — tast mellem 01 og 90`);
    return;
  }

  if (store.isDrawn(val)) {
    navigator.vibrate?.([40, 40, 40]);
    showInputError(`${formatNumber(val)} er allerede trukket!`);
    return;
  }

  resetInputHint();
  ui.buffer = '';
  renderBuffer();
  clearResetConfirmation();
  store.callNumber(val, { addToHistory: true });
}

function handleDigitInput(digit) {
  resetInputHint();
  if (ui.buffer.length >= 2) ui.buffer = '';
  ui.buffer += digit;
  renderBuffer();

  if (ui.buffer.length === 2) {
    submitBufferedNumber();
  }
}

function handleBackspace() {
  resetInputHint();
  if (ui.buffer.length > 0) {
    ui.buffer = ui.buffer.slice(0, -1);
    renderBuffer();
  }
}

function handleConfirm() {
  if (!ui.buffer) return;
  submitBufferedNumber();
}

function handleDrawRandom() {
  clearResetConfirmation();
  ui.buffer = '';
  renderBuffer();
  const drawn = store.drawRandom();
  if (!drawn) {
    els.inputHint.textContent = 'Alle 90 tal er trukket!';
    els.inputHint.classList.remove('is-error');
  } else {
    resetInputHint();
  }
}

function handleToggleEditMode() {
  clearResetConfirmation();
  ui.editMode = !ui.editMode;
  renderBoards(store.getState());
}

function handleResetGame() {
  if (store.hasProgress() && !ui.confirmResetPending) {
    ui.confirmResetPending = true;
    renderResetButtons();
    ui.confirmResetTimer = setTimeout(() => {
      clearResetConfirmation();
      renderResetButtons();
    }, RESET_CONFIRM_MS);
    return;
  }

  clearResetConfirmation();
  ui.buffer = '';
  ui.editMode = false;
  resetInputHint();
  store.resetGame();
  if (els.boardDialog.open) els.boardDialog.close();
}

function renderBuffer() {
  const d1 = ui.buffer[0] ?? '';
  const d2 = ui.buffer[1] ?? '';

  els.digitSlot1.textContent = d1 || '_';
  els.digitSlot1.classList.toggle('is-empty', !d1);

  els.digitSlot2.textContent = d2 || '_';
  els.digitSlot2.classList.toggle('is-empty', !d2);
}

function renderModeSwitch(gameState) {
  const isDeviationMode = !gameState.strict;
  els.modeToggle.setAttribute('aria-checked', String(isDeviationMode));
  els.modeLabel.textContent = isDeviationMode ? '§ 5-fravigelse' : 'Striks BEK';
}

function renderCallout(gameState, { animateCard = false } = {}) {
  const c = gameState.currentCallout;
  if (!c) {
    els.calloutBody.classList.add('is-empty');
    els.heroNumber.textContent = '--';
    els.heroSpoken.textContent = 'Klar til banko';
    els.calloutText.innerHTML =
      'Tast et tal i bunden (fx <strong>08</strong> eller <strong>46</strong>) eller træk fra tromlen.';
    els.kindBadge.textContent = 'BEK nr 114';
    els.kindBadge.classList.remove('is-deviation');
    els.trackBadge.textContent = 'Visuel Kommunikation';
    els.deviationNote.hidden = true;
    els.deviationNote.textContent = '';
    els.rerollBtn.disabled = true;
    return;
  }

  els.calloutBody.classList.remove('is-empty');
  if (animateCard) {
    els.calloutBody.classList.remove('pop-in');
    void els.calloutBody.offsetWidth;
    els.calloutBody.classList.add('pop-in');
  }

  els.heroNumber.textContent = c.padded;
  els.heroSpoken.textContent = c.spoken;
  els.calloutText.textContent = c.text;
  els.kindBadge.textContent = c.kind;
  els.kindBadge.classList.toggle('is-deviation', !c.strictUsed);
  els.trackBadge.textContent = c.trackLabel;
  els.rerollBtn.disabled = false;

  const hasNotes = c.notes && c.notes.length > 0;
  els.deviationNote.hidden = !hasNotes;
  els.deviationNote.textContent = hasNotes ? c.notes.join(' ') : '';
}

function renderHistory(gameState) {
  if (gameState.history.length === 0) {
    els.historyPills.innerHTML = '<span class="history-empty">Ingen tal råbt op endnu</span>';
    return;
  }

  const currentNum = gameState.currentCallout?.number;
  els.historyPills.innerHTML = '';
  for (const num of gameState.history) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-pill';
    if (num === currentNum) btn.classList.add('is-current');
    btn.textContent = formatNumber(num);
    btn.title = `Vis opråb for ${formatNumber(num)}`;
    btn.addEventListener('click', () => {
      clearResetConfirmation();
      store.recallNumber(num);
    });
    els.historyPills.appendChild(btn);
  }
}

function renderResetButtons() {
  const label = ui.confirmResetPending ? 'Bekræft nyt spil?' : 'Nyt spil';
  for (const btn of [els.resetDesktopBtn, els.resetModalBtn]) {
    btn.textContent = label;
    btn.classList.toggle('is-confirming', ui.confirmResetPending);
  }
}

function renderBoardGrid(container, gameState) {
  const currentNum = gameState.currentCallout?.number;
  if (container.childElementCount !== 90) {
    container.innerHTML = '';
    for (let i = 1; i <= 90; i += 1) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'board-cell';
      btn.dataset.num = String(i);
      btn.textContent = formatNumber(i);
      btn.addEventListener('click', () => {
        clearResetConfirmation();
        if (ui.editMode) {
          store.toggleManualNumber(i);
          return;
        }
        if (store.isDrawn(i)) {
          store.recallNumber(i);
        } else {
          store.callNumber(i, { addToHistory: true });
        }
        if (els.boardDialog.open) els.boardDialog.close();
      });
      container.appendChild(btn);
    }
  }

  container.classList.toggle('is-editing', ui.editMode);
  for (const cell of container.children) {
    const n = Number(cell.dataset.num);
    cell.classList.toggle('is-drawn', gameState.drawnSet.has(n));
    cell.classList.toggle('is-current', n === currentNum);
  }
}

function renderBoards(gameState) {
  const count = gameState.drawnSet.size;
  els.boardCount.textContent = `${count}/90`;
  els.boardStatusDesktop.textContent = `${count} af 90 tal trukket`;
  els.boardStatusModal.textContent = `${count} af 90 tal trukket`;

  const remaining = 90 - count;
  els.drawBtn.disabled = remaining === 0;
  els.drawBtnLabel.textContent = remaining === 0 ? 'Alle 90 trukket' : 'Træk tal';

  for (const btn of [els.editDesktopBtn, els.editModalBtn]) {
    btn.setAttribute('aria-pressed', String(ui.editMode));
    const label = btn.querySelector('.btn-label');
    if (label) {
      label.textContent = ui.editMode ? 'Færdig' : 'Ret tal';
    }
  }
  els.editHintDesktop.hidden = !ui.editMode;
  els.editHintModal.hidden = !ui.editMode;

  renderResetButtons();
  renderBoardGrid(els.boardGridDesktop, gameState);
  renderBoardGrid(els.boardGridModal, gameState);
}

function renderAll(gameState, meta = {}) {
  renderModeSwitch(gameState);
  renderBuffer();
  renderCallout(gameState, meta);
  renderHistory(gameState);
  renderBoards(gameState);
}

function bindEvents() {
  for (const btn of els.digitButtons) {
    btn.addEventListener('click', () => handleDigitInput(btn.dataset.digit));
  }

  els.backspaceBtn.addEventListener('click', handleBackspace);
  els.confirmBtn.addEventListener('click', handleConfirm);
  els.drawBtn.addEventListener('click', handleDrawRandom);
  els.rerollBtn.addEventListener('click', () => {
    clearResetConfirmation();
    store.reroll();
  });
  els.modeToggle.addEventListener('click', () => {
    clearResetConfirmation();
    store.toggleStrictMode();
  });
  els.editDesktopBtn.addEventListener('click', handleToggleEditMode);
  els.editModalBtn.addEventListener('click', handleToggleEditMode);
  els.resetDesktopBtn.addEventListener('click', handleResetGame);
  els.resetModalBtn.addEventListener('click', handleResetGame);

  els.openBoardBtn.addEventListener('click', () => {
    if (typeof els.boardDialog.showModal === 'function') {
      els.boardDialog.showModal();
    }
  });

  els.closeBoardBtn.addEventListener('click', () => els.boardDialog.close());

  els.boardDialog.addEventListener('close', () => {
    clearResetConfirmation();
    ui.editMode = false;
    renderBoards(store.getState());
  });

  els.boardDialog.addEventListener('click', (event) => {
    if (event.target === els.boardDialog) els.boardDialog.close();
  });

  window.addEventListener('keydown', (event) => {
    if (els.boardDialog.open) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault();
      handleDigitInput(event.key);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      handleBackspace();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      handleConfirm();
    } else if (event.key === ' ') {
      event.preventDefault();
      clearResetConfirmation();
      store.reroll();
    } else if (event.key.toLowerCase() === 't') {
      event.preventDefault();
      handleDrawRandom();
    }
  });
}

bindEvents();
renderAll(store.getState(), { animateCard: false });
