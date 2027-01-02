/* eslint-disable no-console */
"use strict";

var assert = require("assert");
var fs = require("fs");
var path = require("path");
var M = require("./calculator.js");

var passed = 0;
var failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("  PASS  " + name);
  } catch (err) {
    failed++;
    console.error("  FAIL  " + name);
    console.error("        " + (err && err.message ? err.message : err));
  }
}

function approxEqual(a, b, tol, label) {
  assert.ok(Math.abs(a - b) <= tol, (label || "value") + ": expected " + b + " (+/-" + tol + "), got " + a);
}

console.log("Running MIM vs CNC Cost Calculator boundary & cross-validation test suite (Round 3)...\n");

test("1. Payback invariance (preserved from Round 2): default params across programYears = 1, 3, 5, 10 yield IDENTICAL paybackYears & annualSavings", function () {
  var results = [1, 3, 5, 10].map(function (yrs) {
    var out = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { programYears: yrs }));
    assert.strictEqual(out.ok, true);
    return out.result;
  });
  var pb0 = results[0].comparison.paybackYears;
  var be0 = results[0].comparison.breakEvenTotalVolume;
  var ann0 = results[0].comparison.annualSavings;
  assert.ok(pb0 > 0.11 && pb0 < 0.12, "Expected payback ~0.1140 yrs, got " + pb0);
  results.forEach(function (r) {
    approxEqual(r.comparison.paybackYears, pb0, 1e-12, "paybackYears for " + r.inputs.programYears + " yrs");
    approxEqual(r.comparison.annualSavings, ann0, 1e-9, "annualSavings must be invariant to programYears");
  });
});

test("2. Cumulative cash flow reconciles exactly with Total Program Cost delta across 1, 3, 5, 10 yrs", function () {
  [1, 3, 5, 10].forEach(function (yrs) {
    var r = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { programYears: yrs })).result;
    assert.strictEqual(r.cashFlowSchedule.length, yrs + 1);
    assert.strictEqual(r.cashFlowSchedule[0].year, 0);
    approxEqual(r.cashFlowSchedule[0].cumulativeNetCashFlow, -(r.mim.upfrontCapex - r.cnc.upfrontCapex), 1e-9, "Year 0 cash flow");
    var last = r.cashFlowSchedule[yrs];
    approxEqual(last.cumulativeNetCashFlow, r.cnc.totalProgramCost - r.mim.totalProgramCost, 1e-6, "Year " + yrs + " reconciliation");
    approxEqual(last.cumulativeMimCost, r.mim.totalProgramCost, 1e-6, "Year " + yrs + " MIM cumulative");
    approxEqual(last.cumulativeCncCost, r.cnc.totalProgramCost, 1e-6, "Year " + yrs + " CNC cumulative");
  });
});

test("3. Default 316L parameters match exact independent formulas for all 6 metrics", function () {
  var r = M.calculateComparison(M.DEFAULT_INPUTS).result;
  assert.strictEqual(r.totalVolume, 75000);
  approxEqual(r.mim.variablePerPart, 1.6489473684, 1e-6, "MIM variable/pc");
  approxEqual(r.cnc.variablePerPart, 8.8898, 1e-6, "CNC variable/pc");
  approxEqual(r.comparison.netUpfrontCapex, 20800, 1e-6, "netUpfrontCapex");
  approxEqual(r.comparison.annualSavings, 182421.315789, 1e-4, "annualSavings");
  approxEqual(r.comparison.paybackYears, 20800 / 182421.3157894737, 1e-9, "paybackYears");
  assert.strictEqual(r.comparison.paybackWithinProgram, true);
  assert.strictEqual(r.comparison.breakEvenTotalVolume, 2293);
});

test("4. Payback exceeds program life -> paybackWithinProgram=false, paybackStatus=exceeds_program, CNC favored", function () {
  var inp = Object.assign({}, M.DEFAULT_INPUTS, { annualVolume: 1000, programYears: 2, mimToolingCost: 30000, cncCycleTimeMin: 3 });
  var r = M.calculateComparison(inp).result;
  assert.strictEqual(r.comparison.paybackWithinProgram, false);
  assert.strictEqual(r.comparison.paybackStatus, "exceeds_program");
  assert.ok(r.comparison.paybackYears > 2);
  assert.strictEqual(r.comparison.recommendedProcess, "CNC");
  assert.ok(r.cashFlowSchedule[2].cumulativeNetCashFlow < 0);
});

