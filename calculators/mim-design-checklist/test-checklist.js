/* eslint-disable no-console */
"use strict";

var assert = require("assert");
var fs = require("fs");
var path = require("path");
var M = require("./checklist.js");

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

function makeWithStates(override) {
  var a = M.createBlankAssessment();
  if (typeof override === "string") {
    M.ITEMS.forEach(function (it) { a.states[it.id] = override; });
  } else if (override) {
    Object.keys(override).forEach(function (k) { a.states[k] = override[k]; });
  }
  return a;
}

console.log("Running MIM Design Checklist boundary test suite (Round 2 P0-1)...\n");

// 1. Structure integrity
test("1. Checklist contains 8 categories and 28 unique items", function () {
  assert.strictEqual(M.CATEGORIES.length, 8);
  assert.strictEqual(M.ITEMS.length, 28);
  var seen = {};
  M.ITEMS.forEach(function (it) {
    assert.ok(!seen[it.id], "Duplicate item ID: " + it.id);
    seen[it.id] = true;
  });
});

// 2. Boundary: 0 checked (all 28 unchecked)
test("2. Boundary: 0 checked (all 28 unchecked) -> not-started, score null, completionPct 0", function () {
  var s = M.scoreAssessment(makeWithStates("unchecked"));
  assert.strictEqual(s.checked, 0);
  assert.strictEqual(s.completionPct, 0);
  assert.strictEqual(s.progressPct, 0);
  assert.strictEqual(s.evaluatedScore, null);
  assert.strictEqual(s.score, null);
  assert.strictEqual(s.band, "not-started");
  assert.strictEqual(s.complete, false);
  assert.strictEqual(s.readinessConclusionAllowed, false);
});

// 3. Boundary (THE REPORTED BUG): 1 pass + 27 unchecked -> MUST NOT be ready!
test("3. Boundary (reported bug): 1 pass + 27 unchecked -> band=incomplete (never ready), completionPct=3.6, evaluatedScore=100", function () {
  var override = {};
  override[M.ITEMS[0].id] = "pass";
  var s = M.scoreAssessment(makeWithStates(override));
  assert.strictEqual(s.checked, 1);
  assert.strictEqual(s.counts.unchecked, 27);
  assert.strictEqual(s.completionPct, 3.6);
  assert.strictEqual(s.evaluatedScore, 100);
  assert.strictEqual(s.band, "incomplete");
  assert.notStrictEqual(s.band, "ready");
  assert.strictEqual(s.complete, false);
  assert.strictEqual(s.readinessConclusionAllowed, false);
  assert.ok(/Incomplete/i.test(s.bandLabel));
  assert.ok(/27 Items Remaining/i.test(s.bandLabel));
});

// 4. Boundary: 1 high-risk + 27 unchecked -> high-risk takes priority over incomplete!
test("4. Boundary: 1 high-risk + 27 unchecked -> band=high-risk prioritized over incomplete", function () {
  var override = {};
  override[M.ITEMS[0].id] = "risk";
  var s = M.scoreAssessment(makeWithStates(override));
  assert.strictEqual(s.checked, 1);
  assert.strictEqual(s.completionPct, 3.6);
  assert.strictEqual(s.evaluatedScore, 0);
  assert.strictEqual(s.band, "high-risk");
  assert.strictEqual(s.hasHighRisk, true);
  assert.strictEqual(s.complete, false);
  assert.ok(/High Risk/i.test(s.bandLabel));
  assert.ok(/Incomplete/i.test(s.bandLabel));
  var adv = M.buildAdvisories(makeWithStates(override), s);
  assert.strictEqual(adv[0].id, "high-risk", "High-risk advisory must be first");
});

// 5. Boundary: 1 needs-review + 27 unchecked -> incomplete (not ready, not final needs-review)
test("5. Boundary: 1 needs-review + 27 unchecked -> band=incomplete, evaluatedScore=50", function () {
  var override = {};
  override[M.ITEMS[0].id] = "review";
  var s = M.scoreAssessment(makeWithStates(override));
  assert.strictEqual(s.evaluatedScore, 50);
  assert.strictEqual(s.completionPct, 3.6);
  assert.strictEqual(s.band, "incomplete");
  assert.strictEqual(s.complete, false);
});

// 6. Boundary: 27 pass + 1 unchecked -> MUST still be incomplete (never ready!)
test("6. Boundary: 27 pass + 1 unchecked -> band=incomplete (1 item remaining), never ready", function () {
  var a = makeWithStates("pass");
  a.states[M.ITEMS[27].id] = "unchecked";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.checked, 27);
  assert.strictEqual(s.counts.unchecked, 1);
  assert.strictEqual(s.completionPct, 96.4);
  assert.strictEqual(s.evaluatedScore, 100);
  assert.strictEqual(s.band, "incomplete");
  assert.strictEqual(s.complete, false);
  assert.ok(/1 Item Remaining/i.test(s.bandLabel));
});

