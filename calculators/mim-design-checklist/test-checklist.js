/**
 * Automated Node.js unit test suite for EPOCH SYMBOL MIM Design Checklist
 * Run: node /workspace/geo-seo/09-mim-design-checklist-tool/test-checklist.js
 */
"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const tool = require("./checklist.js");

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

console.log("=== EPOCH SYMBOL MIM Design Checklist Test Suite ===\n");

test("Checklist has 8 categories and 24–28 items, each with 4 selectable states", () => {
  assert.strictEqual(tool.CATEGORIES.length, 8);
  assert.ok(tool.ITEMS.length >= 24 && tool.ITEMS.length <= 28, "item count " + tool.ITEMS.length);
  const ids = new Set(tool.ITEMS.map((i) => i.id));
  assert.strictEqual(ids.size, tool.ITEMS.length, "item ids must be unique");
  tool.CATEGORIES.forEach((cat) => {
    assert.ok(tool.ITEMS.some((i) => i.category === cat.id), "category " + cat.id + " has items");
  });
  assert.deepStrictEqual(tool.STATES, ["unchecked", "pass", "review", "risk", "na"]);
  const titles = tool.CATEGORIES.map((c) => c.title);
  [
    "Wall Thickness & Uniformity",
    "Fillets, Radii & Sharp Corners",
    "Draft Angles & Mold Ejection",
    "Holes, Threads & Undercuts",
    "Gate, Parting Line & Ejector Pin Marks",
    "Sintering Support & Shrinkage",
    "Tolerances & Secondary Machining",
    "Material, Surface Finish & RFQ Readiness"
  ].forEach((t) => assert.ok(titles.includes(t), "missing category " + t));
});

test("Blank preset starts unchecked with no score", () => {
  const s = tool.scoreAssessment(tool.loadPreset("blank"));
  assert.strictEqual(s.checked, 0);
  assert.strictEqual(s.total, tool.ITEMS.length);
  assert.strictEqual(s.score, null);
  assert.strictEqual(s.band, "not-started");
  assert.strictEqual(s.counts.unchecked, tool.ITEMS.length);
});

test("Smart Lock Latch sample is fully assessed and ready", () => {
  const a = tool.loadPreset("smart-lock-ready");
  const s = tool.scoreAssessment(a);
  assert.strictEqual(s.counts.unchecked, 0);
  assert.strictEqual(s.counts.risk, 0);
  assert.strictEqual(s.counts.review, 0);
  assert.strictEqual(s.score, 100);
  assert.strictEqual(s.band, "ready");
  assert.strictEqual(a.context.partName, "Smart Lock Latch (sample)");
  assert.strictEqual(tool.checkWallThickness(a.context.maxWallMm).status, "within");
});

test("Complex Gear sample needs DFM and includes high-risk items", () => {
  const a = tool.loadPreset("complex-gear-dfm");
  const s = tool.scoreAssessment(a);
  assert.ok(s.counts.risk >= 3, "expected several high-risk items");
  assert.ok(s.counts.review >= 3, "expected needs-review items");
  assert.strictEqual(s.band, "high-risk");
  assert.ok(s.score < 85, "score should not look ready, got " + s.score);
  assert.strictEqual(tool.checkWallThickness(a.context.maxWallMm).status, "above");
  const scored = s.counts.pass + s.counts.review + s.counts.risk;
  const expected = Math.round(((s.counts.pass + s.counts.review * 0.5) / scored) * 1000) / 10;
  assert.strictEqual(s.score, expected);
});

test("N/A items are excluded from the readiness score", () => {
  const a = tool.createBlankAssessment();
  const ids = tool.ITEMS.map((i) => i.id);
  a.states[ids[0]] = "pass";
  a.states[ids[1]] = "risk";
  a.states[ids[2]] = "na";
  a.states[ids[3]] = "na";
  const s = tool.scoreAssessment(a);
  // (1 + 0) / 2 * 100 = 50
  assert.strictEqual(s.score, 50);
  assert.strictEqual(s.counts.na, 2);
  assert.strictEqual(s.scored, 2);
  assert.strictEqual(s.applicable, tool.ITEMS.length - 2);
  assert.strictEqual(s.checked, 4);
});

test("Needs Review contributes half credit", () => {
  const a = tool.createBlankAssessment();
  a.states[tool.ITEMS[0].id] = "pass";
  a.states[tool.ITEMS[1].id] = "review";
  const s = tool.scoreAssessment(a);
  assert.strictEqual(s.score, 75);
  assert.strictEqual(s.band, "needs-review");
});