test("5. No break-even point (CNC lower recurring cost & lower upfront NRE) -> cnc_always, paybackYears=null", function () {
  var inp = Object.assign({}, M.DEFAULT_INPUTS, {
    mimToolingCost: 25000,
    mimConversionCostPerPart: 12.0,
    cncCycleTimeMin: 1.5,
    cncMachineRatePerHr: 40,
    cncNreFixtureCost: 500
  });
  var r = M.calculateComparison(inp).result;
  assert.strictEqual(r.comparison.breakEvenStatus, "cnc_always");
  assert.strictEqual(r.comparison.breakEvenTotalVolume, null);
  assert.strictEqual(r.comparison.paybackYears, null);
  assert.strictEqual(r.comparison.paybackStatus, "no_payback");
  assert.strictEqual(r.comparison.recommendedProcess, "CNC");
  assert.ok(r.comparison.annualSavings < 0);
});

test("6. Zero MIM tooling cost -> immediate payback (0 yrs), mim_always from unit 1", function () {
  var inp = Object.assign({}, M.DEFAULT_INPUTS, { mimToolingCost: 0 });
  var r = M.calculateComparison(inp).result;
  assert.strictEqual(r.mim.upfrontCapex, 0);
  assert.strictEqual(r.comparison.breakEvenStatus, "mim_always");
  assert.strictEqual(r.comparison.breakEvenTotalVolume, 0);
  assert.strictEqual(r.comparison.paybackYears, 0);
  assert.strictEqual(r.comparison.paybackStatus, "immediate");
  assert.strictEqual(r.comparison.paybackWithinProgram, true);
  assert.strictEqual(r.cashFlowSchedule[0].cumulativeNetCashFlow, inp.cncNreFixtureCost);
});

test("7. Zero CNC NRE and zero CNC setup cost -> netUpfrontCapex equals MIM tooling", function () {
  var inp = Object.assign({}, M.DEFAULT_INPUTS, { cncNreFixtureCost: 0, cncSetupCostPerBatch: 0 });
  var r = M.calculateComparison(inp).result;
  assert.strictEqual(r.comparison.netUpfrontCapex, inp.mimToolingCost);
  assert.strictEqual(r.cnc.annualSetup, 0);
  assert.strictEqual(r.cnc.setupPerPart, 0);
  approxEqual(r.comparison.paybackYears, inp.mimToolingCost / r.comparison.annualSavings, 1e-9);
});

test("8. Different MIM yields (98%, 90%, 70%) increase MIM variable cost & lengthen payback monotonically", function () {
  var r98 = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { mimYieldPct: 98 })).result;
  var r90 = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { mimYieldPct: 90 })).result;
  var r70 = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { mimYieldPct: 70 })).result;
  assert.ok(r98.mim.variablePerPart < r90.mim.variablePerPart && r90.mim.variablePerPart < r70.mim.variablePerPart);
  assert.ok(r98.comparison.paybackYears < r90.comparison.paybackYears && r90.comparison.paybackYears < r70.comparison.paybackYears);
});

test("9. Different CNC batch counts (1, 4, 12, 52/yr) increase annual CNC setup OpEx & shorten payback, keeping t=0 capex fixed", function () {
  var runs = [1, 4, 12, 52].map(function (b) {
    return M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { cncBatchesPerYear: b })).result;
  });
  for (var i = 0; i < runs.length; i++) {
    assert.strictEqual(runs[i].comparison.netUpfrontCapex, 20800, "t=0 capex must not change with batch count");
  }
  assert.ok(runs[0].comparison.annualSavings < runs[1].comparison.annualSavings);
  assert.ok(runs[1].comparison.annualSavings < runs[2].comparison.annualSavings);
  assert.ok(runs[2].comparison.annualSavings < runs[3].comparison.annualSavings);
  assert.ok(runs[0].comparison.paybackYears > runs[3].comparison.paybackYears);
});

