/**
 * Automated Node.js unit test suite for EPOCH SYMBOL MIM vs CNC Cost Calculator
 * Run: node /workspace/geo-seo/05-mim-vs-cnc-calculator/test-calculator.js
 */
"use strict";

const assert = require("assert");
const calc = require("./calculator.js");

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log("  [PASS] " + name);
  } catch (err) {
    failed++;
    console.error("  [FAIL] " + name);
    console.error("         " + err.message);
  }
}

function assertClose(actual, expected, tol, label) {
  const diff = Math.abs(actual - expected);
  assert.ok(
    diff <= tol,
    (label || "Value") + ": expected " + expected + " (±" + tol + "), got " + actual
  );
}

console.log("=== EPOCH SYMBOL MIM vs CNC Calculator Test Suite ===\n");

// 1. Default preset math verification (exact hand calculation)
test("Default preset (Complex Lock / Gear) exact math verification", () => {
  const out = calc.calculateComparison(calc.DEFAULT_INPUTS);
  assert.strictEqual(out.ok, true);
  const r = out.result;

  // Total volume = 25,000 * 3 = 75,000
  assert.strictEqual(r.totalVolume, 75000);

  // MIM: weight=0.012 kg, feedstock=32, yield=0.95 => mat = 0.012*32/0.95 = 0.404210526...
  assertClose(r.mim.materialPerPart, (0.012 * 32) / 0.95, 1e-6, "MIM material/pc");
  // MIM conversion = 0.85 / 0.95 = 0.894736842...
  assertClose(r.mim.conversionPerPart, 0.85 / 0.95, 1e-6, "MIM conversion/pc");
  // MIM variable = mat + conv + 0.35
  const expMimVar = (0.012 * 32) / 0.95 + 0.85 / 0.95 + 0.35;
  assertClose(r.mim.variablePerPart, expMimVar, 1e-6, "MIM variable/pc");
  // MIM unit = var + 22000 / 75000
  const expMimUnit = expMimVar + 22000 / 75000;
  assertClose(r.mim.unitCost, expMimUnit, 1e-6, "MIM unit cost");
  assertClose(r.mim.totalProgramCost, 22000 + expMimVar * 75000, 1e-4, "MIM total cost");

  // CNC: mat = 0.012 * 3.2 * 9.5 = 0.3648
  assertClose(r.cnc.materialPerPart, 0.3648, 1e-6, "CNC material/pc");
  // CNC machining = (7.5 / 60) * 65 = 8.125
  assertClose(r.cnc.machiningPerPart, 8.125, 1e-6, "CNC machining/pc");
  // CNC variable = 0.3648 + 8.125 + 0.40 = 8.8898
  const expCncVar = 0.3648 + 8.125 + 0.40;
  assertClose(r.cnc.variablePerPart, expCncVar, 1e-6, "CNC variable/pc");
  // CNC fixed = 1200 + 350 * 4 * 3 = 5400
  assert.strictEqual(r.cnc.fixedTotal, 5400);
  const expCncUnit = expCncVar + 5400 / 75000;
  assertClose(r.cnc.unitCost, expCncUnit, 1e-6, "CNC unit cost");

  // Break-even = ceil((22000 - 5400) / (expCncVar - expMimVar))
  const expBE = Math.ceil((22000 - 5400) / (expCncVar - expMimVar));
  assert.strictEqual(r.comparison.breakEvenStatus, "mim_above_breakeven");
  assert.strictEqual(r.comparison.breakEvenTotalVolume, expBE);
  assert.strictEqual(r.comparison.recommendedProcess, "MIM");
  assert.ok(r.comparison.savingsPct > 70, "Expected >70% savings for complex lock/gear");
});

