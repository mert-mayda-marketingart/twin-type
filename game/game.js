'use strict';

const BASE_POINTS = 100;
const STREAK_WINDOW = 8_000;
const MATCH_HOLD = 720;
const RECORD_KEY = 'twin-type.personal-best';
const VOWELS = ['A', 'E', 'I', 'O', 'U'];
const element = (id) => document.getElementById(id);
const number = new Intl.NumberFormat('en-US');

function personalBest() {
  try {
    const value = Number(localStorage.getItem(RECORD_KEY));
    return Number.isInteger(value) && value >= 0 && value <= puzzles.length ? value : 0;
  } catch {
    return 0;
  }
}

let record = personalBest();
let round = newRound();
let rowViews = [];

function newRound() {
  return {
    index: 0,
    selected: null,
    confirmed: null,
    score: 0,
    streak: 0,
    best: 0,
    deadline: null,
    history: [],
  };
}

function multiplier(streak = round.streak) {
  return Math.max(1, streak);
}

function syncRecord() {
  if (round.best <= record) return;
  record = round.best;
  try {
    localStorage.setItem(RECORD_KEY, String(record));
  } catch {
    // The current game still keeps the record if storage is unavailable.
  }
}

function renderScore() {
  const current = multiplier();
  element('best-stat').textContent = record ? `${record}×` : '—';
  element('best-note').textContent = record > 0 && record === round.best ? 'Personal best · matched' : 'Personal best';
  element('score').textContent = number.format(round.score);
  element('factor').textContent = `${BASE_POINTS} base × ${current}`;
  element('award').textContent = `+${number.format(BASE_POINTS * current)} pts`;
  element('multiplier').textContent = `${current}×`;
}

function updateClock(now = Date.now()) {
  if (round.deadline !== null && now >= round.deadline) {
    const drops = 1 + Math.floor((now - round.deadline) / STREAK_WINDOW);
    round.streak = Math.max(0, round.streak - drops);
    round.deadline = round.streak > 0 ? round.deadline + drops * STREAK_WINDOW : null;
    renderScore();
  }

  const remaining = round.confirmed !== null
    ? STREAK_WINDOW
    : round.deadline === null ? null : Math.max(0, round.deadline - now);
  const finished = round.index === puzzles.length;
  element('clock').textContent = remaining === null ? '—' : `${Math.ceil(remaining / 1000)}s`;
  element('clock-fill').style.width = remaining === null ? '0%' : `${remaining / STREAK_WINDOW * 100}%`;
  element('streak-card').classList.toggle('low', remaining !== null && remaining < 2_000);
  element('next-drop').textContent = round.confirmed !== null
    ? 'Next puzzle'
    : finished
    ? 'Edition complete'
    : remaining === null
      ? 'Starts on next solve'
      : round.streak > 1
        ? `${multiplier()}× → ${multiplier(round.streak - 1)}×`
        : '1× · base points';
}

function renderSelection() {
  const matched = round.confirmed !== null;
  const hasLetter = round.selected !== null;
  element('words').classList.toggle('has-selection', hasLetter);
  for (const view of rowViews) {
    view.shared.textContent = round.selected ?? '';
    view.shared.classList.toggle('blank', !hasLetter);
    view.tileGroup.setAttribute('aria-label', hasLetter
      ? `${view.left}${round.selected}${view.right}`
      : `${view.left}, blank, ${view.right}`);
    view.feedback.classList.toggle('matched', matched);
    view.feedback.textContent = matched ? '✓ Matched' : hasLetter ? 'Read the clue' : '';
  }

  for (const key of element('keys').querySelectorAll('button')) {
    key.setAttribute('aria-pressed', String(key.textContent === round.selected));
    key.disabled = matched;
  }
  element('feedback').classList.toggle('earned', matched);
  element('feedback').textContent = matched
    ? `All clues matched · +${number.format(round.confirmed)} pts!`
    : hasLetter ? 'Try another vowel.' : 'Choose a vowel to fill every linked tile.';
}

