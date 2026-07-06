/* sketch-model.js — grid + estimate math for the patio sketcher.
   Works in the browser (window.SketchModel) and in Node (module.exports). */
(function (global) {
  'use strict';

  var MATERIALS = [
    { id: 'flagstone', label: 'Flagstone', color: '#8d7b64' },
    { id: 'paver', label: 'Pavers', color: '#b0654a' },
    { id: 'brick', label: 'Brick', color: '#9a3b2e' },
    { id: 'concrete', label: 'Concrete', color: '#9aa0a6' },
    { id: 'gravel', label: 'Gravel', color: '#cfc7b8' }
  ];

  // Default installed price per square foot, in cents. Editable in the app.
  var DEFAULT_RATES_CENTS = {
    flagstone: 2800,
    paver: 2200,
    brick: 2500,
    concrete: 1400,
    gravel: 700
  };

  function createGrid(cols, rows) {
    return { cols: cols, rows: rows, cells: {} };
  }

  function cellKey(x, y) { return x + ',' + y; }

  // materialId null/undefined erases. Returns true if the grid changed.
  function paintCell(grid, x, y, materialId) {
    if (x < 0 || y < 0 || x >= grid.cols || y >= grid.rows) return false;
    var k = cellKey(x, y);
    if (materialId) {
      if (grid.cells[k] === materialId) return false;
      grid.cells[k] = materialId;
    } else {
      if (!(k in grid.cells)) return false;
      delete grid.cells[k];
    }
    return true;
  }

  // Square feet per material (1 cell = 1 sq ft).
  function tally(grid) {
    var counts = {};
    Object.keys(grid.cells).forEach(function (k) {
      var m = grid.cells[k];
      counts[m] = (counts[m] || 0) + 1;
    });
    return counts;
  }

  function estimate(counts, ratesCents) {
    var lines = [];
    var totalSqft = 0;
    var totalCents = 0;
    MATERIALS.forEach(function (mat) {
      var sqft = counts[mat.id] || 0;
      if (!sqft) return;
      var rate = ratesCents[mat.id] || 0;
      var cost = sqft * rate;
      lines.push({ id: mat.id, label: mat.label, sqft: sqft, rateCents: rate, costCents: cost });
      totalSqft += sqft;
      totalCents += cost;
    });
    return { lines: lines, totalSqft: totalSqft, totalCents: totalCents };
  }

  function formatCents(cents) {
    return '$' + (cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  var api = {
    MATERIALS: MATERIALS,
    DEFAULT_RATES_CENTS: DEFAULT_RATES_CENTS,
    createGrid: createGrid,
    cellKey: cellKey,
    paintCell: paintCell,
    tally: tally,
    estimate: estimate,
    formatCents: formatCents
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.SketchModel = api;
})(typeof window !== 'undefined' ? window : this);