// 2. Simple Bracket preset — CNC should win (verifies objectivity)
test("Simple Bracket preset favors CNC (honest non-biased model)", () => {
  const out = calc.calculateComparison(calc.PRESETS["simple-bracket"].inputs);
  assert.strictEqual(out.ok, true);
  assert.strictEqual(out.result.comparison.recommendedProcess, "CNC");
  assert.strictEqual(out.result.comparison.breakEvenStatus, "mim_above_breakeven");
  assert.ok(
    out.result.comparison.breakEvenTotalVolume > out.result.totalVolume,
    "Break-even should be higher than program total volume when CNC wins"
  );
});

// 3. High-Volume Automotive Sensor Housing preset — MIM wins strongly
test("High-Volume Sensor Housing preset favors MIM with strong savings", () => {
  const out = calc.calculateComparison(calc.PRESETS["auto-sensor-housing"].inputs);
  assert.strictEqual(out.ok, true);
  assert.strictEqual(out.result.totalVolume, 320000);
  assert.strictEqual(out.result.comparison.recommendedProcess, "MIM");
  assert.ok(out.result.comparison.totalSavings > 3000000, "Expected major program savings");
});

// 4. Break-even verification: at exact break-even volume, MIM <= CNC; at BE-1, CNC < MIM
test("Break-even volume mathematical crossover verification", () => {
  const base = calc.DEFAULT_INPUTS;
  const out = calc.calculateComparison(base);
  const be = out.result.comparison.breakEvenTotalVolume;
  const mimFixed = out.result.mim.fixedTotal;
  const mimVar = out.result.mim.variablePerPart;
  const cncFixed = out.result.cnc.fixedTotal;
  const cncVar = out.result.cnc.variablePerPart;

  const mimAtBe = mimFixed + mimVar * be;
  const cncAtBe = cncFixed + cncVar * be;
  assert.ok(mimAtBe <= cncAtBe + 1e-6, "At break-even, MIM total cost should be <= CNC total cost");

  const mimBeforeBe = mimFixed + mimVar * (be - 1);
  const cncBeforeBe = cncFixed + cncVar * (be - 1);
  assert.ok(mimBeforeBe > cncBeforeBe, "At break-even - 1, MIM total cost should exceed CNC total cost");
});

// 5. Edge case: CNC always cheaper (MIM variable cost higher than CNC variable cost)
test("Edge case: CNC cheaper at all volumes (no break-even)", () => {
  const custom = Object.assign({}, calc.DEFAULT_INPUTS, {
    mimConversionCostPerPart: 25,
    cncCycleTimeMin: 1.0,
    cncMachineRatePerHr: 40
  });
  const out = calc.calculateComparison(custom);
  assert.strictEqual(out.ok, true);
  assert.strictEqual(out.result.comparison.breakEvenStatus, "cnc_always");
  assert.strictEqual(out.result.comparison.breakEvenTotalVolume, null);
  assert.strictEqual(out.result.comparison.recommendedProcess, "CNC");
});

// 6. Edge case: MIM always cheaper from unit 1 (CNC fixed > MIM fixed and MIM var < CNC var)
test("Edge case: MIM cheaper from unit 1", () => {
  const custom = Object.assign({}, calc.DEFAULT_INPUTS, {
    mimToolingCost: 5000,
    cncNreFixtureCost: 8000,
    cncSetupCostPerBatch: 500
  });
  const out = calc.calculateComparison(custom);
  assert.strictEqual(out.ok, true);
  assert.strictEqual(out.result.comparison.breakEvenStatus, "mim_always");
  assert.strictEqual(out.result.comparison.breakEvenTotalVolume, 0);
  assert.strictEqual(out.result.comparison.recommendedProcess, "MIM");
});

// 7. Edge case: Heavy part (>100 g) triggers engineering advisory
test("Engineering advisory triggers for heavy parts (>100 g)", () => {
  const heavy = Object.assign({}, calc.DEFAULT_INPUTS, { partWeightG: 150 });
  const out = calc.calculateComparison(heavy);
  assert.strictEqual(out.ok, true);
  assert.ok(
    out.result.advisories.some((a) => a.text.includes("exceeds 100 g")),
    "Should emit weight advisory when partWeightG > 100"
  );
});

