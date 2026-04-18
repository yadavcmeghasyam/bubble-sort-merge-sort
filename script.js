/* ===================================================
   SORT//LAB — Main Script
   =================================================== */

// ─── DOM References ──────────────────────────────────────────────────────────
const numberInput    = document.getElementById('number-input');
const analyzeBtn     = document.getElementById('analyze-btn');
const errorMsg       = document.getElementById('error-msg');
const arraySection   = document.getElementById('array-display-section');
const resultsSection = document.getElementById('results-section');
const compareSection = document.getElementById('comparison-section');
const inputBars      = document.getElementById('input-bars');
const inputNumbers   = document.getElementById('input-numbers');
const arraySizeBadge = document.getElementById('array-size-badge');

// Quick generate buttons
document.getElementById('gen-small').addEventListener('click',   () => generateRandom(5));
document.getElementById('gen-medium').addEventListener('click',  () => generateRandom(10));
document.getElementById('gen-large').addEventListener('click',   () => generateRandom(20));
document.getElementById('gen-sorted').addEventListener('click',  () => setSorted());
document.getElementById('gen-reverse').addEventListener('click', () => setReverse());

analyzeBtn.addEventListener('click', runAnalysis);
numberInput.addEventListener('keydown', e => { if (e.key === 'Enter') runAnalysis(); });

// ─── Quick Generate Helpers ───────────────────────────────────────────────────
function generateRandom(n) {
  const nums = Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 10);
  numberInput.value = nums.join(', ');
  runAnalysis();
}

function setSorted() {
  numberInput.value = '5, 12, 18, 24, 31, 45, 50, 63, 77, 90';
  runAnalysis();
}

function setReverse() {
  numberInput.value = '90, 77, 63, 50, 45, 31, 24, 18, 12, 5';
  runAnalysis();
}

// ─── Parse Input ─────────────────────────────────────────────────────────────
function parseInput(raw) {
  const tokens = raw.split(/[\s,]+/).filter(Boolean);
  const nums = tokens.map(Number);
  if (nums.some(isNaN)) return null;
  return nums;
}

// ─── Bubble Sort with step count ─────────────────────────────────────────────
function bubbleSort(inputArr) {
  const arr = [...inputArr];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
      }
    }
    if (!swapped) break;
  }

  return { sorted: arr, comparisons, swaps };
}

// ─── Merge Sort with step count ──────────────────────────────────────────────
let _mergeComparisons = 0;
let _mergeOps = 0;

function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left  = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

function merge(left, right) {
  const result = [];
  let i = 0, j = 0;
  while (i < left.length && j < right.length) {
    _mergeComparisons++;
    _mergeOps++;
    if (left[i] <= right[j]) {
      result.push(left[i++]);
    } else {
      result.push(right[j++]);
    }
  }
  while (i < left.length)  { result.push(left[i++]);  _mergeOps++; }
  while (j < right.length) { result.push(right[j++]); _mergeOps++; }
  return result;
}

function runMergeSort(inputArr) {
  _mergeComparisons = 0;
  _mergeOps = 0;
  const sorted = mergeSort([...inputArr]);
  return { sorted, comparisons: _mergeComparisons, mergeOps: _mergeOps };
}

// ─── Build Bar Chart ─────────────────────────────────────────────────────────
function buildBars(container, numbersContainer, nums, barClass) {
  container.innerHTML = '';
  numbersContainer.innerHTML = '';

  const max = Math.max(...nums) || 1;

  nums.forEach(n => {
    const bar = document.createElement('div');
    bar.className = `bar ${barClass}`;
    bar.style.height = '0px';
    container.appendChild(bar);

    const label = document.createElement('div');
    label.className = 'num-label';
    label.textContent = n;
    numbersContainer.appendChild(label);

    requestAnimationFrame(() => {
      setTimeout(() => {
        bar.style.height = `${(n / max) * 110 + 10}px`;
      }, 50);
    });
  });
}

// ─── Render Sorted Numbers ────────────────────────────────────────────────────
function renderSorted(containerId, nums, delay = 0) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  nums.forEach((n, i) => {
    setTimeout(() => {
      const chip = document.createElement('span');
      chip.className = 'sorted-num';
      chip.textContent = n;
      container.appendChild(chip);
    }, delay + i * 30);
  });
}

// ─── Animate stat value ───────────────────────────────────────────────────────
function animateStat(id, endVal, suffix = '') {
  const el = document.getElementById(id);
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');

  let start = 0;
  const duration = 700;
  const startTime = performance.now();

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - progress, 3);
    start = Math.round(ease * endVal);
    el.textContent = start + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ─── Comparison bars ─────────────────────────────────────────────────────────
function animateBars(bubbleCount, mergeCount) {
  const totalMax = Math.max(bubbleCount, mergeCount, 1);

  const bBar = document.getElementById('bubble-bar');
  const mBar = document.getElementById('merge-bar');

  document.getElementById('bubble-cmp-val').textContent = bubbleCount;
  document.getElementById('merge-cmp-val').textContent  = mergeCount;

  bBar.style.width = '0%';
  mBar.style.width = '0%';

  setTimeout(() => {
    bBar.style.width = `${(bubbleCount / totalMax) * 100}%`;
    mBar.style.width = `${(mergeCount  / totalMax) * 100}%`;
  }, 200);
}