test("10. Ultra-low annual volume (10 pcs/yr) -> CNC strongly favored, payback exceeds program, SVG charts render cleanly", function () {
  var inp = Object.assign({}, M.DEFAULT_INPUTS, { annualVolume: 10, programYears: 3 });
  var out = M.calculateComparison(inp);
  assert.strictEqual(out.ok, true);
  var r = out.result;
  assert.strictEqual(r.totalVolume, 30);
  assert.strictEqual(r.comparison.recommendedProcess, "CNC");
  assert.strictEqual(r.comparison.paybackWithinProgram, false);
  assert.ok(M.renderSvgChart(r, "unit").indexOf("<svg") !== -1);
  assert.ok(M.renderSvgChart(r, "total").indexOf("<svg") !== -1);
  assert.ok(M.renderSvgChart(r, "cashflow").indexOf("<svg") !== -1);
});

test("11. Preset complex_lock favors MIM with payback well within program", function () {
  var r = M.calculateComparison(M.PRESETS["complex-lock-gear"].inputs).result;
  assert.strictEqual(r.comparison.recommendedProcess, "MIM");
  assert.strictEqual(r.comparison.paybackWithinProgram, true);
});

test("12. Preset simple_bracket objectively favors CNC (unbiased model)", function () {
  var r = M.calculateComparison(M.PRESETS["simple-bracket"].inputs).result;
  assert.strictEqual(r.comparison.recommendedProcess, "CNC");
  assert.strictEqual(r.comparison.paybackWithinProgram, false);
});

test("13. Preset high_vol_sensor favors MIM with large positive Year-N cash flow", function () {
  var r = M.calculateComparison(M.PRESETS["auto-sensor-housing"].inputs).result;
  assert.strictEqual(r.comparison.recommendedProcess, "MIM");
  assert.ok(r.cashFlowSchedule[r.inputs.programYears].cumulativeNetCashFlow > 0);
});

test("14. SVG renderer produces valid SVG for unit, total, and cashflow modes", function () {
  var r = M.calculateComparison(M.DEFAULT_INPUTS).result;
  ["unit", "total", "cashflow"].forEach(function (mode) {
    var svg = M.renderSvgChart(r, mode);
    assert.ok(svg.indexOf("<svg") === 0 && svg.indexOf("</svg>") !== -1, "Invalid SVG for mode: " + mode);
  });
  assert.ok(M.renderSvgChart(r, "cashflow").indexOf("Payback:") !== -1);
});

test("15. RFQ summary text includes all 6 metrics, Year 0..N cash flow, and batch-setup timing assumption", function () {
  var r = M.calculateComparison(M.DEFAULT_INPUTS).result;
  var txt = M.buildRfqSummaryText(r);
  assert.ok(txt.indexOf("MIM Total Program Cost") !== -1);
  assert.ok(txt.indexOf("MIM Effective Unit Cost") !== -1);
  assert.ok(txt.indexOf("Break-Even Volume") !== -1);
  assert.ok(txt.indexOf("Tooling Payback Period") !== -1);
  assert.ok(txt.indexOf("Annual Operating Savings") !== -1);
  assert.ok(txt.indexOf("Cumulative Cash Flow Schedule") !== -1);
  assert.ok(txt.indexOf("Year 0 (t=0 Upfront)") !== -1);
  assert.ok(txt.indexOf("Mold Tooling Cost") !== -1);
});

test("16. Invalid inputs (zero/negative volume, yield > 100, non-numeric) are rejected", function () {
  var bad = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, {
    annualVolume: 0,
    mimYieldPct: 120,
    partWeightG: -5,
    programYears: "abc"
  }));
  assert.strictEqual(bad.ok, false);
  assert.ok(bad.errors.annualVolume && bad.errors.mimYieldPct && bad.errors.partWeightG && bad.errors.programYears);
});

test("17. Exact cost parity edge case returns TIE and tie_always", function () {
  var inp = Object.assign({}, M.DEFAULT_INPUTS, {
    partWeightG: 10,
    mimToolingCost: 1000,
    cncNreFixtureCost: 1000,
    cncSetupCostPerBatch: 0,
    mimFeedstockPricePerKg: 10,
    mimConversionCostPerPart: 5,
    mimYieldPct: 100,
    mimSecondaryOpsPerPart: 0,
    cncRawStockPricePerKg: 10,
    cncBuyToFlyRatio: 1,
    cncCycleTimeMin: 5,
    cncMachineRatePerHr: 60,
    cncSecondaryOpsPerPart: 0
  });
  var r = M.calculateComparison(inp).result;
  assert.strictEqual(r.comparison.recommendedProcess, "TIE");
  assert.strictEqual(r.comparison.breakEvenStatus, "tie_always");
  approxEqual(r.comparison.annualSavings, 0, 1e-9);
});

