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
    annualVolume: { min: 1,  max: 10000000, integer: true,  label: "Annual Volume (pcs/yr)" },
    programYears:             { min: 1,    max: 10,       integer: false, step: 0.5, label: "Program Life (years)" },
    partWeightG:              { min: 0.2,  max: 500,      integer: false, label: "Finished Part Weight (g)" },
    mimToolingCost: { min: 0, max: 500000,   integer: false, label: "MIM Mold Tooling Cost ($)" },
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
      if (rule.step) {
        var steps = num / rule.step;
        if (Math.abs(steps - Math.round(steps)) > 1e-8) {
          errors[key] = rule.label + " must use increments of " + rule.step + ".";
          continue;
        }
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
    // Timing assumption:
    //   - Upfront at t = 0: MIM pays mold tooling (mimToolingCost); CNC pays fixture/CAM NRE (cncNreFixtureCost).
    //   - Recurring each production year: CNC batch setups (cncSetupCostPerBatch * cncBatchesPerYear) occur during
    //     production as batches are run, evenly accrued across annualVolume parts (never prepaid at t = 0).
    var cncMaterialPerPart = weightKg * inp.cncBuyToFlyRatio * inp.cncRawStockPricePerKg;
    var cncMachiningPerPart = (inp.cncCycleTimeMin / 60) * inp.cncMachineRatePerHr;
    var cncSecondaryPerPart = inp.cncSecondaryOpsPerPart;
    var cncVariablePerPart = cncMaterialPerPart + cncMachiningPerPart + cncSecondaryPerPart;
    var cncAnnualSetup = inp.cncSetupCostPerBatch * inp.cncBatchesPerYear;
    var cncSetupPerPart = cncAnnualSetup / inp.annualVolume;
    var cncRecurringPerPart = cncVariablePerPart + cncSetupPerPart;
    var cncSetupTotal = cncAnnualSetup * inp.programYears;
    var cncFixedTotal = inp.cncNreFixtureCost + cncSetupTotal; // Total program non-variable (NRE + all program setups)
    var cncAmortizedFixedPerPart = cncFixedTotal / totalVolume;
    var cncUnitCost = cncVariablePerPart + cncAmortizedFixedPerPart; // equals (cncNreFixtureCost / totalVolume) + cncRecurringPerPart
    var cncTotalProgramCost = inp.cncNreFixtureCost + cncSetupTotal + cncVariablePerPart * totalVolume;
    var cncAnnualizedCost = cncTotalProgramCost / inp.programYears;

    // --- Independent Financial Metrics ---
    // Metric 1: Total Program Cost -> mimTotalProgramCost, cncTotalProgramCost
    // Metric 2: All-In Unit Cost   -> mimUnitCost, cncUnitCost
    // Metric 3: Full-Lifecycle Project Break-Even Total Volume (fixed programYears & cncBatchesPerYear)
    // V_BE = (MIM_Tooling - CNC_Fixture_NRE - Program_Years * Batches/yr * Setup/batch) / (C_CNC_var - C_MIM_var)
    // Uses PURE per-unit variable cost delta (never amortizes fixed annual batch setups into unit variable cost).
    var netUpfrontCapex = inp.mimToolingCost - inp.cncNreFixtureCost; // t=0 capital delta ONLY (for Payback & Cash Flow)
    var recurringUnitDelta = cncRecurringPerPart - mimVariablePerPart; // informational at current annualVolume
    var fixedDelta = inp.mimToolingCost - cncFixedTotal; // MIM_Tooling - (CNC_Fixture_NRE + Program_Years * Batches/yr * Setup/batch)
    var varDelta = cncVariablePerPart - mimVariablePerPart; // PURE per-unit variable cost delta (>0 means MIM has lower variable cost/pc)

    var breakEvenStatus;
    var breakEvenTotalVolume = null;
    var breakEvenAnnualVolume = null;

    if (Math.abs(varDelta) < 1e-9) {
      if (fixedDelta < -1e-6) {
        breakEvenStatus = "mim_always";
        breakEvenTotalVolume = 0;
        breakEvenAnnualVolume = 0;
      } else if (fixedDelta > 1e-6) {
        breakEvenStatus = "cnc_always";
      } else {
        breakEvenStatus = "tie_always";
        breakEvenTotalVolume = 0;
        breakEvenAnnualVolume = 0;
      }
    } else if (varDelta > 0) {
      if (fixedDelta <= 0) {
        breakEvenStatus = "mim_always";
        breakEvenTotalVolume = 0;
        breakEvenAnnualVolume = 0;
      } else {
        breakEvenStatus = "mim_above_breakeven";
        breakEvenTotalVolume = Math.ceil(fixedDelta / varDelta);
        breakEvenAnnualVolume = breakEvenTotalVolume / inp.programYears;
      }
    } else {
      // CNC has lower pure per-unit variable cost (varDelta < 0)
      if (fixedDelta >= 0) {
        breakEvenStatus = "cnc_always";
      } else {
        breakEvenStatus = "cnc_above_breakeven";
        breakEvenTotalVolume = Math.ceil(fixedDelta / varDelta);
        breakEvenAnnualVolume = breakEvenTotalVolume / inp.programYears;
      }
    }

    // Metric 5: Annual Recurring Operating Cost & Annual Cost Savings (steady-state, excluding t=0 capex)
    var mimAnnualOperatingCost = mimVariablePerPart * inp.annualVolume;
    var cncAnnualOperatingCost = cncVariablePerPart * inp.annualVolume + cncAnnualSetup;
    var annualSavings = cncAnnualOperatingCost - mimAnnualOperatingCost; // >0 means MIM saves money per year

    // Metric 4: Time-Based Tooling Payback Period (BASED ON ACTUAL OCCURRENCE TIMING)
    // Invariant to programYears! Only depends on t=0 netUpfrontCapex and recurring annualSavings.
    var paybackYears = null;
    var paybackMonths = null;
    var paybackWithinProgram = false;
    var paybackStatus = "no_payback";

    if (netUpfrontCapex > 0.01) {
      if (annualSavings > 1e-9) {
        paybackYears = netUpfrontCapex / annualSavings;
        paybackMonths = paybackYears * 12;
        paybackWithinProgram = paybackYears <= inp.programYears;
        paybackStatus = paybackWithinProgram ? "within_program" : "exceeds_program";
      } else {
        paybackYears = null;
        paybackMonths = null;
        paybackWithinProgram = false;
        paybackStatus = "no_payback";
      }
    } else {
      // MIM has zero or lower upfront tooling cost than CNC fixture NRE
      if (annualSavings >= -1e-9) {
        paybackYears = 0;
        paybackMonths = 0;
        paybackWithinProgram = true;
        paybackStatus = "immediate";
      } else {
        paybackYears = null;
        paybackMonths = null;
        paybackWithinProgram = false;
        paybackStatus = "no_payback";
      }
    }

    // Metric 6: Cumulative Cash Flow Schedule (Year 0 .. Year N, MIM vs CNC)
    // Positive cumulativeNetCashFlow = cumulative net savings achieved by choosing MIM over CNC.
    var cashFlowSchedule = [];
    var cumMim = inp.mimToolingCost;
    var cumCnc = inp.cncNreFixtureCost;
    cashFlowSchedule.push({
      year: 0,
      label: "Year 0 (t=0 Upfront)",
      mimCashOut: inp.mimToolingCost,
      cncCashOut: inp.cncNreFixtureCost,
      netSavings: inp.cncNreFixtureCost - inp.mimToolingCost,
      cumulativeMimCost: cumMim,
      cumulativeCncCost: cumCnc,
      cumulativeNetCashFlow: cumCnc - cumMim
    });
    var wholeYears = Math.floor(inp.programYears + 1e-9);
    var partialYear = inp.programYears - wholeYears;
    for (var yr = 1; yr <= wholeYears; yr++) {
      cumMim += mimAnnualOperatingCost;
      cumCnc += cncAnnualOperatingCost;
      cashFlowSchedule.push({
        year: yr,
        label: "Year " + yr,
        mimCashOut: mimAnnualOperatingCost,
        cncCashOut: cncAnnualOperatingCost,
        netSavings: annualSavings,
        cumulativeMimCost: cumMim,
        cumulativeCncCost: cumCnc,
        cumulativeNetCashFlow: cumCnc - cumMim
      });
    }
    if (partialYear > 1e-9) {
      var partialMim = mimAnnualOperatingCost * partialYear;
      var partialCnc = cncAnnualOperatingCost * partialYear;
      cumMim += partialMim;
      cumCnc += partialCnc;
      var finalYear = inp.programYears;
      var months = Math.round(partialYear * 12);
      cashFlowSchedule.push({
        year: finalYear,
        label: "Year " + finalYear + " (Final " + months + " Months)",
        labelZh: "第" + finalYear + "年（最后" + months + "个月）",
        mimCashOut: partialMim,
        cncCashOut: partialCnc,
        netSavings: partialCnc - partialMim,
        cumulativeMimCost: cumMim,
        cumulativeCncCost: cumCnc,
        cumulativeNetCashFlow: cumCnc - cumMim
      });
    }

    // --- Recommendation & Total Program Savings ---
    var diff = cncTotalProgramCost - mimTotalProgramCost; // >0 means MIM saves money over full program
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
    if (paybackStatus === "exceeds_program" && paybackYears !== null) {
      advisories.push({
        level: "warn",
        text: "MIM tooling payback (~" + paybackYears.toFixed(2) + " yrs) exceeds the " + inp.programYears + "-year program life. Cumulative cash flow stays negative over the selected program horizon."
      });
    } else if (paybackStatus === "within_program" && paybackYears !== null && paybackYears > inp.programYears * 0.75 && recommendedProcess === "MIM") {
      advisories.push({
        level: "info",
        text: "MIM tooling payback occurs late in the program (~" + paybackYears.toFixed(2) + " yrs out of " + inp.programYears + " yrs). Confirm demand stability before committing to hard mold tooling."
      });
    }
    if (savingsPct < 10 && recommendedProcess !== "TIE") {
      advisories.push({
        level: "info",
        text: "Estimated total program cost difference is within 10% (" + savingsPct.toFixed(1) + "%). Tolerance requirements, secondary machining, and cash-flow timing can shift the optimal process—verify with a drawing-based DFM review."
      });
    }
    if (inp.complexityId === "high" && recommendedProcess === "CNC") {
      advisories.push({
        level: "info",
        text: "For high-complexity 3D geometries, CNC is favored here primarily due to volume. If annual demand scales up later, MIM can eliminate multi-axis setups and high material waste."
      });
    }

    // --- Chart Curve Series (program total-cost model: fixed program costs + pure variable cost/pc) ---
    // Ensures TC_MIM(V) and TC_CNC(V) match Total Program Cost at V_total and intersect at exact V_BE.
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
          upfrontCapex: inp.mimToolingCost,
          fixedTotal: mimFixedTotal,
          amortizedToolingPerPart: mimAmortizedToolingPerPart,
          unitCost: mimUnitCost,
          annualOperatingCost: mimAnnualOperatingCost,
          totalProgramCost: mimTotalProgramCost,
          annualizedCost: mimAnnualizedCost
        },
        cnc: {
          materialPerPart: cncMaterialPerPart,
          machiningPerPart: cncMachiningPerPart,
          secondaryPerPart: cncSecondaryPerPart,
          variablePerPart: cncVariablePerPart,
          annualSetup: cncAnnualSetup,
          setupPerPart: cncSetupPerPart,
          recurringPerPart: cncRecurringPerPart,
          setupTotal: cncSetupTotal,
          nreTotal: inp.cncNreFixtureCost,
          upfrontCapex: inp.cncNreFixtureCost,
          fixedTotal: cncFixedTotal,
          amortizedFixedPerPart: cncAmortizedFixedPerPart,
          unitCost: cncUnitCost,
          annualOperatingCost: cncAnnualOperatingCost,
          totalProgramCost: cncTotalProgramCost,
          annualizedCost: cncAnnualizedCost
        },
        comparison: {
          recommendedProcess: recommendedProcess,
          totalSavings: totalSavings,
          netProgramSavingsMimVsCnc: diff,
          unitSavings: unitSavings,
          savingsPct: savingsPct,
          netUpfrontCapex: netUpfrontCapex,
          fixedDelta: fixedDelta,
          varDelta: varDelta,
          recurringUnitDelta: recurringUnitDelta,
          annualSavings: annualSavings,
          breakEvenStatus: breakEvenStatus,
          breakEvenTotalVolume: breakEvenTotalVolume,
          breakEvenAnnualVolume: breakEvenAnnualVolume,
          paybackYears: paybackYears,
          paybackMonths: paybackMonths,
          paybackWithinProgram: paybackWithinProgram,
          paybackStatus: paybackStatus
        },
        cashFlowSchedule: cashFlowSchedule,
        advisories: advisories,
        chartSeries: chartSeries
      }
    };
  }

  function buildCurveSeries(inp, m) {
    var maxVol = Math.max(m.totalVolume * 1.35, Math.min(5000, Math.max(m.totalVolume * 2, 100)));
    if (m.breakEvenTotalVolume && m.breakEvenTotalVolume > 0 && m.breakEvenTotalVolume <= Math.max(m.totalVolume * 4, 10000)) {
      maxVol = Math.max(maxVol, Math.round(m.breakEvenTotalVolume * 1.4));
    }
    var minVol = Math.max(1, Math.min(100, Math.round(m.totalVolume * 0.1)));
    if (maxVol > 4000) {
      minVol = Math.max(100, Math.round(maxVol * 0.025));
    }
    if (m.breakEvenTotalVolume && m.breakEvenTotalVolume > 0) {
      minVol = Math.max(1, Math.min(minVol, Math.round(m.breakEvenTotalVolume * 0.5)));
    }
    if (minVol >= maxVol) minVol = Math.max(1, Math.floor(maxVol * 0.1));

    var steps = 48;
    var volSet = {};
    var vols = [];
    for (var i = 0; i <= steps; i++) {
      var v = Math.max(1, Math.round(minVol + ((maxVol - minVol) * i) / steps));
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

  function fmtSignedCurrency(val, decimals) {
    var d = typeof decimals === "number" ? decimals : 0;
    var prefix = val > 0 ? "+" : (val < 0 ? "-" : "");
    return prefix + fmtCurrency(Math.abs(val), d);
  }

  function formatPaybackText(comp, programYears) {
    if (comp.paybackStatus === "immediate") return "Immediate (Year 0 — MIM upfront tooling <= CNC fixture NRE)";
    if (comp.paybackYears === null) return "No Payback (MIM does not recover upfront tooling at these inputs)";
    var base = comp.paybackYears.toFixed(2) + " yrs (~" + comp.paybackMonths.toFixed(1) + " mos)";
    return comp.paybackWithinProgram
      ? base + " — within " + programYears + "-yr program"
      : base + " — exceeds " + programYears + "-yr program";
  }

  function complexityLabel(id, zh) {
    if (zh) {
      if (id === "low") return "低（2.5D / 简单特征）";
      if (id === "high") return "高（3D 轮廓 / 薄壁 / 样条）";
      return "中（多面 / 交叉孔）";
    }
    if (id === "low") return "Low (2.5D / simple features)";
    if (id === "high") return "High (3D contours / thin walls / splines)";
    return "Medium (multi-face / cross-holes)";
  }

  function buildRfqSummaryText(res, locale) {
    var zh = locale === "zh";
    var inp = res.inputs;
    var mat = MATERIALS[inp.materialId] ? MATERIALS[inp.materialId].name : inp.materialId;
    var comp = res.comparison;
    var beText = "N/A";
    if (comp.breakEvenStatus === "mim_above_breakeven") {
      beText = fmtInt(comp.breakEvenTotalVolume) + (zh ? " 件累计" : " pcs cumulative");
    } else if (comp.breakEvenStatus === "mim_always") {
      beText = zh ? "从第 1 件起 MIM 更低" : "MIM lower from unit 1";
    } else if (comp.breakEvenStatus === "cnc_always") {
      beText = zh ? "无盈亏平衡（各产量下 CNC 更低）" : "No Break-Even (CNC lower across all volumes)";
    } else if (comp.breakEvenStatus === "cnc_above_breakeven") {
      beText = fmtInt(comp.breakEvenTotalVolume) + (zh ? " 件（高于此产量后 CNC 更低）" : " pcs (CNC lower above break-even)");
    } else if (comp.breakEvenStatus === "tie_always") {
      beText = zh ? "各产量成本持平" : "Cost parity across all volumes";
    }

    var cfLines = res.cashFlowSchedule.map(function (row) {
      var label = zh && row.labelZh ? row.labelZh : row.label;
      return "  - " + label + ": MIM " + fmtCurrency(row.mimCashOut, 2) + " vs CNC " + fmtCurrency(row.cncCashOut, 2) +
        (zh ? " | 累计净节省（MIM 相对 CNC）: " : " | Cumulative Net (MIM vs CNC): ") + fmtSignedCurrency(row.cumulativeNetCashFlow, 2);
    });

    var lines = zh ? [
      "=== MIM 与 CNC 成本估算摘要（指示性演示模型） ===",
      "来源: EPOCH SYMBOL 在线计算器 (https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/)",
      "",
      "1. 零件与项目",
      "- 年用量: " + fmtInt(inp.annualVolume) + " 件/年",
      "- 项目周期: " + inp.programYears + " 年",
      "- 项目总产量: " + fmtInt(res.totalVolume) + " 件",
      "- 成品零件重量: " + inp.partWeightG + " g",
      "- 几何复杂度: " + complexityLabel(inp.complexityId, true),
      "- 合金 / 材料系列: " + mat,
      "",
      "2. MIM",
      "- 模具成本: " + fmtCurrency(inp.mimToolingCost, 2),
      "- MIM 喂料价格: " + fmtCurrency(inp.mimFeedstockPricePerKg, 2) + "/kg",
      "- 成形成本: " + fmtCurrency(inp.mimConversionCostPerPart, 2) + "/件",
      "- 工艺成品率: " + inp.mimYieldPct + "%",
      "- 二次加工 / 精整成本: " + fmtCurrency(inp.mimSecondaryOpsPerPart, 2) + "/件",
      "",
      "3. CNC",
      "- 夹具与 CAM 一次性费用: " + fmtCurrency(inp.cncNreFixtureCost, 2),
      "- 棒料 / 坯料价格: " + fmtCurrency(inp.cncRawStockPricePerKg, 2) + "/kg",
      "- 材料利用率（Buy-to-Fly）: " + inp.cncBuyToFlyRatio,
      "- CNC 加工周期: " + inp.cncCycleTimeMin + " 分钟/件",
      "- 车间小时费率: " + fmtCurrency(inp.cncMachineRatePerHr, 2) + "/小时",
      "- 每批准备成本: " + fmtCurrency(inp.cncSetupCostPerBatch, 2),
      "- 每年生产批次: " + fmtInt(inp.cncBatchesPerYear),
      "- 去毛刺 / 精整成本: " + fmtCurrency(inp.cncSecondaryOpsPerPart, 2) + "/件",
      "",
      "4. 结果",
      "- 建议的较低成本工艺: " + comp.recommendedProcess,
      "- MIM 有效单件成本: " + fmtCurrency(res.mim.unitCost, 2) + "/件",
      "- CNC 有效单件成本: " + fmtCurrency(res.cnc.unitCost, 2) + "/件",
      "- MIM 项目总成本: " + fmtCurrency(res.mim.totalProgramCost, 2),
      "- CNC 项目总成本: " + fmtCurrency(res.cnc.totalProgramCost, 2),
      "- 总节省: " + fmtCurrency(comp.totalSavings, 2),
      "- 节省百分比: " + comp.savingsPct.toFixed(1) + "%",
      "- 盈亏平衡产量: " + beText,
      "- 模具回收期: " + formatPaybackText(comp, inp.programYears),
      "- 年度运营节省: " + fmtSignedCurrency(comp.annualSavings, 2) + "/年",
      "- 累计现金流计划:"
    ] : [
      "=== MIM vs CNC Cost Estimate Summary (Indicative Demo Model) ===",
      "Source: EPOCH SYMBOL Online Calculator (https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/)",
      "",
      "1. Part & Program",
      "- Annual Volume: " + fmtInt(inp.annualVolume) + " pcs/yr",
      "- Program Life: " + inp.programYears + " years",
      "- Total Program Volume: " + fmtInt(res.totalVolume) + " pcs",
      "- Finished Part Weight: " + inp.partWeightG + " g",
      "- Geometric Complexity: " + complexityLabel(inp.complexityId, false),
      "- Alloy / Material Family: " + mat,
      "",
      "2. MIM",
      "- Mold Tooling Cost: " + fmtCurrency(inp.mimToolingCost, 2),
      "- MIM Feedstock Price: " + fmtCurrency(inp.mimFeedstockPricePerKg, 2) + "/kg",
      "- Conversion Cost: " + fmtCurrency(inp.mimConversionCostPerPart, 2) + "/pc",
      "- Process Yield: " + inp.mimYieldPct + "%",
      "- Secondary Operations / Finishing Cost: " + fmtCurrency(inp.mimSecondaryOpsPerPart, 2) + "/pc",
      "",
      "3. CNC",
      "- Fixture & CAM NRE: " + fmtCurrency(inp.cncNreFixtureCost, 2),
      "- Raw Stock Price: " + fmtCurrency(inp.cncRawStockPricePerKg, 2) + "/kg",
      "- Buy-to-Fly Ratio: " + inp.cncBuyToFlyRatio,
      "- CNC Cycle Time: " + inp.cncCycleTimeMin + " min/pc",
      "- Shop Hourly Rate: " + fmtCurrency(inp.cncMachineRatePerHr, 2) + "/hr",
      "- Setup Cost per Batch: " + fmtCurrency(inp.cncSetupCostPerBatch, 2),
      "- Production Batches per Year: " + fmtInt(inp.cncBatchesPerYear),
      "- Deburring / Finishing Cost: " + fmtCurrency(inp.cncSecondaryOpsPerPart, 2) + "/pc",
      "",
      "4. Results",
      "- Recommended Lower-Cost Process: " + comp.recommendedProcess,
      "- MIM Effective Unit Cost: " + fmtCurrency(res.mim.unitCost, 2) + "/pc",
      "- CNC Effective Unit Cost: " + fmtCurrency(res.cnc.unitCost, 2) + "/pc",
      "- MIM Total Program Cost: " + fmtCurrency(res.mim.totalProgramCost, 2),
      "- CNC Total Program Cost: " + fmtCurrency(res.cnc.totalProgramCost, 2),
      "- Total Savings: " + fmtCurrency(comp.totalSavings, 2),
      "- Savings Percentage: " + comp.savingsPct.toFixed(1) + "%",
      "- Break-Even Volume: " + beText,
      "- Tooling Payback Period: " + formatPaybackText(comp, inp.programYears),
      "- Annual Operating Savings: " + fmtSignedCurrency(comp.annualSavings, 2) + "/yr",
      "- Cumulative Cash Flow Schedule:"
    ];

    return lines.concat(cfLines).concat(zh ? [
      "",
      "说明: 默认参数为示例数据；结果仅供初步工程评估，不是正式报价。",
      "联系: info@epochsymbol.com | https://www.epochsymbol.com/zh/contact/"
    ] : [
      "",
      "Notes: Default parameters are example data. Results are for preliminary engineering evaluation only and are not a formal quotation.",
      "Contact: info@epochsymbol.com | https://www.epochsymbol.com/contact/"
    ]).join("\n");
  }

  // ---------------------------------------------------------------------------
  // 5. Native SVG Chart Renderer (Zero External Libraries)
  // ---------------------------------------------------------------------------
  function renderCashFlowSvg(res) {
    var sched = res.cashFlowSchedule;
    var W = 680;
    var H = 310;
    var pad = { top: 26, right: 26, bottom: 44, left: 76 };
    var plotW = W - pad.left - pad.right;
    var plotH = H - pad.top - pad.bottom;

    var minVal = 0;
    var maxVal = 0;
    for (var i = 0; i < sched.length; i++) {
      var v = sched[i].cumulativeNetCashFlow;
      if (v < minVal) minVal = v;
      if (v > maxVal) maxVal = v;
    }
    var span = maxVal - minVal;
    if (span < 1) { maxVal += 1000; minVal -= 1000; span = maxVal - minVal; }
    var yMax = maxVal + span * 0.12;
    var yMin = minVal - span * 0.12;
    var maxYear = Math.max(1, res.inputs.programYears);

    function mapX(yr) { return pad.left + (yr / maxYear) * plotW; }
    function mapY(val) { return pad.top + plotH - ((val - yMin) / (yMax - yMin)) * plotH; }

    var zeroY = mapY(0);
    var gridHtml = [];
    for (var gy = 0; gy <= 4; gy++) {
      var yVal = yMin + ((yMax - yMin) * gy) / 4;
      var yPos = mapY(yVal).toFixed(1);
      gridHtml.push('<line x1="' + pad.left + '" y1="' + yPos + '" x2="' + (W - pad.right) + '" y2="' + yPos + '" stroke="#e2e8f0" stroke-width="1"/>');
      var yLbl = (yVal < 0 ? "-" : "") + fmtCompactCurrency(Math.abs(yVal));
      gridHtml.push('<text x="' + (pad.left - 10) + '" y="' + (Number(yPos) + 4) + '" text-anchor="end" fill="#475569" font-size="11">' + yLbl + '</text>');
    }
    // Zero break-even cash flow line
    gridHtml.push('<line x1="' + pad.left + '" y1="' + zeroY.toFixed(1) + '" x2="' + (W - pad.right) + '" y2="' + zeroY.toFixed(1) + '" stroke="#64748b" stroke-width="1.4" stroke-dasharray="4,3"/>');

    for (var xi = 0; xi < sched.length; xi++) {
      var xPos = mapX(sched[xi].year).toFixed(1);
      gridHtml.push('<line x1="' + xPos + '" y1="' + pad.top + '" x2="' + xPos + '" y2="' + (H - pad.bottom) + '" stroke="#f1f5f9" stroke-width="1"/>');
      gridHtml.push('<text x="' + xPos + '" y="' + (H - pad.bottom + 18) + '" text-anchor="middle" fill="#475569" font-size="11">Yr ' + sched[xi].year + '</text>');
    }

    var pathParts = [];
    var dotsHtml = [];
    for (var j = 0; j < sched.length; j++) {
      var px = mapX(sched[j].year).toFixed(1);
      var py = mapY(sched[j].cumulativeNetCashFlow).toFixed(1);
      pathParts.push((j === 0 ? "M" : "L") + px + "," + py);
      var dotColor = sched[j].cumulativeNetCashFlow >= 0 ? "#0f766e" : "#b91c1c";
      dotsHtml.push('<circle cx="' + px + '" cy="' + py + '" r="4.5" fill="' + dotColor + '" stroke="#ffffff" stroke-width="1.5"/>');
    }

    var markersHtml = [];
    var pb = res.comparison.paybackYears;
    if (pb !== null && pb > 0 && pb <= maxYear) {
      var pbX = mapX(pb).toFixed(1);
      markersHtml.push('<line x1="' + pbX + '" y1="' + pad.top + '" x2="' + pbX + '" y2="' + (H - pad.bottom) + '" stroke="#d97706" stroke-width="1.5" stroke-dasharray="5,4"/>');
      markersHtml.push('<circle cx="' + pbX + '" cy="' + zeroY.toFixed(1) + '" r="5.5" fill="#d97706" stroke="#ffffff" stroke-width="2"/>');
      var anchor = Number(pbX) > W - 150 ? "end" : "start";
      var dx = anchor === "end" ? -8 : 8;
      markersHtml.push('<text x="' + (Number(pbX) + dx) + '" y="' + Math.max(pad.top + 14, zeroY - 10).toFixed(1) + '" text-anchor="' + anchor + '" fill="#b45309" font-size="11" font-weight="700">Payback: ' + pb.toFixed(2) + ' yrs</text>');
    }

    return [
      '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Cumulative Net Cash Flow (MIM vs CNC)" class="cost-svg">',
      gridHtml.join(""),
      '<line x1="' + pad.left + '" y1="' + (H - pad.bottom) + '" x2="' + (W - pad.right) + '" y2="' + (H - pad.bottom) + '" stroke="#94a3b8" stroke-width="1.2"/>',
      '<line x1="' + pad.left + '" y1="' + pad.top + '" x2="' + pad.left + '" y2="' + (H - pad.bottom) + '" stroke="#94a3b8" stroke-width="1.2"/>',
      '<path d="' + pathParts.join(" ") + '" fill="none" stroke="#0f766e" stroke-width="2.6" stroke-linecap="round"/>',
      dotsHtml.join(""),
      markersHtml.join(""),
      '<text x="' + (pad.left + plotW / 2) + '" y="' + (H - 6) + '" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="600">Program Timeline (Year 0 Upfront through Year ' + maxYear + ')</text>',
      '<text x="15" y="' + (pad.top + plotH / 2) + '" text-anchor="middle" fill="#334155" font-size="11.5" font-weight="600" transform="rotate(-90 15 ' + (pad.top + plotH / 2) + ')">Cumulative Net Cash Flow (USD)</text>',
      "</svg>"
    ].join("");
  }

  function renderSvgChart(res, mode) {
    if (mode === "cashflow") {
      return renderCashFlowSvg(res);
    }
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
        ? (res.mim.upfrontCapex + res.mim.variablePerPart * be) / be
        : (res.mim.upfrontCapex + res.mim.variablePerPart * be);
      var beY = mapY(beVal).toFixed(1);
      markersHtml.push('<line x1="' + beX + '" y1="' + pad.top + '" x2="' + beX + '" y2="' + (H - pad.bottom) + '" stroke="#d97706" stroke-width="1.5" stroke-dasharray="5,4"/>');
      markersHtml.push('<circle cx="' + beX + '" cy="' + beY + '" r="5.5" fill="#d97706" stroke="#ffffff" stroke-width="2"/>');
      var labelAnchor = Number(beX) > W - 140 ? "end" : "start";
      var labelDx = labelAnchor === "end" ? -8 : 8;
      markersHtml.push('<text x="' + (Number(beX) + labelDx) + '" y="' + Math.max(pad.top + 16, Number(beY) - 10) + '" text-anchor="' + labelAnchor + '" fill="#b45309" font-size="11" font-weight="700">Break-Even: ' + fmtCompactVol(be) + ' pcs</text>');
    }

    var xAxisTitle = "Cumulative Program Volume (pcs)";
    var yAxisTitle = isUnit ? "All-In Unit Cost (USD/pc)" : "Total Program Cost (USD)";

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
    var inputVersion = 0;
    var copyBtn = document.getElementById("btn-copy-rfq");
    var copyFeedback = document.getElementById("copy-feedback");
    var numericKeys = Object.keys(FIELD_RULES);

    function clearCopyUi() {
      var box = document.getElementById("manual-copy-box");
      var area = document.getElementById("manual-copy-text");
      if (box) box.hidden = true;
      if (area) area.value = "";
      if (copyFeedback) {
        copyFeedback.hidden = true;
        copyFeedback.textContent = "";
      }
    }

    function noteInputChange() {
      inputVersion += 1;
      clearCopyUi();
    }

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
      noteInputChange();
      var raw = readFormValues();
      var out = calculateComparison(raw);
      showFieldErrors(out.errors);

      var errorBanner = document.getElementById("validation-banner");
      var resultsPanel = document.getElementById("results-content");
      if (!out.ok) {
        lastResult = null;
        if (copyBtn) copyBtn.disabled = true;
        if (copyFeedback) {
          copyFeedback.hidden = true;
          copyFeedback.textContent = "";
        }
        if (errorBanner) {
          errorBanner.textContent = "Please correct the highlighted fields before copying your calculation summary.";
          errorBanner.hidden = false;
        }
        if (resultsPanel) resultsPanel.classList.add("is-stale");
        var invalidNote = document.getElementById("results-invalid-note");
        if (invalidNote) {
          invalidNote.hidden = false;
          invalidNote.textContent = "Please correct the highlighted fields before copying your calculation summary.";
        }
        var staleChart = document.getElementById("chart-container");
        if (staleChart) staleChart.innerHTML = "";
        var staleFlow = document.getElementById("cashflow-table-body");
        if (staleFlow) staleFlow.innerHTML = "";
        return;
      }
      if (copyBtn) copyBtn.disabled = false;
      var validNote = document.getElementById("results-invalid-note");
      if (validNote) validNote.hidden = true;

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
          beSubEl.textContent = "~" + fmtInt(Math.round(r.comparison.breakEvenAnnualVolume)) + " pcs/yr over " + r.inputs.programYears + " yrs";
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

      // KPI: Time-Based Tooling Payback (Metric 4)
      var pbValEl = document.getElementById("kpi-payback");
      var pbSubEl = document.getElementById("kpi-payback-sub");
      if (pbValEl && pbSubEl) {
        if (r.comparison.paybackStatus === "immediate") {
          pbValEl.textContent = "Immediate";
          pbSubEl.textContent = "MIM upfront tooling <= CNC fixture NRE";
        } else if (r.comparison.paybackYears === null) {
          pbValEl.textContent = "No Payback";
          pbSubEl.textContent = "MIM recurring cost is not lower than CNC";
        } else {
          pbValEl.textContent = r.comparison.paybackYears.toFixed(2) + " yrs";
          pbSubEl.textContent = "~" + r.comparison.paybackMonths.toFixed(1) + " mos (" + (r.comparison.paybackWithinProgram ? "within " : "exceeds ") + r.inputs.programYears + "-yr program)";
        }
      }

      // KPI: Steady-State Annual Cost Savings (Metric 5)
      var annValEl = document.getElementById("kpi-annual-savings");
      var annSubEl = document.getElementById("kpi-annual-savings-sub");
      if (annValEl && annSubEl) {
        annValEl.textContent = fmtSignedCurrency(r.comparison.annualSavings, 0) + "/yr";
        annSubEl.textContent = r.comparison.annualSavings >= 0
          ? "Recurring annual MIM operating savings (excl. t=0 capex)"
          : "CNC has lower recurring annual operating cost";
      }

      // Cumulative Cash Flow Table (Metric 6)
      var cfBody = document.getElementById("cashflow-table-body");
      if (cfBody) {
        cfBody.innerHTML = r.cashFlowSchedule.map(function (row) {
          var cls = row.cumulativeNetCashFlow >= 0 ? "cf-pos" : "cf-neg";
          return "<tr>" +
            "<td>" + row.label + "</td>" +
            '<td class="num">' + fmtCurrency(row.mimCashOut, 0) + "</td>" +
            '<td class="num">' + fmtCurrency(row.cncCashOut, 0) + "</td>" +
            '<td class="num">' + fmtSignedCurrency(row.netSavings, 0) + "</td>" +
            '<td class="num ' + cls + '">' + fmtSignedCurrency(row.cumulativeNetCashFlow, 0) + "</td>" +
            "</tr>";
        }).join("");
      }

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
    var copyInFlight = false;

    function showManualCopy(summary) {
      var box = document.getElementById("manual-copy-box");
      var area = document.getElementById("manual-copy-text");
      if (copyFeedback) {
        copyFeedback.textContent = "Unable to copy automatically. Please select and copy the summary manually.";
        copyFeedback.hidden = false;
      }
      if (box && area) {
        area.value = summary;
        box.hidden = false;
        area.focus();
        area.select();
      }
    }

    function showCopySuccess() {
      var box = document.getElementById("manual-copy-box");
      if (box) box.hidden = true;
      if (copyFeedback) {
        copyFeedback.textContent = "Summary copied to clipboard — ready to paste into your RFQ email.";
        copyFeedback.hidden = false;
      }
    }

    function fallbackCopy(summary) {
      var ta = document.createElement("textarea");
      ta.value = summary;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy") === true; } catch (_) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (copyInFlight) return;
        var fresh = calculateComparison(readFormValues());
        if (!fresh.ok || !lastResult) {
          lastResult = null;
          copyBtn.disabled = true;
          if (copyFeedback) {
            copyFeedback.textContent = "Please correct the highlighted fields before copying your calculation summary.";
            copyFeedback.hidden = false;
          }
          return;
        }
        var snapshot = buildRfqSummaryText(fresh.result);
        var versionAtClick = inputVersion;
        copyInFlight = true;
        var finish = function () { copyInFlight = false; };
        var unchanged = function () {
          return inputVersion === versionAtClick && calculateComparison(readFormValues()).ok;
        };
        var staleCopy = function () {
          clearCopyUi();
          if (copyFeedback) {
            copyFeedback.textContent = "Inputs changed during copy. Please copy again.";
            copyFeedback.hidden = false;
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(snapshot).then(function () {
            if (!unchanged()) staleCopy();
            else showCopySuccess();
            finish();
          }).catch(function () {
            if (!unchanged()) staleCopy();
            else if (fallbackCopy(snapshot)) showCopySuccess();
            else showManualCopy(snapshot);
            finish();
          });
        } else if (!unchanged()) {
          staleCopy();
          finish();
        } else if (fallbackCopy(snapshot)) {
          showCopySuccess();
          finish();
        } else {
          showManualCopy(snapshot);
          finish();
        }
      });
    }

    var handoff = document.getElementById("btn-dfm-review");
    if (handoff) {
      handoff.addEventListener("click", function (event) {
        var fresh = calculateComparison(readFormValues());
        if (!fresh.ok) {
          event.preventDefault();
          lastResult = null;
          if (copyFeedback) {
            copyFeedback.textContent = "Please correct the highlighted fields before copying your calculation summary.";
            copyFeedback.hidden = false;
          }
          return;
        }
        try {
          localStorage.removeItem("epochCalcHandoff");
          for (var i = localStorage.length - 1; i >= 0; i--) {
            var existingKey = localStorage.key(i);
            if (!existingKey || existingKey.indexOf("epochCalcHandoff:") !== 0) continue;
            try {
              var existing = JSON.parse(localStorage.getItem(existingKey) || "null");
              if (!existing || !existing.expiresAt || existing.expiresAt < Date.now()) localStorage.removeItem(existingKey);
            } catch (_) {
              localStorage.removeItem(existingKey);
            }
          }
          var id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + "-" + Math.random().toString(36).slice(2);
          var payload = {
            id: id,
            createdAt: Date.now(),
            expiresAt: Date.now() + 30 * 60 * 1000,
            material: MATERIALS[fresh.result.inputs.materialId] ? MATERIALS[fresh.result.inputs.materialId].name : fresh.result.inputs.materialId,
            annualVolume: String(fresh.result.inputs.annualVolume),
            partWeightG: String(fresh.result.inputs.partWeightG),
            programYears: String(fresh.result.inputs.programYears),
            complexity: fresh.result.inputs.complexityId,
            summary: buildRfqSummaryText(fresh.result)
          };
          localStorage.setItem("epochCalcHandoff:" + id, JSON.stringify(payload));
          var contactUrl = (handoff.getAttribute("href") || "/contact/").split("?")[0];
          handoff.setAttribute("href", contactUrl + "?calc=" + encodeURIComponent(id));
        } catch (_) {
          showManualCopy(buildRfqSummaryText(fresh.result));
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