function selectLetter(letter) {
  const puzzle = puzzles[round.index];
  if (!puzzle || round.confirmed !== null || !VOWELS.includes(letter)) return;
  round.selected = letter;
  if (letter === puzzle.answer) confirmMatch(puzzle);
  else renderSelection();
}

function createRow([left, right, clue], index) {
  const row = element('word-template').content.firstElementChild.cloneNode(true);
  const tileGroup = row.querySelector('.tiles');
  const [leftTile, shared, rightTile] = tileGroup.children;
  leftTile.textContent = left;
  rightTile.textContent = right;
  row.querySelector('.clue-number').textContent = `Clue ${index + 1}`;
  row.querySelector('.clue-text').textContent = clue;
  return { row, left, right, tileGroup, shared, feedback: row.querySelector('.clue-feedback') };
}

function closeHint() {
  element('hint-text').hidden = true;
  element('hint').setAttribute('aria-expanded', 'false');
  element('hint').textContent = 'Show a hint';
}

function renderPuzzle() {
  const puzzle = puzzles[round.index];
  element('puzzle-title').textContent = puzzle
    ? `Puzzle ${round.index + 1} of ${puzzles.length}`
    : 'Finished';
  for (const [index, dot] of [...element('progress').children].entries()) {
    dot.className = index < round.index ? 'done' : index === round.index ? 'current' : '';
  }
  element('puzzle').hidden = !puzzle;
  element('finished').hidden = Boolean(puzzle);
  element('hint').disabled = !puzzle;
  closeHint();
  if (!puzzle) {
    element('result').textContent = `${number.format(round.score)} points · Best this round ${round.best}×`;
    element('restart').focus();
    return;
  }
  rowViews = puzzle.rows.map(createRow);
  element('words').replaceChildren(...rowViews.map((view) => view.row));
  element('hint-text').textContent = puzzle.hint;
  renderSelection();
}

function renderHistory() {
  element('history-empty').hidden = round.history.length > 0;
  element('history').replaceChildren(...round.history.map(({ words, points }) => {
    const item = document.createElement('li');
    const bonus = document.createElement('b');
    item.append(words.join(' · '));
    bonus.textContent = `+${number.format(points)}`;
    item.append(bonus);
    return item;
  }));
}

function confirmMatch(puzzle) {
  const now = Date.now();
  updateClock(now);
  const points = BASE_POINTS * multiplier();
  round.score += points;
  round.streak++;
  round.best = Math.max(round.best, round.streak);
  syncRecord();
  round.history.unshift({
    words: puzzle.rows.map(([left, right]) => left + puzzle.answer + right),
    points,
  });
  round.confirmed = points;
  round.deadline = null;
  renderScore();
  renderHistory();
  renderSelection();
  updateClock(now);

  setTimeout(() => {
    round.index++;
    round.selected = null;
    round.confirmed = null;
    round.deadline = round.index < puzzles.length ? Date.now() + STREAK_WINDOW : null;
    renderPuzzle();
    updateClock();
    if (round.index < puzzles.length) element('keys').firstElementChild.focus();
  }, MATCH_HOLD);
}

function startRound() {
  round = newRound();
  renderScore();
  renderHistory();
  renderPuzzle();
  updateClock();
}

for (const letter of VOWELS) {
  const key = document.createElement('button');
  key.type = 'button';
  key.className = 'key';
  key.textContent = letter;
  key.addEventListener('click', () => selectLetter(letter));
  element('keys').append(key);
}
for (const _ of puzzles) {
  element('progress').append(document.createElement('span'));
}

element('restart').addEventListener('click', () => {
  startRound();
  element('keys').firstElementChild.focus();
});
element('hint').addEventListener('click', () => {
  const opening = element('hint-text').hidden;
  element('hint-text').hidden = !opening;
  element('hint').setAttribute('aria-expanded', String(opening));
  element('hint').textContent = opening ? 'Hide hint' : 'Show a hint';
});
window.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || round.index >= puzzles.length) return;
  const letter = event.key.toUpperCase();
  if (VOWELS.includes(letter)) selectLetter(letter);
});

startRound();
setInterval(updateClock, 100);