test("Any High Risk item forces the high-risk band even if the numeric score is high", () => {
  const a = tool.createBlankAssessment();
  tool.ITEMS.forEach((it, idx) => { a.states[it.id] = idx === 0 ? "risk" : "pass"; });
  const s = tool.scoreAssessment(a);
  assert.ok(s.score > 85);
  assert.strictEqual(s.band, "high-risk");
});

test("Filters return High Risk, Needs Review, and Unchecked items", () => {
  const a = tool.loadPreset("complex-gear-dfm");
  const s = tool.scoreAssessment(a);
  assert.strictEqual(tool.filterItems(a.states, "all").length, tool.ITEMS.length);
  assert.strictEqual(tool.filterItems(a.states, "risk").length, s.counts.risk);
  assert.strictEqual(tool.filterItems(a.states, "review").length, s.counts.review);
  assert.strictEqual(tool.filterItems(a.states, "unchecked").length, s.counts.unchecked);
  tool.filterItems(a.states, "risk").forEach((id) => assert.strictEqual(a.states[id], "risk"));
  assert.strictEqual(tool.filterItems(a.states, "unknown-filter").length, tool.ITEMS.length);
});

test("Optional context accepts blanks and rejects invalid numbers", () => {
  const empty = tool.validateContext({});
  assert.strictEqual(empty.ok, true);

  const ok = tool.validateContext({
    partName: "Latch DWG-1",
    material: "316L",
    weightG: "12.5",
    annualVolume: "10000",
    maxWallMm: "2.4"
  });
  assert.strictEqual(ok.ok, true);
  assert.strictEqual(ok.values.weightG, 12.5);
  assert.strictEqual(ok.values.annualVolume, 10000);

  const bad = tool.validateContext({
    partName: "x".repeat(81),
    material: "unobtainium",
    weightG: "-3",
    annualVolume: "10.5",
    maxWallMm: "abc"
  });
  assert.strictEqual(bad.ok, false);
  assert.ok(bad.errors.partName);
  assert.ok(bad.errors.material);
  assert.ok(bad.errors.weightG);
  assert.ok(bad.errors.annualVolume);
  assert.ok(bad.errors.maxWallMm);

  const notes = tool.validateNotes({ "wall-range": "n".repeat(201) });
  assert.strictEqual(notes.ok, false);
});

test("Wall thickness instant check covers the 1–4 mm preliminary range and < 0.8 mm", () => {
  assert.strictEqual(tool.checkWallThickness("").status, "empty");
  assert.strictEqual(tool.checkWallThickness("2.5").status, "within");
  assert.strictEqual(tool.checkWallThickness("1").status, "within");
  assert.strictEqual(tool.checkWallThickness("4").status, "within");
  assert.strictEqual(tool.checkWallThickness("4.1").status, "above");
  assert.strictEqual(tool.checkWallThickness("0.9").status, "below");
  assert.strictEqual(tool.checkWallThickness("0.7").status, "very-thin");
  assert.strictEqual(tool.checkWallThickness("-1").status, "invalid");
  assert.match(tool.checkWallThickness("2").message, /1–4 mm preliminary/);
});

test("Advisories flag weight > 100 g, wall outside range, and high-risk items", () => {
  const a = tool.createBlankAssessment();
  a.context.weightG = "140";
  a.context.maxWallMm = "0.6";
  a.states[tool.ITEMS[0].id] = "risk";
  const ids = tool.buildAdvisories(a).map((x) => x.id);
  assert.ok(ids.includes("weight"));
  assert.ok(ids.includes("wall"));
  assert.ok(ids.includes("high-risk"));

  const b = tool.createBlankAssessment();
  b.context.weightG = "80";
  b.context.maxWallMm = "2.2";
  const idsB = tool.buildAdvisories(b).map((x) => x.id);
  assert.ok(!idsB.includes("weight"));
  assert.ok(!idsB.includes("wall"));

  const gear = tool.buildAdvisories(tool.loadPreset("complex-gear-dfm")).map((x) => x.id);
  assert.ok(gear.includes("wall"));
  assert.ok(gear.includes("high-risk"));
});

