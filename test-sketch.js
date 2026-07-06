// Run with: node test-sketch.js
const M = require('./sketch-model.js');

let passed = 0, failed = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) passed++;
  else { failed++; console.error(`FAIL ${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`); }
}

const g = M.createGrid(20, 15);
check('empty tally', M.tally(g), {});

check('paint in bounds', M.paintCell(g, 0, 0, 'brick'), true);
check('paint same cell same mat is no-op', M.paintCell(g, 0, 0, 'brick'), false);
check('repaint different mat', M.paintCell(g, 0, 0, 'paver'), true);
check('paint out of bounds x', M.paintCell(g, 20, 0, 'brick'), false);
check('paint out of bounds negative', M.paintCell(g, -1, 3, 'brick'), false);

M.paintCell(g, 1, 0, 'paver');
M.paintCell(g, 2, 0, 'paver');
M.paintCell(g, 5, 5, 'flagstone');
check('tally counts', M.tally(g), { paver: 3, flagstone: 1 });

check('erase', M.paintCell(g, 5, 5, null), true);
check('erase empty cell is no-op', M.paintCell(g, 9, 9, null), false);
check('tally after erase', M.tally(g), { paver: 3 });

const est = M.estimate({ paver: 100, brick: 50 }, M.DEFAULT_RATES_CENTS);
check('estimate total sqft', est.totalSqft, 150);
check('estimate total cents', est.totalCents, 100 * 2200 + 50 * 2500);
check('estimate line count', est.lines.length, 2);
check('estimate line order follows MATERIALS', est.lines.map(l => l.id), ['paver', 'brick']);

check('formatCents', M.formatCents(345000), '$3,450.00');
check('formatCents cents', M.formatCents(70), '$0.70');

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