test("18. All required KPI, table, chart, and cash-flow DOM IDs exist in index.html", function () {
  var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  [
    "kpi-rec-process", "kpi-rec-sub",
    "kpi-breakeven", "kpi-breakeven-sub",
    "kpi-mim-unit", "kpi-mim-sub",
    "kpi-cnc-unit", "kpi-cnc-sub",
    "kpi-payback", "kpi-payback-sub",
    "kpi-annual-savings", "kpi-annual-savings-sub",
    "chart-container", "cashflow-table-body",
    "tbl-mim-tot", "tbl-cnc-tot", "btn-copy-rfq"
  ].forEach(function (id) {
    assert.ok(html.indexOf('id="' + id + '"') !== -1, "Missing DOM id in index.html: " + id);
  });
  assert.ok(html.indexOf('data-chart-mode="cashflow"') !== -1, "Missing cashflow chart mode button");
});


test("19. Round 3 default 3-yr project break-even volume equals exact 2,293 pcs (not 2,851)", function () {
  var r = M.calculateComparison(M.DEFAULT_INPUTS).result;
  assert.strictEqual(r.comparison.breakEvenStatus, "mim_above_breakeven");
  assert.strictEqual(r.comparison.breakEvenTotalVolume, 2293, "Expected V_BE = 2293, got " + r.comparison.breakEvenTotalVolume);
  approxEqual(r.comparison.fixedDelta, 16600, 1e-6, "fixedDelta");
  approxEqual(r.comparison.varDelta, 7.240852631578947, 1e-6, "varDelta");
});

test("20. Volume-invariance cross-check: varying annualVolume (1k, 5k, 25k, 100k) with fixed programYears=3 & batches=4 yields IDENTICAL V_BE = 2,293", function () {
  [1000, 5000, 25000, 100000].forEach(function (vol) {
    var r = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { annualVolume: vol })).result;
    assert.strictEqual(r.comparison.breakEvenTotalVolume, 2293, "V_BE must be invariant at annualVolume=" + vol);
  });
});

test("21. Total-cost reverse-substitution cross-check: 764 pcs/yr (-$3.9658) vs 765 pcs/yr (+$17.7568) and V_BE-1 vs V_BE", function () {
  var r764 = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { annualVolume: 764 })).result;
  var r765 = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { annualVolume: 765 })).result;
  var sav764 = r764.cnc.totalProgramCost - r764.mim.totalProgramCost;
  var sav765 = r765.cnc.totalProgramCost - r765.mim.totalProgramCost;
  assert.ok(sav764 < 0, "At 764/yr (2292 total), MIM savings must be negative, got " + sav764);
  assert.ok(sav765 > 0, "At 765/yr (2295 total), MIM savings must be positive, got " + sav765);
  approxEqual(sav764, -3.965768, 0.01, "savings at 764/yr");
  approxEqual(sav765, 17.756789, 0.01, "savings at 765/yr");

  // Direct total-cost substitution at V_BE - 1 (2292) vs V_BE (2293)
  var d = M.calculateComparison(M.DEFAULT_INPUTS).result;
  var vbe = d.comparison.breakEvenTotalVolume;
  var mimBefore = d.mim.fixedTotal + d.mim.variablePerPart * (vbe - 1);
  var cncBefore = d.cnc.fixedTotal + d.cnc.variablePerPart * (vbe - 1);
  var mimAt = d.mim.fixedTotal + d.mim.variablePerPart * vbe;
  var cncAt = d.cnc.fixedTotal + d.cnc.variablePerPart * vbe;
  assert.ok(mimBefore > cncBefore, "At V_BE - 1, TC_MIM must exceed TC_CNC");
  assert.ok(mimAt <= cncAt, "At V_BE, TC_MIM must be <= TC_CNC");

  // Chart curve point at V_BE must also satisfy mimTotal <= cncTotal
  var pt = d.chartSeries.points.find(function (p) { return p.volume === vbe; });
  assert.ok(pt, "Chart series must include exact V_BE point");
  assert.ok(pt.mimTotal <= pt.cncTotal && Math.abs(pt.cncTotal - pt.mimTotal) < d.comparison.varDelta, "Chart curves must intersect at V_BE");
});