test("Markdown and plain-text reports include score, statuses, notes, and RFQ link", () => {
  const a = tool.loadPreset("complex-gear-dfm");
  const md = tool.buildMarkdownReport(a, "2026-12-26");
  const txt = tool.buildPlainTextSummary(a, "2026-12-26");
  const s = tool.scoreAssessment(a);
  [md, txt].forEach((report) => {
    assert.ok(report.includes("Complex Gear (sample)"));
    assert.ok(report.includes(String(s.score)));
    assert.ok(report.includes("High Risk"));
    assert.ok(report.includes("https://www.epochsymbol.com/contact/"));
    assert.ok(report.includes("First-article inspection reports available on request"));
  });
  assert.ok(md.includes("| Status |"));
  assert.ok(md.includes("Sample note: 6.5 mm hub section"));
  assert.ok(md.includes("N/A"));
  assert.ok(txt.includes("HIGH-RISK ITEMS"));
});

test("SVG readiness gauge renders a score and an empty state", () => {
  const svg = tool.renderGaugeSvg(98.4, "ready");
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("98.4%"));
  assert.ok(svg.includes("</svg>"));
  const empty = tool.renderGaugeSvg(null, "not-started");
  assert.ok(empty.includes("—"));
});

test("DOM IDs in index.html are unique and required controls exist", () => {
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const ids = [];
  const re = /\sid="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) ids.push(m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepStrictEqual(dup, [], "duplicate ids: " + dup.join(", "));

  const required = [
    "context-form", "partName", "material", "weightG", "annualVolume", "maxWallMm",
    "err-partName", "err-material", "err-weightG", "err-annualVolume", "err-maxWallMm",
    "wall-check", "weight-advisory", "checklist-root", "filter-empty",
    "filter-count-risk", "filter-count-review", "filter-count-unchecked",
    "dash-title", "dash-band", "gauge-container", "dash-progress", "dash-progress-pct",
    "progress-bar", "progress-bar-fill", "dash-score",
    "count-pass", "count-review", "count-risk", "count-na", "count-unchecked",
    "advisories", "category-breakdown", "category-breakdown-body",
    "btn-copy-markdown", "btn-copy-text", "btn-print", "copy-feedback",
    "export-fallback", "export-fallback-text"
  ];
  required.forEach((id) => assert.ok(ids.includes(id), "missing id " + id));

  tool.ITEMS.forEach((it) => {
    assert.ok(ids.includes("item-" + it.id), "missing item " + it.id);
    assert.ok(ids.includes("note-" + it.id), "missing note " + it.id);
    assert.ok(html.includes('name="state-' + it.id + '"'), "missing radios for " + it.id);
  });
  tool.CATEGORIES.forEach((cat) => {
    assert.ok(ids.includes("cat-progress-" + cat.id), "missing category progress " + cat.id);
  });

  const itemCount = (html.match(/class="check-item"/g) || []).length;
  assert.strictEqual(itemCount, tool.ITEMS.length);

  assert.ok(html.includes('<link rel="canonical" href="https://www.epochsymbol.com/tools/mim-design-checklist/"'));
  assert.ok(html.includes("https://www.epochsymbol.com/contact/"));
  assert.ok(html.includes("https://www.epochsymbol.com/insights/mim-design-guide/"));
  assert.ok(html.includes("https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/"));
  assert.ok(html.includes("Request a Drawing-Based DFM Review"));
  assert.ok(!/type="email"/i.test(html), "no email gate");
  assert.ok(html.includes('href="styles.css"'));
  assert.ok(html.includes('src="checklist.js"'));
});

test("Print stylesheet is present", () => {
  const css = fs.readFileSync(path.join(__dirname, "styles.css"), "utf8");
  assert.ok(css.includes("@media print"));
});

test("Compliance scan across tool files finds no red-line terms", () => {
  const files = ["index.html", "styles.css", "checklist.js"];
  const banned = [
    /IATF/i,
    /ISO\s*9001/i,
    /PPAP/i,
    /medical/i,
    /military/i,
    /defense/i,
    /defence/i,
    /shielding/i,
    /屏蔽/,
    /simsen/i,
    /司密森/,
    /own factory/i,
    /our factory/i,
    /self-owned/i,
    /in-house factory/i
  ];
  files.forEach((f) => {
    const text = fs.readFileSync(path.join(__dirname, f), "utf8");
    banned.forEach((re) => {
      assert.ok(!re.test(text), f + " matched " + re);
    });
  });
});

console.log("\n" + passed + " passed, " + failed + " failed, " + (passed + failed) + " total");
if (failed) process.exit(1);