// 8. Validation guards: negative, NaN, empty, non-integer, out-of-range
test("Input validation rejects NaN, negative, empty, non-integer, and out-of-range inputs", () => {
  const bad = Object.assign({}, calc.DEFAULT_INPUTS, {
    annualVolume: 1234.5,       // non-integer
    partWeightG: -5,            // negative
    mimYieldPct: 120,           // > 100
    cncCycleTimeMin: "abc",     // NaN
    mimToolingCost: ""          // empty
  });
  const out = calc.calculateComparison(bad);
  assert.strictEqual(out.ok, false);
  assert.ok(out.errors.annualVolume, "Should flag non-integer annualVolume");
  assert.ok(out.errors.partWeightG, "Should flag negative partWeightG");
  assert.ok(out.errors.mimYieldPct, "Should flag >100 mimYieldPct");
  assert.ok(out.errors.cncCycleTimeMin, "Should flag NaN cncCycleTimeMin");
  assert.ok(out.errors.mimToolingCost, "Should flag empty mimToolingCost");
});

// 9. Native SVG chart rendering (both unit & total modes)
test("SVG chart renders valid markup in both unit and total modes", () => {
  const out = calc.calculateComparison(calc.DEFAULT_INPUTS);
  const svgUnit = calc.renderSvgChart(out.result, "unit");
  const svgTotal = calc.renderSvgChart(out.result, "total");
  assert.ok(svgUnit.startsWith("<svg") && svgUnit.endsWith("</svg>"), "Unit SVG should be valid");
  assert.ok(svgUnit.includes("Effective Unit Cost"), "Unit SVG should label Y axis");
  assert.ok(svgUnit.includes("Break-Even"), "Unit SVG should mark break-even");
  assert.ok(svgTotal.startsWith("<svg") && svgTotal.endsWith("</svg>"), "Total SVG should be valid");
  assert.ok(svgTotal.includes("Total Program Cost"), "Total SVG should label Y axis");
});

// 10. RFQ summary text generator includes demo disclaimer and contact info
test("RFQ summary text includes demo disclaimer and EPOCH SYMBOL contact", () => {
  const out = calc.calculateComparison(calc.DEFAULT_INPUTS);
  const txt = calc.buildRfqSummaryText(out.result);
  assert.ok(txt.includes("Indicative Demo Model"), "Should clearly state indicative demo model");
  assert.ok(txt.includes("not a formal quote"), "Should state not a formal quote");
  assert.ok(txt.includes("info@epochsymbol.com"), "Should include contact email");
  assert.ok(txt.includes("https://www.epochsymbol.com/contact/"), "Should include contact URL");
});

console.log("\n--- Summary: " + passed + " passed, " + failed + " failed ---");
if (failed > 0) process.exit(1);

// Print key preset outputs for documentation verification
console.log("\n--- Verified Preset Outputs ---");
for (const key of Object.keys(calc.PRESETS)) {
  const p = calc.PRESETS[key];
  const r = calc.calculateComparison(p.inputs).result;
  console.log(
    p.label +
      " | Total Vol: " + r.totalVolume.toLocaleString("en-US") +
      " | MIM Unit: $" + r.mim.unitCost.toFixed(2) +
      " | CNC Unit: $" + r.cnc.unitCost.toFixed(2) +
      " | Break-Even: " + (r.comparison.breakEvenTotalVolume !== null ? r.comparison.breakEvenTotalVolume.toLocaleString("en-US") + " pcs" : "N/A") +
      " | Winner: " + r.comparison.recommendedProcess +
      " (Savings: $" + Math.round(r.comparison.totalSavings).toLocaleString("en-US") + ", " + r.comparison.savingsPct.toFixed(1) + "%)"
  );
}