test("22. Negative Fixed_Delta edge case: high program setup costs exceed MIM tooling -> mim_always & V_BE = 0", function () {
  var r = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, {
    programYears: 10,
    cncBatchesPerYear: 20,
    cncSetupCostPerBatch: 350
  })).result;
  assert.ok(r.comparison.fixedDelta < 0, "Expected fixedDelta < 0, got " + r.comparison.fixedDelta);
  assert.strictEqual(r.comparison.breakEvenStatus, "mim_always");
  assert.strictEqual(r.comparison.breakEvenTotalVolume, 0);
});

test("23. Zero denominator (Var_Delta === 0) edge cases: cnc_always when Fixed_Delta > 0, mim_always when Fixed_Delta < 0", function () {
  var base = Object.assign({}, M.DEFAULT_INPUTS, {
    partWeightG: 10,
    mimFeedstockPricePerKg: 10,
    mimConversionCostPerPart: 5,
    mimYieldPct: 100,
    mimSecondaryOpsPerPart: 0,
    cncRawStockPricePerKg: 10,
    cncBuyToFlyRatio: 1,
    cncCycleTimeMin: 5,
    cncMachineRatePerHr: 60,
    cncSecondaryOpsPerPart: 0,
    cncSetupCostPerBatch: 0
  });
  var rCnc = M.calculateComparison(Object.assign({}, base, { mimToolingCost: 5000, cncNreFixtureCost: 1000 })).result;
  assert.strictEqual(rCnc.comparison.breakEvenStatus, "cnc_always");
  assert.strictEqual(rCnc.comparison.breakEvenTotalVolume, null);

  var rMim = M.calculateComparison(Object.assign({}, base, { mimToolingCost: 500, cncNreFixtureCost: 2000 })).result;
  assert.strictEqual(rMim.comparison.breakEvenStatus, "mim_always");
  assert.strictEqual(rMim.comparison.breakEvenTotalVolume, 0);
});

test("24. Reverse crossover (cnc_above_breakeven): MIM has lower fixed total but higher variable cost than CNC", function () {
  var r = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, {
    mimToolingCost: 1000,
    cncNreFixtureCost: 5000,
    cncSetupCostPerBatch: 0,
    mimConversionCostPerPart: 12.0,
    cncCycleTimeMin: 1.0,
    cncMachineRatePerHr: 60
  })).result;
  assert.ok(r.comparison.fixedDelta < 0, "Expected fixedDelta < 0");
  assert.ok(r.comparison.varDelta < 0, "Expected varDelta < 0");
  assert.strictEqual(r.comparison.breakEvenStatus, "cnc_above_breakeven");
  assert.ok(r.comparison.breakEvenTotalVolume > 0);
  // Reverse-substitute V_BE - 1 (MIM cheaper) vs V_BE (CNC cheaper or equal)
  var vbe = r.comparison.breakEvenTotalVolume;
  var mimBefore = r.mim.fixedTotal + r.mim.variablePerPart * (vbe - 1);
  var cncBefore = r.cnc.fixedTotal + r.cnc.variablePerPart * (vbe - 1);
  var mimAt = r.mim.fixedTotal + r.mim.variablePerPart * vbe;
  var cncAt = r.cnc.fixedTotal + r.cnc.variablePerPart * vbe;
  assert.ok(mimBefore < cncBefore, "Before reverse crossover, MIM must be cheaper");
  assert.ok(cncAt <= mimAt, "At reverse crossover, CNC must be <= MIM");
});

test("fractional program life cash flow matches program totals", function () {
  [1, 1.5, 2, 2.5, 3].forEach(function (years) {
    var out = M.calculateComparison(Object.assign({}, M.DEFAULT_INPUTS, { programYears: years }));
    assert.strictEqual(out.ok, true);
    var last = out.result.cashFlowSchedule[out.result.cashFlowSchedule.length - 1];
    var net = out.result.cnc.totalProgramCost - out.result.mim.totalProgramCost;
    approxEqual(last.cumulativeMimCost, out.result.mim.totalProgramCost, 0.01, "mim " + years);
    approxEqual(last.cumulativeCncCost, out.result.cnc.totalProgramCost, 0.01, "cnc " + years);
    approxEqual(last.cumulativeNetCashFlow, net, 0.01, "net " + years);
  });
});

console.log("\nSummary: " + passed + " passed, " + failed + " failed (total " + (passed + failed) + ").");
if (failed > 0) process.exit(1);