// 7. Boundary: 27 pass + 1 high-risk (complete) -> high-risk despite 96.4% evaluated score
test("7. Boundary: 27 pass + 1 high-risk (100% complete) -> band=high-risk prioritized despite 96.4% score", function () {
  var a = makeWithStates("pass");
  a.states[M.ITEMS[27].id] = "risk";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.completionPct, 100);
  assert.strictEqual(s.evaluatedScore, 96.4);
  assert.strictEqual(s.band, "high-risk");
  assert.ok(/Redesign Required/i.test(s.bandLabel));
});

// 8. Boundary: 26 pass + 1 high-risk + 1 unchecked -> high-risk prioritized even when incomplete
test("8. Boundary: 26 pass + 1 high-risk + 1 unchecked -> band=high-risk (incomplete)", function () {
  var a = makeWithStates("pass");
  a.states[M.ITEMS[26].id] = "risk";
  a.states[M.ITEMS[27].id] = "unchecked";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, false);
  assert.strictEqual(s.band, "high-risk");
  assert.ok(/Incomplete/i.test(s.bandLabel));
});

// 9. Boundary: ALL 28 marked N/A -> band=not-applicable, evaluatedScore=null (NEVER 100!)
test("9. Boundary: All 28 marked N/A -> band=not-applicable, evaluatedScore=null (never 100)", function () {
  var a = makeWithStates("na");
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.completionPct, 100);
  assert.strictEqual(s.applicable, 0);
  assert.strictEqual(s.scored, 0);
  assert.strictEqual(s.evaluatedScore, null);
  assert.strictEqual(s.score, null);
  assert.strictEqual(s.band, "not-applicable");
  assert.notStrictEqual(s.band, "ready");
  assert.strictEqual(s.readinessConclusionAllowed, false);
  var adv = M.buildAdvisories(a, s);
  assert.ok(adv.some(function (x) { return x.id === "all-na"; }));
});

// 10. Boundary: 27 N/A + 1 unchecked -> incomplete, evaluatedScore=null
test("10. Boundary: 27 N/A + 1 unchecked -> band=incomplete, evaluatedScore=null", function () {
  var a = makeWithStates("na");
  a.states[M.ITEMS[27].id] = "unchecked";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, false);
  assert.strictEqual(s.evaluatedScore, null);
  assert.strictEqual(s.band, "incomplete");
});

// 11. Boundary: 27 N/A + 1 pass (100% complete) -> ready, evaluatedScore=100
test("11. Boundary: 27 N/A + 1 pass (complete) -> band=ready, evaluatedScore=100", function () {
  var a = makeWithStates("na");
  a.states[M.ITEMS[0].id] = "pass";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.scored, 1);
  assert.strictEqual(s.evaluatedScore, 100);
  assert.strictEqual(s.band, "ready");
});

// 12. Boundary: 27 N/A + 1 needs-review (complete) -> high-risk because evaluatedScore=50 < 60
test("12. Boundary: 27 N/A + 1 needs-review (complete) -> evaluatedScore=50 (<60) -> band=high-risk", function () {
  var a = makeWithStates("na");
  a.states[M.ITEMS[0].id] = "review";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.evaluatedScore, 50);
  assert.strictEqual(s.band, "high-risk");
});

// 13. Boundary: 27 N/A + 1 high-risk (complete) -> band=high-risk, evaluatedScore=0
test("13. Boundary: 27 N/A + 1 high-risk (complete) -> band=high-risk, evaluatedScore=0", function () {
  var a = makeWithStates("na");
  a.states[M.ITEMS[0].id] = "risk";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.evaluatedScore, 0);
  assert.strictEqual(s.band, "high-risk");
});

// 14. Boundary: All 28 pass -> band=ready, evaluatedScore=100, completionPct=100
test("14. Boundary: All 28 pass -> band=ready, evaluatedScore=100, completionPct=100", function () {
  var s = M.scoreAssessment(makeWithStates("pass"));
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.completionPct, 100);
  assert.strictEqual(s.evaluatedScore, 100);
  assert.strictEqual(s.band, "ready");
  assert.strictEqual(s.readinessConclusionAllowed, true);
});

// 15. Boundary: All 28 needs-review -> evaluatedScore=50 (<60) -> band=high-risk
test("15. Boundary: All 28 needs-review -> evaluatedScore=50 (<60) -> band=high-risk", function () {
  var s = M.scoreAssessment(makeWithStates("review"));
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.evaluatedScore, 50);
  assert.strictEqual(s.band, "high-risk");
});

// 16. Boundary: 27 pass + 1 needs-review (complete) -> score 98.2 but review > 0 -> band=needs-review
test("16. Boundary: 27 pass + 1 needs-review (complete) -> evaluatedScore=98.2, band=needs-review", function () {
  var a = makeWithStates("pass");
  a.states[M.ITEMS[0].id] = "review";
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.evaluatedScore, 98.2);
  assert.strictEqual(s.band, "needs-review");
});

