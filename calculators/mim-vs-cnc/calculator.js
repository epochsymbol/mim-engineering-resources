/**
 * EPOCH SYMBOL — MIM vs CNC Cost Comparison Calculator
 * Pure, zero-dependency calculation engine + browser UI controller.
 * Works both in browser (<script src="calculator.js">) and in Node.js (require('./calculator.js')).
 *
 * IMPORTANT: All default cost, tooling, and cycle-time parameters are
 * Editable Demo Parameters (Indicative Reference Only — Not a Formal Quote).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.EpochMimCncCalculator = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Editable Demo Reference Data (Indicative Only — Not Official Quotes)
  // ---------------------------------------------------------------------------
  var MATERIALS = {
    "316L": {
      id: "316L",
      name: "316L Stainless Steel",
      mimFeedstockPricePerKg: 32,
      cncRawStockPricePerKg: 9.5,
      note: "Corrosion-resistant austenitic stainless steel; common in locks, hardware, and industrial components."
    },
    "17-4PH": {
      id: "17-4PH",
      name: "17-4PH Stainless Steel",
      mimFeedstockPricePerKg: 38,
      cncRawStockPricePerKg: 14.0,
      note: "Precipitation-hardening stainless steel; high strength, slower CNC machinability."
    },
    "4605": {
      id: "4605",
      name: "4605 Low-Alloy Steel (Fe-2Ni)",
      mimFeedstockPricePerKg: 24,
      cncRawStockPricePerKg: 5.5,
      note: "Heat-treatable low-alloy steel; widely used in gears, power tools, and automotive linkages."
    },
    "304L": {
      id: "304L",
      name: "304L Stainless Steel",
      mimFeedstockPricePerKg: 30,
      cncRawStockPricePerKg: 8.5,
      note: "General-purpose austenitic stainless steel for structural and consumer hardware."
    },
    "custom": {
      id: "custom",
      name: "Custom Alloy (Manual Pricing)",
      mimFeedstockPricePerKg: 32,
      cncRawStockPricePerKg: 10.0,
      note: "Enter your own MIM feedstock and CNC bar/billet stock prices below."
    }
  };

  var PRESETS = {
    "complex-lock-gear": {
      id: "complex-lock-gear",
      label: "Complex Lock / Gear Part",
      summary: "12 g 316L stainless, 25k/yr × 3 yrs (MIM typically favored)",
      inputs: {
        annualVolume: 25000,
        programYears: 3,
        partWeightG: 12,
        materialId: "316L",
        complexityId: "medium",
        mimToolingCost: 22000,
        mimFeedstockPricePerKg: 32,
        mimConversionCostPerPart: 0.85,
        mimYieldPct: 95,
        mimSecondaryOpsPerPart: 0.35,
        cncNreFixtureCost: 1200,
        cncRawStockPricePerKg: 9.5,
        cncBuyToFlyRatio: 3.2,
        cncCycleTimeMin: 7.5,
        cncMachineRatePerHr: 65,
        cncSetupCostPerBatch: 350,
        cncBatchesPerYear: 4,
        cncSecondaryOpsPerPart: 0.40
      }
    },
    "simple-bracket": {
      id: "simple-bracket",
      label: "Simple Bracket",
      summary: "22 g 4605 steel, 5k/yr × 2 yrs (CNC typically favored)",
      inputs: {
        annualVolume: 5000,
        programYears: 2,
        partWeightG: 22,
        materialId: "4605",
        complexityId: "low",
        mimToolingCost: 16000,
        mimFeedstockPricePerKg: 24,
        mimConversionCostPerPart: 0.70,
        mimYieldPct: 96,
        mimSecondaryOpsPerPart: 0.15,
        cncNreFixtureCost: 600,
        cncRawStockPricePerKg: 5.5,
        cncBuyToFlyRatio: 1.8,
        cncCycleTimeMin: 2.2,
        cncMachineRatePerHr: 55,
        cncSetupCostPerBatch: 250,
        cncBatchesPerYear: 2,
        cncSecondaryOpsPerPart: 0.20
      }
    },
    "auto-sensor-housing": {
      id: "auto-sensor-housing",
      label: "High-Volume Sensor Housing",
      summary: "18 g 17-4PH stainless, 80k/yr × 4 yrs (High-volume MIM)",
      inputs: {
        annualVolume: 80000,
        programYears: 4,
        partWeightG: 18,
        materialId: "17-4PH",
        complexityId: "high",
        mimToolingCost: 38000,
        mimFeedstockPricePerKg: 38,
        mimConversionCostPerPart: 1.05,
        mimYieldPct: 94,
        mimSecondaryOpsPerPart: 0.45,
        cncNreFixtureCost: 2400,
        cncRawStockPricePerKg: 14.0,
        cncBuyToFlyRatio: 4.5,
        cncCycleTimeMin: 11.0,
        cncMachineRatePerHr: 75,
        cncSetupCostPerBatch: 450,
        cncBatchesPerYear: 6,
        cncSecondaryOpsPerPart: 0.55
      }
    }
  };

  var DEFAULT_INPUTS = Object.assign({}, PRESETS["complex-lock-gear"].inputs);

  // Validation schema: [min, max, integerOnly, label]
  var FIELD_RULES = {
    annualVolume:             { min: 100,  max: 10000000, integer: true,  label: "Annual Volume (pcs/yr)" },
    programYears:             { min: 1,    max: 10,       integer: false, label: "Program Life (years)" },
    partWeightG:              { min: 0.2,  max: 500,      integer: false, label: "Finished Part Weight (g)" },
    mimToolingCost:           { min: 1000, max: 500000,   integer: false, label: "MIM Mold Tooling Cost ($)" },
    mimFeedstockPricePerKg:   { min: 5,    max: 500,      integer: false, label: "MIM Feedstock Cost ($/kg)" },
    mimConversionCostPerPart: { min: 0.05, max: 200,      integer: false, label: "MIM Conversion Cost ($/pc)" },
    mimYieldPct:              { min: 50,   max: 100,      integer: false, label: "MIM Process Yield (%)" },
    mimSecondaryOpsPerPart:   { min: 0,    max: 200,      integer: false, label: "MIM Secondary Ops ($/pc)" },
    cncNreFixtureCost:        { min: 0,    max: 100000,   integer: false, label: "CNC Fixture & CAM NRE ($)" },
    cncRawStockPricePerKg:    { min: 1,    max: 500,      integer: false, label: "CNC Raw Stock Cost ($/kg)" },
    cncBuyToFlyRatio:         { min: 1.0,  max: 25.0,     integer: false, label: "CNC Buy-to-Fly Ratio" },
    cncCycleTimeMin:          { min: 0.1,  max: 600,      integer: false, label: "CNC Cycle Time (min/pc)" },
    cncMachineRatePerHr:      { min: 10,   max: 500,      integer: false, label: "CNC Shop Rate ($/hr)" },
    cncSetupCostPerBatch:     { min: 0,    max: 20000,    integer: false, label: "CNC Setup Cost ($/batch)" },
    cncBatchesPerYear:        { min: 1,    max: 52,       integer: true,  label: "CNC Batches per Year" },
    cncSecondaryOpsPerPart:   { min: 0,    max: 200,      integer: false, label: "CNC Secondary Ops ($/pc)" }
  };

  // ---------------------------------------------------------------------------
  // 2. Pure Validation Function
  // ---------------------------------------------------------------------------
  function validateInputs(raw) {
    var errors = {};
    var clean = {};

    if (!raw || typeof raw !== "object") {
      return { valid: false, errors: { _global: "Input object is required." }, values: null };
    }

    var keys = Object.keys(FIELD_RULES);
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i];
      var rule = FIELD_RULES[key];
      var rawVal = raw[key];

      if (rawVal === "" || rawVal === null || rawVal === undefined) {
        errors[key] = rule.label + " is required.";
        continue;
      }

      var num = Number(rawVal);
      if (!Number.isFinite(num)) {
        errors[key] = rule.label + " must be a valid number.";
        continue;
      }
      if (num < rule.min || num > rule.max) {
        errors[key] = rule.label + " must be between " + rule.min.toLocaleString("en-US") + " and " + rule.max.toLocaleString("en-US") + ".";
        continue;
      }
      if (rule.integer && !Number.isInteger(num)) {
        errors[key] = rule.label + " must be a whole number.";
        continue;
      }
      clean[key] = num;
    }

    clean.materialId = MATERIALS[raw.materialId] ? raw.materialId : "custom";
    clean.complexityId = (raw.complexityId === "low" || raw.complexityId === "medium" || raw.complexityId === "high")
      ? raw.complexityId
      : "medium";

    var valid = Object.keys(errors).length === 0;
    return { valid: valid, errors: errors, values: valid ? clean : null };
  }

  // ---------------------------------------------------------------------------
  // 3. Pure Cost & Break-Even Calculation Engine
  // ---------------------------------------------------------------------------
  function calculateComparison(rawInputs) {
    var check = validateInputs(rawInputs);
    if (!check.valid) {
      return { ok: false, errors: check.errors, result: null };
    }

    var inp = check.values;
    var totalVolume = inp.annualVolume * inp.programYears;
    var weightKg = inp.partWeightG / 1000;
    var yieldFactor = inp.mimYieldPct / 100;

    // --- MIM Cost Breakdown ---
    var mimMaterialPerPart = (weightKg * inp.mimFeedstockPricePerKg) / yieldFactor;
    var mimConversionPerPart = inp.mimConversionCostPerPart / yieldFactor;
    var mimSecondaryPerPart = inp.mimSecondaryOpsPerPart;
    var mimVariablePerPart = mimMaterialPerPart + mimConversionPerPart + mimSecondaryPerPart;
    var mimFixedTotal = inp.mimToolingCost;
    var mimAmortizedToolingPerPart = mimFixedTotal / totalVolume;
    var mimUnitCost = mimVariablePerPart + mimAmortizedToolingPerPart;
    var mimTotalProgramCost = mimFixedTotal + mimVariablePerPart * totalVolume;
    var mimAnnualizedCost = mimTotalProgramCost / inp.programYears;

    // --- CNC Cost Breakdown ---
    var cncMaterialPerPart = weightKg * inp.cncBuyToFlyRatio * inp.cncRawStockPricePerKg;
    var cncMachiningPerPart = (inp.cncCycleTimeMin / 60) * inp.cncMachineRatePerHr;
    var cncSecondaryPerPart = inp.cncSecondaryOpsPerPart;
    var cncVariablePerPart = cncMaterialPerPart + cncMachiningPerPart + cncSecondaryPerPart;
    var cncSetupTotal = inp.cncSetupCostPerBatch * inp.cncBatchesPerYear * inp.programYears;
    var cncFixedTotal = inp.cncNreFixtureCost + cncSetupTotal;
    var cncAmortizedFixedPerPart = cncFixedTotal / totalVolume;
    var cncUnitCost = cncVariablePerPart + cncAmortizedFixedPerPart;
    var cncTotalProgramCost = cncFixedTotal + cncVariablePerPart * totalVolume;
    var cncAnnualizedCost = cncTotalProgramCost / inp.programYears;

    // --- Break-Even Volume ---
    // Solve: mimFixedTotal + mimVariablePerPart * V = cncFixedTotal + cncVariablePerPart * V
    // => V = (mimFixedTotal - cncFixedTotal) / (cncVariablePerPart - mimVariablePerPart)
    var fixedDelta = mimFixedTotal - cncFixedTotal;
    var varDelta = cncVariablePerPart - mimVariablePerPart; // positive means MIM has lower variable cost

    var breakEvenStatus;
    var breakEvenTotalVolume = null;
    var breakEvenAnnualVolume = null;
    var paybackYears = null;

    if (Math.abs(varDelta) < 1e-9) {
      // Parallel lines
      if (fixedDelta < -0.01) {
        breakEvenStatus = "mim_always";
        breakEvenTotalVolume = 0;
        breakEvenAnnualVolume = 0;
      } else if (fixedDelta > 0.01) {
        breakEvenStatus = "cnc_always";
      } else {
        breakEvenStatus = "tie_always";
        breakEvenTotalVolume = 0;
        breakEvenAnnualVolume = 0;
      }
    } else if (varDelta > 0) {
      // MIM has lower variable cost per part
      if (fixedDelta <= 0) {
        breakEvenStatus = "mim_always";
        breakEvenTotalVolume = 0;
        breakEvenAnnualVolume = 0;
        paybackYears = 0;
      } else {
        breakEvenStatus = "mim_above_breakeven";
        breakEvenTotalVolume = Math.ceil(fixedDelta / varDelta);
        breakEvenAnnualVolume = breakEvenTotalVolume / inp.programYears;
        paybackYears = breakEvenTotalVolume / inp.annualVolume;
      }
    } else {
      // CNC has lower variable cost per part (varDelta < 0)
      if (fixedDelta >= 0) {
        breakEvenStatus = "cnc_always";
      } else {
        breakEvenStatus = "cnc_above_breakeven";
        breakEvenTotalVolume = Math.ceil(fixedDelta / varDelta);
        breakEvenAnnualVolume = breakEvenTotalVolume / inp.programYears;
      }
    }

    // --- Recommendation & Savings ---
    var diff = cncTotalProgramCost - mimTotalProgramCost; // >0 means MIM saves money
    var recommendedProcess = "TIE";
    if (diff > 0.01) {
      recommendedProcess = "MIM";
    } else if (diff < -0.01) {
      recommendedProcess = "CNC";
    }

    var totalSavings = Math.abs(diff);
    var unitSavings = Math.abs(cncUnitCost - mimUnitCost);
    var higherTotal = Math.max(cncTotalProgramCost, mimTotalProgramCost);
    var savingsPct = higherTotal > 0 ? (totalSavings / higherTotal) * 100 : 0;

    // --- Contextual Engineering Advisories ---
    var advisories = [];
    if (inp.partWeightG > 100) {
      advisories.push({
        level: "warn",
        text: "Part weight exceeds 100 g (" + inp.partWeightG + " g). MIM feedstock and debinding costs typically rise sharply above 50–100 g; consider evaluating Powder Metallurgy (PM), investment casting, or CNC."
      });
    }
    if (savingsPct < 10 && recommendedProcess !== "TIE") {
      advisories.push({
        level: "info",
        text: "Estimated total program cost difference is within 10% (" + savingsPct.toFixed(1) + "%). Tolerance requirements, secondary machining, and cash-flow timing can shift the optimal process—verify with a drawing-based DFM review."
      });
    }
    if (breakEvenStatus === "mim_above_breakeven" && paybackYears !== null && paybackYears > inp.programYears * 0.75 && recommendedProcess === "MIM") {
      advisories.push({
        level: "info",
        text: "MIM tooling payback occurs late in the program (~" + paybackYears.toFixed(1) + " yrs out of " + inp.programYears + " yrs). Confirm demand stability before committing to hard mold tooling."
      });
    }
    if (inp.complexityId === "high" && recommendedProcess === "CNC") {
      advisories.push({
        level: "info",
        text: "For high-complexity 3D geometries, CNC is favored here primarily due to volume. If annual demand scales up later, MIM can eliminate multi-axis setups and high material waste."
      });
    }

    // --- Chart Curve Series ---
    var chartSeries = buildCurveSeries(inp, {
      totalVolume: totalVolume,
      breakEvenTotalVolume: breakEvenTotalVolume,
      mimFixedTotal: mimFixedTotal,
      mimVariablePerPart: mimVariablePerPart,
      cncFixedTotal: cncFixedTotal,
      cncVariablePerPart: cncVariablePerPart
    });

    return {
      ok: true,
      errors: {},
      result: {
        inputs: inp,
        totalVolume: totalVolume,
        mim: {
          materialPerPart: mimMaterialPerPart,
          conversionPerPart: mimConversionPerPart,
          secondaryPerPart: mimSecondaryPerPart,
          variablePerPart: mimVariablePerPart,
          fixedTotal: mimFixedTotal,
          amortizedToolingPerPart: mimAmortizedToolingPerPart,
          unitCost: mimUnitCost,
          totalProgramCost: mimTotalProgramCost,
          annualizedCost: mimAnnualizedCost
        },
        cnc: {
          materialPerPart: cncMaterialPerPart,
          machiningPerPart: cncMachiningPerPart,
          secondaryPerPart: cncSecondaryPerPart,
          variablePerPart: cncVariablePerPart,
          setupTotal: cncSetupTotal,
          nreTotal: inp.cncNreFixtureCost,
          fixedTotal: cncFixedTotal,
          amortizedFixedPerPart: cncAmortizedFixedPerPart,
          unitCost: cncUnitCost,
          totalProgramCost: cncTotalProgramCost,
          annualizedCost: cncAnnualizedCost
        },
        comparison: {
          recommendedProcess: recommendedProcess,
          totalSavings: totalSavings,
          unitSavings: unitSavings,
          savingsPct: savingsPct,
          breakEvenStatus: breakEvenStatus,
          breakEvenTotalVolume: breakEvenTotalVolume,
          breakEvenAnnualVolume: breakEvenAnnualVolume,
          paybackYears: paybackYears
        },
        advisories: advisories,
        chartSeries: chartSeries
      }
    };
  }

  function buildCurveSeries(inp, m) {
    // Choose a clean X range that encompasses both current program volume and break-even (when reasonable)
    var maxVol = Math.max(m.totalVolume * 1.35, 5000);
    if (m.breakEvenTotalVolume && m.breakEvenTotalVolume > 0 && m.breakEvenTotalVolume <= m.totalVolume * 4) {
      maxVol = Math.max(maxVol, Math.round(m.breakEvenTotalVolume * 1.4));
    }
    var minVol = Math.max(100, Math.round(maxVol * 0.025));
    if (m.breakEvenTotalVolume && m.breakEvenTotalVolume > 0) {
      minVol = Math.max(100, Math.min(minVol, Math.round(m.breakEvenTotalVolume * 0.5)));
    }
    if (minVol >= maxVol) minVol = Math.max(100, Math.round(maxVol * 0.1));

    var steps = 48;
    var volSet = {};
    var vols = [];
    for (var i = 0; i <= steps; i++) {
      var v = Math.round(minVol + ((maxVol - minVol) * i) / steps);
      if (!volSet[v]) { volSet[v] = true; vols.push(v); }
    }
    if (m.totalVolume >= minVol && m.totalVolume <= maxVol && !volSet[m.totalVolume]) {
      volSet[m.totalVolume] = true;
      vols.push(m.totalVolume);
    }
    if (m.breakEvenTotalVolume && m.breakEvenTotalVolume >= minVol && m.breakEvenTotalVolume <= maxVol && !volSet[m.breakEvenTotalVolume]) {
      volSet[m.breakEvenTotalVolume] = true;
      vols.push(m.breakEvenTotalVolume);
    }
    vols.sort(function (a, b) { return a - b; });

    var points = [];
    for (var j = 0; j < vols.length; j++) {
      var vol = vols[j];
      var mimTotal = m.mimFixedTotal + m.mimVariablePerPart * vol;
      var cncTotal = m.cncFixedTotal + m.cncVariablePerPart * vol;
      points.push({
        volume: vol,
        mimUnit: mimTotal / vol,
        cncUnit: cncTotal / vol,
        mimTotal: mimTotal,
        cncTotal: cncTotal
      });
    }
    return { minVolume: minVol, maxVolume: maxVol, points: points };
  }

  // ---------------------------------------------------------------------------
  // 4. Formatting Helpers
  // ---------------------------------------------------------------------------
  function fmtCurrency(val, decimals) {
    var d = typeof decimals === "number" ? decimals : 2;
    return "$" + Number(val).toLocaleString("en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d
    });
  }

  function fmtCompactCurrency(val) {
    if (val >= 1000000) return "$" + (val / 1000000).toFixed(2) + "M";
    if (val >= 1000) return "$" + (val / 1000).toFixed(1) + "k";
    return "$" + val.toFixed(0);
  }

  function fmtInt(val) {
    return Math.round(Number(val)).toLocaleString("en-US");
  }

  function fmtCompactVol(val) {
    if (val >= 1000000) return (val / 1000000).toFixed(1) + "M";
    if (val >= 1000) return (val / 1000).toFixed(val >= 10000 ? 0 : 1) + "k";
    return String(Math.round(val));
  }

  function buildRfqSummaryText(res) {
    var inp = res.inputs;
    var mat = MATERIALS[inp.materialId] ? MATERIALS[inp.materialId].name : inp.materialId;
    var beText = "N/A";
    if (res.comparison.breakEvenStatus === "mim_above_breakeven") {
      beText = fmtInt(res.comparison.breakEvenTotalVolume) + " pcs cumulative (~" + fmtInt(res.comparison.breakEvenAnnualVolume) + " pcs/yr)";
    } else if (res.comparison.breakEvenStatus === "mim_always") {
      beText = "MIM lower from unit 1";
    } else if (res.comparison.breakEvenStatus === "cnc_always") {
      beText = "CNC lower across all volumes";
    } else if (res.comparison.breakEvenStatus === "cnc_above_breakeven") {
      beText = fmtInt(res.comparison.breakEvenTotalVolume) + " pcs (CNC lower above break-even)";
    }

    return [
      "=== MIM vs CNC Cost Estimate Summary (Indicative Demo Model) ===",
      "Source: EPOCH SYMBOL Online Calculator (https://www.epochsymbol.com/)",
      "",
      "1. Part & Program Overview",
      "- Material: " + mat,
      "- Finished Part Weight: " + inp.partWeightG + " g",
      "- Geometric Complexity: " + inp.complexityId.toUpperCase(),
      "- Annual Volume: " + fmtInt(inp.annualVolume) + " pcs/yr",
      "- Program Life: " + inp.programYears + " yrs (Total: " + fmtInt(res.totalVolume) + " pcs)",
      "",
      "2. Indicative Cost Comparison (Editable Demo Parameters)",
      "- MIM Effective Unit Cost: " + fmtCurrency(res.mim.unitCost, 2) + "/pc (Tooling: " + fmtCurrency(res.mim.fixedTotal, 0) + ", Variable: " + fmtCurrency(res.mim.variablePerPart, 2) + "/pc)",
      "- CNC Effective Unit Cost: " + fmtCurrency(res.cnc.unitCost, 2) + "/pc (Fixed NRE+Setup: " + fmtCurrency(res.cnc.fixedTotal, 0) + ", Variable: " + fmtCurrency(res.cnc.variablePerPart, 2) + "/pc)",
      "- Estimated Total Program Cost: MIM " + fmtCurrency(res.mim.totalProgramCost, 0) + " vs CNC " + fmtCurrency(res.cnc.totalProgramCost, 0),
      "- Indicated Lower-Cost Process: " + res.comparison.recommendedProcess + " (Est. savings: " + fmtCurrency(res.comparison.totalSavings, 0) + " / " + res.comparison.savingsPct.toFixed(1) + "%)",
      "- Break-Even Volume: " + beText,
      "",
      "Note: Numbers above are indicative estimates only, not a formal quote.",
      "Please attach 3D STEP/IGES and 2D PDF drawings with critical tolerances for a formal DFM & cost review.",
      "Contact: info@epochsymbol.com | https://www.epochsymbol.com/contact/"
    ].join("\n");
  }

  // ---------------------------------------------------------------------------
  // 5. Native SVG Chart Renderer (Zero External Libraries)
  // ---------------------------------------------------------------------------
  function renderSvgChart(res, mode) {
    var series = res.chartSeries;
    var pts = series.points;
    var W = 680;
    var H = 310;
    var pad = { top: 24, right: 24, bottom: 44, left: 68 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var isUnit = mode !== "total";
    var yMax = 0;
    for (var i = 0; i < pts.length; i++) {
      var mVal = isUnit ? pts[i].mimUnit : pts[i].mimTotal;
      var cVal = isUnit ? pts[i].cncUnit : pts[i].cncTotal;
      if (mVal > yMax) yMax = mVal;
      if (cVal > yMax) yMax = cVal;
    }
    // For unit cost, cap extreme hyperbola spike at the very left so the crossing remains legible
    if (isUnit) {
      var refMax = Math.max(res.mim.unitCost, res.cnc.unitCost) * 3.2;
      if (yMax > refMax && refMax > 0) {
        yMax = refMax;
      }
    }
    yMax = yMax > 0 ? yMax * 1.1 : 10;

    var xMin = series.minVolume;
    var xMax = series.maxVolume;
    function mapX(v) {
      return pad.left + ((v - xMin) / (xMax - xMin)) * plotW;
    }
    function mapY(val) {
      var clamped = Math.min(val, yMax);
      return pad.top + plotH - (clamped / yMax) * plotH;
    }

    var mimPath = [];
    var cncPath = [];
    for (var j = 0; j < pts.length; j++) {
      var px = mapX(pts[j].volume).toFixed(1);
      var my = mapY(isUnit ? pts[j].mimUnit : pts[j].mimTotal).toFixed(1);
      var cy = mapY(isUnit ? pts[j].cncUnit : pts[j].cncTotal).toFixed(1);
      mimPath.push((j === 0 ? "M" : "L") + px + "," + my);
      cncPath.push((j === 0 ? "M" : "L") + px + "," + cy);
    }

    // Gridlines (5 horizontal, 4 vertical)
    var gridHtml = [];
    for (var gy = 0; gy <= 4; gy++) {
      var yVal = (yMax * gy) / 4;
      var yPos = mapY(yVal).toFixed(1);
      gridHtml.push('<line x1="' + pad.left + '" y1="' + yPos + '" x2="' + (W - pad.right) + '" y2="' + yPos + '" stroke="#e2e8f0" stroke-width="1"/>');
      var yLabel = isUnit ? fmtCurrency(yVal, yMax < 10 ? 2 : 1) : fmtCompactCurrency(yVal);
      gridHtml.push('<text x="' + (pad.left - 10) + '" y="' + (Number(yPos) + 4) + '" text-anchor="end" fill="#475569" font-size="11">' + yLabel + '</text>');
    }
    for (var gx = 0; gx <= 4; gx++) {
      var xVal = xMin + ((xMax - xMin) * gx) / 4;
      var xPos = mapX(xVal).toFixed(1);
      gridHtml.push('<line x1="' + xPos + '" y1="' + pad.top + '" x2="' + xPos + '" y2="' + (H - pad.bottom) + '" stroke="#f1f5f9" stroke-width="1"/>');
      gridHtml.push('<text x="' + xPos + '" y="' + (H - pad.bottom + 18) + '" text-anchor="middle" fill="#475569" font-size="11">' + fmtCompactVol(xVal) + '</text>');
    }

    // Markers: Current Program Volume & Break-Even Volume
    var markersHtml = [];
    if (res.totalVolume >= xMin && res.totalVolume <= xMax) {
      var curX = mapX(res.totalVolume).toFixed(1);
      var curMimY = mapY(isUnit ? res.mim.unitCost : res.mim.totalProgramCost).toFixed(1);
      var curCncY = mapY(isUnit ? res.cnc.unitCost : res.cnc.totalProgramCost).toFixed(1);
      markersHtml.push('<line x1="' + curX + '" y1="' + pad.top + '" x2="' + curX + '" y2="' + (H - pad.bottom) + '" stroke="#0f172a" stroke-width="1.25" stroke-dasharray="3,3" opacity="0.55"/>');
      markersHtml.push('<circle cx="' + curX + '" cy="' + curMimY + '" r="4.5" fill="#0f766e" stroke="#ffffff" stroke-width="1.5"/>');
      markersHtml.push('<circle cx="' + curX + '" cy="' + curCncY + '" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="1.5"/>');
      markersHtml.push('<text x="' + curX + '" y="' + (pad.top - 7) + '" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="600">Your Volume (' + fmtCompactVol(res.totalVolume) + ')</text>');
    }

    var be = res.comparison.breakEvenTotalVolume;
    if (be && be >= xMin && be <= xMax && (res.comparison.breakEvenStatus === "mim_above_breakeven" || res.comparison.breakEvenStatus === "cnc_above_breakeven")) {
      var beX = mapX(be).toFixed(1);
      var beVal = isUnit
        ? (res.mim.fixedTotal + res.mim.variablePerPart * be) / be
        : (res.mim.fixedTotal + res.mim.variablePerPart * be);
      var beY = mapY(beVal).toFixed(1);
      markersHtml.push('<line x1="' + beX + '" y1="' + pad.top + '" x2="' + beX + '" y2="' + (H - pad.bottom) + '" stroke="#d97706" stroke-width="1.5" stroke-dasharray="5,4"/>');
      markersHtml.push('<circle cx="' + beX + '" cy="' + beY + '" r="5.5" fill="#d97706" stroke="#ffffff" stroke-width="2"/>');
      var labelAnchor = Number(beX) > W - 140 ? "end" : "start";
      var labelDx = labelAnchor === "end" ? -8 : 8;
      markersHtml.push('<text x="' + (Number(beX) + labelDx) + '" y="' + Math.max(pad.top + 16, Number(beY) - 10) + '" text-anchor="' + labelAnchor + '" fill="#b45309" font-size="11" font-weight="700">Break-Even: ' + fmtCompactVol(be) + ' pcs</text>');
    }

    var xAxisTitle = "Cumulative Program Volume (pcs)";
    var yAxisTitle = isUnit ? "Effective Unit Cost (USD/pc)" : "Total Program Cost (USD)";

    return [
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="MIM vs CNC Cost Curve" class="cost-svg">',
      gridHtml.join(""),
      '<line x1="' + pad.left + '" y1="' + (H - pad.bottom) + '" x2="' + (W - pad.right) + '" y2="' + (H - pad.bottom) + '" stroke="#94a3b8" stroke-width="1.2"/>',
      '<line x1="' + pad.left + '" y1="' + pad.top + '" x2="' + pad.left + '" y2="' + (H - pad.bottom) + '" stroke="#94a3b8" stroke-width="1.2"/>',
      '<path d="' + cncPath.join(" ") + '" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linecap="round"/>',
      '<path d="' + mimPath.join(" ") + '" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round"/>',
      markersHtml.join(""),
      '<text x="' + (pad.left + plotW / 2) + '" y="' + (H - 6) + '" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="600">' + xAxisTitle + '</text>',
      '<text x="15" y="' + (pad.top + plotH / 2) + '" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="600" transform="rotate(-90 15 ' + (pad.top + plotH / 2) + ')">' + yAxisTitle + '</text>',
      "</svg>"
    ].join("");
  }

  // ---------------------------------------------------------------------------
  // 6. Browser UI Controller
  // ---------------------------------------------------------------------------
  function initBrowserUI() {
    if (typeof document === "undefined") return;
    var form = document.getElementById("calc-form");
    if (!form) return;

    var chartMode = "unit";
    var lastResult = null;
    var numericKeys = Object.keys(FIELD_RULES);

    function setFormValues(vals) {
      for (var i = 0; i < numericKeys.length; i++) {
        var k = numericKeys[i];
        var el = document.getElementById(k);
        if (el && vals[k] !== undefined) el.value = vals[k];
      }
      var matEl = document.getElementById("materialId");
      if (matEl && vals.materialId) matEl.value = vals.materialId;
      var compEl = document.getElementById("complexityId");
      if (compEl && vals.complexityId) compEl.value = vals.complexityId;
    }

    function readFormValues() {
      var data = {};
      for (var i = 0; i < numericKeys.length; i++) {
        var k = numericKeys[i];
        var el = document.getElementById(k);
        data[k] = el ? el.value.trim() : "";
      }
      var matEl = document.getElementById("materialId");
      data.materialId = matEl ? matEl.value : "316L";
      var compEl = document.getElementById("complexityId");
      data.complexityId = compEl ? compEl.value : "medium";
      return data;
    }

    function showFieldErrors(errors) {
      for (var i = 0; i < numericKeys.length; i++) {
        var k = numericKeys[i];
        var inputEl = document.getElementById(k);
        var errEl = document.getElementById("err-" + k);
        if (!inputEl || !errEl) continue;
        if (errors[k]) {
          inputEl.classList.add("is-invalid");
          inputEl.setAttribute("aria-invalid", "true");
          errEl.textContent = errors[k];
          errEl.hidden = false;
        } else {
          inputEl.classList.remove("is-invalid");
          inputEl.removeAttribute("aria-invalid");
          errEl.textContent = "";
          errEl.hidden = true;
        }
      }
    }

    function updateResults() {
      var raw = readFormValues();
      var out = calculateComparison(raw);
      showFieldErrors(out.errors);

      var errorBanner = document.getElementById("validation-banner");
      var resultsPanel = document.getElementById("results-content");
      if (!out.ok) {
        if (errorBanner) {
          errorBanner.textContent = "Please correct the highlighted input field(s) to update the cost comparison.";
          errorBanner.hidden = false;
        }
        if (resultsPanel) resultsPanel.classList.add("is-stale");
        return;
      }

      if (errorBanner) errorBanner.hidden = true;
      if (resultsPanel) resultsPanel.classList.remove("is-stale");

      var r = out.result;
      lastResult = r;

      // KPI Cards
      var recBadge = document.getElementById("kpi-rec-process");
      var recSub = document.getElementById("kpi-rec-sub");
      if (recBadge && recSub) {
        if (r.comparison.recommendedProcess === "MIM") {
          recBadge.textContent = "MIM Favored";
          recBadge.className = "kpi-value kpi-mim";
          recSub.textContent = "Est. " + fmtCurrency(r.comparison.totalSavings, 0) + " (" + r.comparison.savingsPct.toFixed(1) + "%) lower over " + r.inputs.programYears + " yrs";
        } else if (r.comparison.recommendedProcess === "CNC") {
          recBadge.textContent = "CNC Favored";
          recBadge.className = "kpi-value kpi-cnc";
          recSub.textContent = "Est. " + fmtCurrency(r.comparison.totalSavings, 0) + " (" + r.comparison.savingsPct.toFixed(1) + "%) lower over " + r.inputs.programYears + " yrs";
        } else {
          recBadge.textContent = "Cost Parity";
          recBadge.className = "kpi-value";
          recSub.textContent = "MIM and CNC are effectively tied at this volume";
        }
      }

      var beValEl = document.getElementById("kpi-breakeven");
      var beSubEl = document.getElementById("kpi-breakeven-sub");
      if (beValEl && beSubEl) {
        if (r.comparison.breakEvenStatus === "mim_above_breakeven") {
          beValEl.textContent = fmtInt(r.comparison.breakEvenTotalVolume) + " pcs";
          beSubEl.textContent = "~" + fmtInt(r.comparison.breakEvenAnnualVolume) + " pcs/yr (" + r.comparison.paybackYears.toFixed(1) + " yr payback)";
        } else if (r.comparison.breakEvenStatus === "mim_always") {
          beValEl.textContent = "From Unit 1";
          beSubEl.textContent = "MIM has lower fixed & variable costs";
        } else if (r.comparison.breakEvenStatus === "cnc_always") {
          beValEl.textContent = "No Break-Even";
          beSubEl.textContent = "CNC remains lower across all volumes";
        } else if (r.comparison.breakEvenStatus === "cnc_above_breakeven") {
          beValEl.textContent = fmtInt(r.comparison.breakEvenTotalVolume) + " pcs";
          beSubEl.textContent = "CNC becomes lower above this volume";
        } else {
          beValEl.textContent = "All Volumes";
          beSubEl.textContent = "Identical fixed and variable costs";
        }
      }

      document.getElementById("kpi-mim-unit").textContent = fmtCurrency(r.mim.unitCost, 2);
      document.getElementById("kpi-mim-sub").textContent = "Total: " + fmtCurrency(r.mim.totalProgramCost, 0) + " (" + fmtInt(r.totalVolume) + " pcs)";
      document.getElementById("kpi-cnc-unit").textContent = fmtCurrency(r.cnc.unitCost, 2);
      document.getElementById("kpi-cnc-sub").textContent = "Total: " + fmtCurrency(r.cnc.totalProgramCost, 0) + " (" + fmtInt(r.totalVolume) + " pcs)";

      // Chart
      var chartContainer = document.getElementById("chart-container");
      if (chartContainer) {
        chartContainer.innerHTML = renderSvgChart(r, chartMode);
      }

      // Cost Breakdown Table
      document.getElementById("tbl-mim-mat").textContent = fmtCurrency(r.mim.materialPerPart, 3);
      document.getElementById("tbl-cnc-mat").textContent = fmtCurrency(r.cnc.materialPerPart, 3);
      document.getElementById("tbl-mim-proc").textContent = fmtCurrency(r.mim.conversionPerPart, 3);
      document.getElementById("tbl-cnc-proc").textContent = fmtCurrency(r.cnc.machiningPerPart, 3);
      document.getElementById("tbl-mim-sec").textContent = fmtCurrency(r.mim.secondaryPerPart, 3);
      document.getElementById("tbl-cnc-sec").textContent = fmtCurrency(r.cnc.secondaryPerPart, 3);
      document.getElementById("tbl-mim-var").textContent = fmtCurrency(r.mim.variablePerPart, 3);
      document.getElementById("tbl-cnc-var").textContent = fmtCurrency(r.cnc.variablePerPart, 3);
      document.getElementById("tbl-mim-fix-unit").textContent = fmtCurrency(r.mim.amortizedToolingPerPart, 3);
      document.getElementById("tbl-cnc-fix-unit").textContent = fmtCurrency(r.cnc.amortizedFixedPerPart, 3);
      document.getElementById("tbl-mim-unit").textContent = fmtCurrency(r.mim.unitCost, 2);
      document.getElementById("tbl-cnc-unit").textContent = fmtCurrency(r.cnc.unitCost, 2);
      document.getElementById("tbl-mim-fix-tot").textContent = fmtCurrency(r.mim.fixedTotal, 0);
      document.getElementById("tbl-cnc-fix-tot").textContent = fmtCurrency(r.cnc.fixedTotal, 0);
      document.getElementById("tbl-mim-tot").textContent = fmtCurrency(r.mim.totalProgramCost, 0);
      document.getElementById("tbl-cnc-tot").textContent = fmtCurrency(r.cnc.totalProgramCost, 0);

      // Advisories
      var advBox = document.getElementById("advisories-box");
      if (advBox) {
        if (r.advisories.length === 0) {
          advBox.hidden = true;
          advBox.innerHTML = "";
        } else {
          advBox.hidden = false;
          advBox.innerHTML = r.advisories.map(function (a) {
            return '<div class="advisory advisory-' + a.level + '">' + a.text + "</div>";
          }).join("");
        }
      }
    }

    // Event bindings
    form.addEventListener("input", updateResults);
    form.addEventListener("change", function (e) {
      if (e.target && e.target.id === "materialId") {
        var mat = MATERIALS[e.target.value];
        if (mat && e.target.value !== "custom") {
          document.getElementById("mimFeedstockPricePerKg").value = mat.mimFeedstockPricePerKg;
          document.getElementById("cncRawStockPricePerKg").value = mat.cncRawStockPricePerKg;
        }
        var noteEl = document.getElementById("material-note");
        if (noteEl && mat) noteEl.textContent = mat.note;
      }
      updateResults();
    });

    // Preset buttons
    var presetBtns = document.querySelectorAll("[data-preset]");
    for (var p = 0; p < presetBtns.length; p++) {
      presetBtns[p].addEventListener("click", function () {
        var id = this.getAttribute("data-preset");
        var preset = PRESETS[id];
        if (!preset) return;
        setFormValues(preset.inputs);
        var mat = MATERIALS[preset.inputs.materialId];
        var noteEl = document.getElementById("material-note");
        if (noteEl && mat) noteEl.textContent = mat.note;
        for (var q = 0; q < presetBtns.length; q++) {
          presetBtns[q].classList.toggle("is-active", presetBtns[q] === this);
        }
        updateResults();
      });
    }

    // Reset button
    var resetBtn = document.getElementById("btn-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        setFormValues(DEFAULT_INPUTS);
        var mat = MATERIALS[DEFAULT_INPUTS.materialId];
        var noteEl = document.getElementById("material-note");
        if (noteEl && mat) noteEl.textContent = mat.note;
        for (var q = 0; q < presetBtns.length; q++) {
          presetBtns[q].classList.toggle("is-active", presetBtns[q].getAttribute("data-preset") === "complex-lock-gear");
        }
        updateResults();
      });
    }

    // Chart mode toggle
    var modeBtns = document.querySelectorAll("[data-chart-mode]");
    for (var m = 0; m < modeBtns.length; m++) {
      modeBtns[m].addEventListener("click", function () {
        chartMode = this.getAttribute("data-chart-mode");
        for (var n = 0; n < modeBtns.length; n++) {
          modeBtns[n].classList.toggle("is-active", modeBtns[n] === this);
        }
        if (lastResult) {
          document.getElementById("chart-container").innerHTML = renderSvgChart(lastResult, chartMode);
        }
      });
    }

    // Copy RFQ Summary button
    var copyBtn = document.getElementById("btn-copy-rfq");
    var copyFeedback = document.getElementById("copy-feedback");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!lastResult) return;
        var summary = buildRfqSummaryText(lastResult);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(summary).then(function () {
            if (copyFeedback) {
              copyFeedback.textContent = "Summary copied to clipboard — ready to paste into your RFQ email.";
              copyFeedback.hidden = false;
              setTimeout(function () { copyFeedback.hidden = true; }, 4000);
            }
          });
        } else {
          // Fallback textarea copy
          var ta = document.createElement("textarea");
          ta.value = summary;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (_) {}
          document.body.removeChild(ta);
          if (copyFeedback) {
            copyFeedback.textContent = "Summary copied to clipboard.";
            copyFeedback.hidden = false;
            setTimeout(function () { copyFeedback.hidden = true; }, 4000);
          }
        }
      });
    }

    // Initial render
    setFormValues(DEFAULT_INPUTS);
    var initMat = MATERIALS[DEFAULT_INPUTS.materialId];
    var initNote = document.getElementById("material-note");
    if (initNote && initMat) initNote.textContent = initMat.note;
    updateResults();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowserUI);
    } else {
      initBrowserUI();
    }
  }

  return {
    MATERIALS: MATERIALS,
    PRESETS: PRESETS,
    DEFAULT_INPUTS: DEFAULT_INPUTS,
    FIELD_RULES: FIELD_RULES,
    validateInputs: validateInputs,
    calculateComparison: calculateComparison,
    renderSvgChart: renderSvgChart,
    buildRfqSummaryText: buildRfqSummaryText
  };
});