// ─── Classify array ──────────────────────────────────────────────────────────
function classifyArray(nums) {
  const n = nums.length;
  if (n < 2) return 'trivial';
  let ascending = true, descending = true;
  for (let i = 1; i < n; i++) {
    if (nums[i] < nums[i - 1]) ascending  = false;
    if (nums[i] > nums[i - 1]) descending = false;
  }
  if (ascending)  return 'sorted';
  if (descending) return 'reverse';
  return 'random';
}

// ─── Main Analysis ────────────────────────────────────────────────────────────
function runAnalysis() {
  errorMsg.textContent = '';
  errorMsg.style.color = '';

  const raw = numberInput.value.trim();
  if (!raw) {
    errorMsg.textContent = '// ERR: no input detected — enter some numbers first';
    return;
  }

  const nums = parseInput(raw);
  if (!nums || nums.length === 0) {
    errorMsg.textContent = '// ERR: invalid input — use integers separated by commas or spaces';
    return;
  }

  if (nums.length < 2) {
    errorMsg.textContent = '// ERR: need at least 2 numbers to benchmark';
    return;
  }

  if (nums.length > 100) {
    errorMsg.textContent = '// ERR: max 100 elements allowed';
    return;
  }

  const n = nums.length;
  const arrayType = classifyArray(nums);

  // ── Show input visualization ──
  arraySection.style.display = 'block';
  arraySizeBadge.textContent = `n = ${n}`;
  buildBars(inputBars, inputNumbers, nums, 'bar-input');

  // ── Run algorithms ──
  const bubbleResult = bubbleSort(nums);
  const mergeResult  = runMergeSort(nums);

  const nSquared = n * n;
  const nLogN    = Math.round(n * Math.log2(n));

  // ── Show sections ──
  resultsSection.style.display = 'grid';
  compareSection.style.display = 'block';

  // Bubble stats
  setTimeout(() => animateStat('bubble-comparisons', bubbleResult.comparisons), 100);
  setTimeout(() => animateStat('bubble-swaps',       bubbleResult.swaps),       150);
  setTimeout(() => animateStat('bubble-time',        nSquared),                 200);
  renderSorted('bubble-sorted', bubbleResult.sorted, 300);

  // Merge stats
  setTimeout(() => animateStat('merge-comparisons', mergeResult.comparisons), 100);
  setTimeout(() => animateStat('merge-merges',      mergeResult.mergeOps),    150);
  setTimeout(() => animateStat('merge-time',        nLogN),                   200);
  renderSorted('merge-sorted', mergeResult.sorted, 300);

  // Verdict badges
  const bubbleVerdictEl = document.getElementById('bubble-verdict');
  const mergeVerdictEl  = document.getElementById('merge-verdict');
  const winnerBox       = document.getElementById('winner-box');

  if (bubbleResult.comparisons < mergeResult.comparisons) {
    bubbleVerdictEl.className = 'algo-status verdict-winner';
    bubbleVerdictEl.textContent = '✦ WINNER';
    mergeVerdictEl.className = 'algo-status verdict-loser';
    mergeVerdictEl.textContent = '✗ SLOWER';
    winnerBox.className = 'winner-box winner-bubble';
    winnerBox.innerHTML = `BST wins on this input (n=${n}) — Merge Sort dominates for larger datasets`;
  } else if (mergeResult.comparisons < bubbleResult.comparisons) {
    mergeVerdictEl.className = 'algo-status verdict-winner';
    mergeVerdictEl.textContent = '✦ WINNER';
    bubbleVerdictEl.className = 'algo-status verdict-loser';
    bubbleVerdictEl.textContent = '✗ SLOWER';
    winnerBox.className = 'winner-box winner-merge';
    winnerBox.innerHTML = `MGS wins: ${mergeResult.comparisons} vs ${bubbleResult.comparisons} comparisons — O(n log n) beats O(n²) every time at scale`;
  } else {
    bubbleVerdictEl.className = 'algo-status winner-tie';
    bubbleVerdictEl.textContent = '≈ TIE';
    mergeVerdictEl.className  = 'algo-status winner-tie';
    mergeVerdictEl.textContent = '≈ TIE';
    winnerBox.className = 'winner-box winner-tie';
    winnerBox.innerHTML = `Equal comparisons on this input — at larger n, Merge Sort will dominate`;
  }

  // Array type info
  addArrayTypeHint(arrayType, n);

  // Comparison bars
  animateBars(bubbleResult.comparisons, mergeResult.comparisons);

  // Smooth scroll
  setTimeout(() => {
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

// ─── Array type hint ──────────────────────────────────────────────────────────
function addArrayTypeHint(type, n) {
  const hints = {
    sorted:  `// STATUS: pre-sorted input — Bubble Sort runs O(n) best case; Merge Sort still O(n log n)`,
    reverse: `// STATUS: reversed input — Bubble Sort worst case O(n²); Merge Sort handles this in O(n log n)`,
    random:  `// STATUS: random input — Bubble Sort averages O(n²), Merge Sort O(n log n). Gap widens with n`,
    trivial: `// STATUS: trivial array size`,
  };

  errorMsg.style.color = '#5a8a6a';
  errorMsg.textContent = hints[type] || '';

  setTimeout(() => {
    errorMsg.style.color = '';
    errorMsg.textContent = '';
  }, 6000);
}

// ─── Initial focus ────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  numberInput.focus();
});