// 17. Boundary: Mixed 10 pass + 10 review + 8 N/A (complete) -> score = (10 + 5)/20 = 75% -> needs-review
test("17. Boundary: Mixed 10 pass + 10 review + 8 N/A (complete) -> evaluatedScore=75, band=needs-review", function () {
  var a = M.createBlankAssessment();
  M.ITEMS.forEach(function (it, idx) {
    if (idx < 10) a.states[it.id] = "pass";
    else if (idx < 20) a.states[it.id] = "review";
    else a.states[it.id] = "na";
  });
  var s = M.scoreAssessment(a);
  assert.strictEqual(s.complete, true);
  assert.strictEqual(s.scored, 20);
  assert.strictEqual(s.evaluatedScore, 75);
  assert.strictEqual(s.band, "needs-review");
});

// 18. SVG Gauge sync across incomplete, all-NA, and ready states
test("18. SVG gauge renders neutral incomplete state and N/A for all-NA without green Ready", function () {
  var svgInc = M.renderGaugeSvg(100, "incomplete", { complete: false });
  assert.ok(svgInc.indexOf("#475569") !== -1, "Incomplete gauge should use neutral slate stroke");
  assert.ok(svgInc.indexOf("Evaluated (Incomplete)") !== -1);
  assert.strictEqual(svgInc.indexOf("#0f766e"), -1, "Incomplete gauge must not use ready green");

  var svgNa = M.renderGaugeSvg(null, "not-applicable", { complete: true });
  assert.ok(svgNa.indexOf(">N/A<") !== -1);
  assert.ok(svgNa.indexOf("All Items N/A") !== -1);
});

// 19. Exported Markdown & Plain-Text reports stay synchronized for incomplete & all-NA
test("19. Markdown and Plain-Text reports reflect separated completion/score and withhold conclusion when incomplete", function () {
  var override = {};
  override[M.ITEMS[0].id] = "pass";
  var aInc = makeWithStates(override);
  var mdInc = M.buildMarkdownReport(aInc, "2026-12-26");
  var txtInc = M.buildPlainTextSummary(aInc, "2026-12-26");
  assert.ok(mdInc.indexOf("Assessment Incomplete") !== -1);
  assert.ok(mdInc.indexOf("Check Completion Rate:** 1 / 28") !== -1);
  assert.ok(mdInc.indexOf("Withheld (27 items remaining unchecked)") !== -1);
  assert.ok(txtInc.indexOf("Assessment Incomplete") !== -1);
  assert.ok(txtInc.indexOf("Readiness Conclusion: Withheld") !== -1);

  var aNa = makeWithStates("na");
  var mdNa = M.buildMarkdownReport(aNa, "2026-12-26");
  var txtNa = M.buildPlainTextSummary(aNa, "2026-12-26");
  assert.ok(mdNa.indexOf("Not Applicable — No Items Evaluated") !== -1);
  assert.ok(mdNa.indexOf("all 28 items marked Not Applicable") !== -1);
  assert.ok(txtNa.indexOf("Not Applicable — No Items Evaluated") !== -1);
});

// 20. Presets, invalid context inputs & DOM ID integrity
test("20. Presets load cleanly, invalid context is rejected, and all required DOM IDs exist in index.html", function () {
  var pBlank = M.scoreAssessment(M.loadPreset("blank"));
  assert.strictEqual(pBlank.band, "not-started");
  assert.strictEqual(pBlank.evaluatedScore, null);
  var pReady = M.scoreAssessment(M.loadPreset("smart-lock-ready"));
  assert.strictEqual(pReady.band, "ready");
  assert.strictEqual(pReady.complete, true);
  var pComplex = M.scoreAssessment(M.loadPreset("complex-gear-dfm"));
  assert.strictEqual(pComplex.band, "high-risk");
  assert.strictEqual(pComplex.hasHighRisk, true);

  var bad = M.validateContext({ partName: "Test", material: "bad_mat", weightG: -5, annualVolume: 0, maxWallMm: -1 });
  assert.strictEqual(bad.ok, false);
  assert.ok(bad.errors.material && bad.errors.weightG && bad.errors.annualVolume && bad.errors.maxWallMm);

  var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  ["dash-band", "gauge-container", "dash-progress", "progress-bar", "progress-bar-fill", "dash-progress-pct", "dash-score", "dash-score-sub", "count-pass", "count-review", "count-risk", "count-na", "count-unchecked", "advisories", "category-breakdown-body"].forEach(function (id) {
    assert.ok(html.indexOf('id="' + id + '"') !== -1, "Missing DOM id in index.html: " + id);
  });
});

console.log("\nSummary: " + passed + " passed, " + failed + " failed (total " + (passed + failed) + ").");
if (failed > 0) process.exit(1);
