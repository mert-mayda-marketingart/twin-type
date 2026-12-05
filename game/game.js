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

function renderBreakdown(id, factor, points) {
  const [description, formula, award] = element(id).children;
  if (points === undefined) {
    description.textContent = 'No correct choice yet.';
    formula.textContent = '';
    award.textContent = '—';
    return;
  }
  const earned = number.format(points);
  description.textContent = `${BASE_POINTS} base points. Streak multiplier ${factor}. ${earned} points.`;
  formula.textContent = `${BASE_POINTS} × ${factor} =`;
  award.textContent = `${earned} pts`;
}

function renderScore() {
  const nextFactor = multiplier();
  const lastSolve = round.history[0];
  element('best-stat').textContent = record;
  element('best-note').textContent = record > 0 && record === round.best ? 'Personal best · matched' : 'Personal best';
  element('score').textContent = number.format(round.score);
  element('next-points').hidden = round.history.length === puzzles.length;
  renderBreakdown('next-breakdown', nextFactor, BASE_POINTS * nextFactor);
  renderBreakdown('last-breakdown', lastSolve?.factor, lastSolve?.points);
  element('streak-count').textContent = round.streak;
}

function updateClock(now = performance.now()) {
  if (round.deadline !== null && now >= round.deadline) {
    const drops = 1 + Math.floor((now - round.deadline) / STREAK_WINDOW);
    round.streak = Math.max(0, round.streak - drops);
    round.deadline = round.streak > 0 ? round.deadline + drops * STREAK_WINDOW : null;
    renderScore();
  }

  const remaining = round.deadline === null ? null : round.deadline - now;
  element('clock').textContent = remaining === null ? '—' : `${Math.ceil(remaining / 1000)}s`;
  element('clock-fill').style.width = remaining === null ? '0%' : `${remaining / STREAK_WINDOW * 100}%`;
  element('streak-card').classList.toggle('low', remaining !== null && remaining < 2_000);
  if (remaining !== null) {
    element('next-drop').textContent = `${round.streak} → ${round.streak - 1} streak`;
  } else {
    element('next-drop').textContent = round.index === puzzles.length ? 'Edition complete' : 'Starts on solve';
  }
}

function announce(message) {
  element('game-announcement').textContent = message;
}

function describePuzzle() {
  return `${element('puzzle-title').textContent}. ${rowViews.length} words.`;
}

function renderSelection() {
  const matched = round.confirmed !== null;
  const hasLetter = round.selected !== null;
  element('words').classList.toggle('has-selection', hasLetter);
  for (const view of rowViews) {
    view.shared.textContent = round.selected ?? '';
    view.shared.classList.toggle('blank', !hasLetter);
    const pattern = hasLetter
      ? `${view.left}${round.selected}${view.right}`
      : `${view.left}, blank, ${view.right}`;
    view.tileGroup.setAttribute('aria-label', `${view.name}. ${pattern}`);
  }

  for (const key of element('keys').querySelectorAll('button')) {
    key.setAttribute('aria-pressed', String(key.textContent === round.selected));
    key.setAttribute('aria-disabled', String(matched));
  }
  element('feedback').classList.toggle('earned', matched);
  element('feedback').textContent = matched
    ? `All clues matched · +${number.format(round.confirmed)} pts!`
    : hasLetter ? `${round.selected} doesn’t fit every clue. Try another vowel.` : 'Choose a vowel to fill every linked tile.';
}

function selectLetter(letter) {
  const puzzle = puzzles[round.index];
  if (!puzzle || round.confirmed !== null || !VOWELS.includes(letter)) return;
  round.selected = letter;
  if (letter === puzzle.answer) {
    confirmMatch(puzzle);
  } else {
    renderSelection();
    announce(element('feedback').textContent);
  }
}

