const buildLcsTable = (a, b) => {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i -= 1) {
    for (let j = n - 1; j >= 0; j -= 1) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }
  return dp;
};

const backtrackDiff = (a, b, dp) => {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      result.push({ type: 'equal', text: a[i], oldLine: i + 1, newLine: j + 1 });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'remove', text: a[i], oldLine: i + 1, newLine: null });
      i += 1;
    } else {
      result.push({ type: 'add', text: b[j], oldLine: null, newLine: j + 1 });
      j += 1;
    }
  }
  while (i < a.length) {
    result.push({ type: 'remove', text: a[i], oldLine: i + 1, newLine: null });
    i += 1;
  }
  while (j < b.length) {
    result.push({ type: 'add', text: b[j], oldLine: null, newLine: j + 1 });
    j += 1;
  }
  return result;
};

/**
 * Zero-dependency LCS line diff between two code strings.
 * Returns array of { type: 'equal' | 'add' | 'remove', text, oldLine, newLine }.
 */
export function computeLineDiff(before = '', after = '') {
  const a = before.split('\n');
  const b = after.split('\n');

  // Guard against huge files freezing the main thread
  if (a.length * b.length > 250000) {
    return [
      ...a.map((text, idx) => ({ type: 'remove', text, oldLine: idx + 1, newLine: null })),
      ...b.map((text, idx) => ({ type: 'add', text, oldLine: null, newLine: idx + 1 })),
    ];
  }

  return backtrackDiff(a, b, buildLcsTable(a, b));
}