function createRow([left, right, clue], index) {
  const row = element('word-template').content.firstElementChild.cloneNode(true);
  const name = `Word ${index + 1}`;
  const tileGroup = row.querySelector('.tiles');
  const tiles = [...left, '', ...right].map((letter) => {
    const tile = document.createElement('span');
    tile.className = 'tile';
    tile.textContent = letter;
    return tile;
  });
  const shared = tiles[left.length];
  shared.classList.add('shared');
  tiles[0].style.gridColumnStart = String(6 - left.length);
  tileGroup.append(...tiles);
  row.querySelector('.word-label').textContent = name;
  row.querySelector('.clue-text').textContent = clue;
  return { row, name, left, right, tileGroup, shared };
}

function setPuzzleHint(open) {
  element('hint-text').hidden = !open;
  element('hint').setAttribute('aria-expanded', String(open));
  element('hint').textContent = open ? 'Hide puzzle hint' : 'Show puzzle hint';
}

function resetHints(puzzle) {
  element('hints').hidden = !puzzle;
  setPuzzleHint(false);
  element('hint-text').textContent = puzzle?.hint ?? '';
  for (const [index, button] of wordHintButtons.entries()) {
    button.hidden = index >= (puzzle?.rows.length ?? 0);
    button.setAttribute('aria-expanded', 'false');
  }
  element('word-hint-text').hidden = true;
  element('word-hint-text').textContent = '';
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
  resetHints(puzzle);
  if (!puzzle) {
    element('result').textContent = `${number.format(round.score)} points · Best streak this round ${round.best}`;
    element('restart').focus();
    return;
  }
  rowViews = puzzle.rows.map(createRow);
  element('words').replaceChildren(...rowViews.map((view) => view.row));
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
  const now = performance.now();
  updateClock(now);
  const factor = multiplier();
  const points = BASE_POINTS * factor;
  round.score += points;
  round.streak++;
  round.best = Math.max(round.best, round.streak);
  syncRecord();
  round.history.unshift({
    words: puzzle.rows.map(([left, right]) => left + puzzle.answer + right),
    factor,
    points,
  });
  round.confirmed = points;
  round.deadline = now + STREAK_WINDOW;
  renderScore();
  renderHistory();
  renderSelection();
  updateClock(now);

  setTimeout(() => {
    round.index++;
    round.selected = null;
    round.confirmed = null;
    if (round.index === puzzles.length) round.deadline = null;
    renderPuzzle();
    renderScore();
    updateClock();
    if (round.index === puzzles.length) {
      announce(`All ${puzzles.length} puzzles solved. Total score ${number.format(round.score)} points. Best streak ${round.best}.`);
    } else {
      announce(`Puzzle ${round.index} solved for ${number.format(points)} points. ${describePuzzle()}`);
    }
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

const wordHintButtons = Array.from({ length: Math.max(...puzzles.map((puzzle) => puzzle.rows.length)) }, (_, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'word-hint';
  button.textContent = `Word ${index + 1}`;
  button.setAttribute('aria-controls', 'word-hint-text');
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') === 'false';
    for (const choice of wordHintButtons) {
      choice.setAttribute('aria-expanded', String(choice === button && opening));
    }
    const hint = element('word-hint-text');
    hint.hidden = !opening;
    if (opening) {
      const [, , , secondClue] = puzzles[round.index].rows[index];
      hint.textContent = `${button.textContent}. ${secondClue}`;
      announce(hint.textContent);
    }
  });
  return button;
});
element('word-hints').append(...wordHintButtons);

element('restart').addEventListener('click', () => {
  startRound();
  element('keys').firstElementChild.focus();
  announce(`New game. ${describePuzzle()}`);
});
element('hint').addEventListener('click', () => {
  const opening = element('hint-text').hidden;
  setPuzzleHint(opening);
  if (opening) announce(`Puzzle hint. ${element('hint-text').textContent}`);
});
window.addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
  const letter = event.key.toUpperCase();
  if (VOWELS.includes(letter)) selectLetter(letter);
});

startRound();
setInterval(updateClock, 100);
