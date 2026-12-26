/**
 * EPOCH SYMBOL — MIM Design Checklist (interactive DFM self-check & readiness scorer)
 * Pure, zero-dependency scoring engine + browser UI controller.
 * Works both in the browser (<script src="checklist.js">) and in Node.js (require('./checklist.js')).
 *
 * Engineering references used here are preliminary design references only and are
 * always subject to a drawing-based DFM review:
 *  - Preliminary wall thickness window: 1–4 mm
 *  - MIM typical sintered density: >= 7.6 g/cm^3
 *  - MIM typical as-sintered surface roughness: ~Ra 1.2–1.6
 *  - As-sintered dimensional tolerance: ~±0.3% of the dimension (confirmed per drawing)
 *  - Linear sintering shrinkage: ~15–20% (general industry reference)
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.EpochMimDesignChecklist = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. States, categories and checklist items
  // ---------------------------------------------------------------------------
  var STATES = ["unchecked", "pass", "review", "risk", "na"];
  var STATE_LABELS = {
    unchecked: "Unchecked",
    pass: "Pass",
    review: "Needs Review",
    risk: "High Risk",
    na: "N/A"
  };
  var STATE_WEIGHTS = { pass: 1, review: 0.5, risk: 0 };

  var CATEGORIES = [
    { id: "wall", num: 1, title: "Wall Thickness & Uniformity" },
    { id: "fillets", num: 2, title: "Fillets, Radii & Sharp Corners" },
    { id: "draft", num: 3, title: "Draft Angles & Mold Ejection" },
    { id: "holes", num: 4, title: "Holes, Threads & Undercuts" },
    { id: "witness", num: 5, title: "Gate, Parting Line & Ejector Pin Marks" },
    { id: "sintering", num: 6, title: "Sintering Support & Shrinkage" },
    { id: "tolerances", num: 7, title: "Tolerances & Secondary Machining" },
    { id: "material", num: 8, title: "Material, Surface Finish & RFQ Readiness" }
  ];

  var ITEMS = [
    // 1. Wall Thickness & Uniformity
    { id: "wall-range", category: "wall", title: "Nominal wall thickness within the preliminary range",
      detail: "Walls generally fall within a 1–4 mm preliminary design range. Walls thinner than 1.0 mm or thicker than 4.0 mm are flagged for supplier DFM review." },
    { id: "wall-cored", category: "wall", title: "Thick sections are cored out",
      detail: "Non-functional heavy masses are hollowed or relieved to reduce debinding defects, internal voids, and uneven shrinkage." },
    { id: "wall-transitions", category: "wall", title: "Thick-to-thin transitions are gradual",
      detail: "Abrupt steps between thick and thin sections are replaced with smooth tapers or generous fillets." },
    { id: "wall-ribs", category: "wall", title: "Reinforcing ribs are thinner than the adjoining wall",
      detail: "General rule of thumb: ribs about 50–70% of the nominal wall thickness, to limit sink marks and internal voids." },

    // 2. Fillets, Radii & Sharp Corners
    { id: "fillet-internal", category: "fillets", title: "Internal corners are filleted",
      detail: "Sharp internal corners at wall, rib, and boss intersections are replaced with radii (R 0.25–0.5 mm as a general starting point, larger where function permits)." },
    { id: "fillet-external", category: "fillets", title: "Non-functional external edges allow a small edge break",
      detail: "A small radius or chamfer (about 0.1–0.3 mm) reduces mold wear and green-part chipping." },
    { id: "fillet-sharp-noted", category: "fillets", title: "Functional sharp edges are identified on the drawing",
      detail: "Any edge that must stay sharp for sealing, latching, or mating is clearly called out on the 2D drawing." },

    // 3. Draft Angles & Mold Ejection
    { id: "draft-direction", category: "draft", title: "Mold-opening direction is defined",
      detail: "The primary pull direction is established and chosen to minimize the number of side-actions (slides)." },
    { id: "draft-angles", category: "draft", title: "Draft is reviewed on deep or textured features",
      detail: "Deep walls, narrow slots, tall bosses, and textured surfaces have draft evaluated (commonly 0.5°–2° per side as a general reference, confirmed with the toolmaker)." },
    { id: "draft-ejection", category: "draft", title: "Ejection surfaces are identified",
      detail: "The green part can be ejected without distorting thin walls or tall features; candidate ejector locations are considered early." },

    // 4. Holes, Threads & Undercuts
    { id: "holes-orientation", category: "holes", title: "Holes are aligned with the mold-opening direction",
      detail: "Through-holes and blind holes run parallel to the mold-opening direction wherever possible." },
    { id: "holes-cross", category: "holes", title: "Cross-holes and side-actions are justified",
      detail: "Each cross-hole or external undercut that needs a side-action slide is confirmed as necessary, or evaluated for post-sintering drilling or machining." },
    { id: "holes-internal-undercut", category: "holes", title: "Internal undercuts are eliminated or flagged",
      detail: "Internal undercuts are redesigned out where possible, or explicitly marked for secondary machining." },
    { id: "holes-threads", category: "holes", title: "Thread strategy is decided",
      detail: "Molded external threads include a small parting-line flat; precision or small internal threads are planned as a molded pilot hole plus post-sintering tapping." },

    // 5. Gate, Parting Line & Ejector Pin Marks
    { id: "witness-parting", category: "witness", title: "Parting line avoids functional surfaces",
      detail: "The proposed parting line stays clear of precision sealing faces, bearing surfaces, and critical cosmetic surfaces." },
    { id: "witness-gate", category: "witness", title: "Gate exclusion zones are marked",
      detail: "The drawing indicates surfaces where a gate vestige is not permitted (sliding interfaces, mating datum planes, visible faces), preferably on non-functional surfaces." },
    { id: "witness-ejector", category: "witness", title: "Ejector pin mark locations are defined",
      detail: "The drawing specifies where ejector pin marks are acceptable and where they are prohibited." },

    // 6. Sintering Support & Shrinkage
    { id: "sinter-flat", category: "sintering", title: "A flat sintering support surface is available",
      detail: "The part has at least one stable, flat reference surface to rest on standard flat setter trays during sintering." },
    { id: "sinter-overhangs", category: "sintering", title: "Overhangs and cantilevers are reviewed",
      detail: "Unsupported spans, tall thin legs, or asymmetrical arms are minimized or flagged to assess whether custom sintering supports are needed." },
    { id: "sinter-shrinkage", category: "sintering", title: "Sintering shrinkage is understood as a tooling matter",
      detail: "MIM parts shrink substantially during sintering (about 15–20% linear shrinkage is a general industry reference). Supply the finished-part model; shrinkage compensation is applied in the mold design." },

    // 7. Tolerances & Secondary Machining
    { id: "tol-ctq", category: "tolerances", title: "Critical-to-function dimensions are separated",
      detail: "Truly functional mating dimensions are distinguished from general dimensions, avoiding blanket tight tolerances across the whole drawing." },
    { id: "tol-as-sintered", category: "tolerances", title: "General tolerances match as-sintered capability",
      detail: "General tolerances align with typical as-sintered capability of about ±0.3% of the dimension, confirmed per drawing." },
    { id: "tol-secondary", category: "tolerances", title: "Secondary machining and finish stock are identified",
      detail: "Features tighter than as-sintered capability (precision bores, critical flatness, tapped threads) are mapped to sizing, CNC machining, reaming, or grinding, with machining stock allowance discussed." },
    { id: "tol-datums", category: "tolerances", title: "Datums and GD&T are realistic",
      detail: "Critical datum features are accessible, stable, and measurable on the finished part." },

    // 8. Material, Surface Finish & RFQ Readiness
    { id: "mat-alloy", category: "material", title: "Target material is defined",
      detail: "A target MIM alloy is selected (for example 316L, 17-4PH, 4605 / Fe-Ni, or HK30), or the mechanical and corrosion requirements are stated so a grade can be recommended." },
    { id: "mat-density", category: "material", title: "Density and surface finish expectations are aligned",
      detail: "Typical MIM sintered density is ≥7.6 g/cm³ and typical as-sintered surface roughness is about Ra1.2–Ra1.6. Any smoother cosmetic or sealing zone specifies its post-process." },
    { id: "mat-drawings", category: "material", title: "3D STEP model and 2D drawing with GD&T are ready",
      detail: "The RFQ package includes a 3D STEP (or equivalent) model and a 2D drawing with datums, GD&T, material, and critical dimensions." },
    { id: "mat-inspection", category: "material", title: "Inspection documentation scope is stated",
      detail: "Required inspection deliverables and sampling are stated up front. First-article inspection reports available on request." }
  ];

  var MATERIALS = [
    { id: "", label: "Not specified" },
    { id: "316L", label: "316L Stainless Steel" },
    { id: "17-4PH", label: "17-4PH Stainless Steel" },
    { id: "4605", label: "4605 / Fe-Ni Low-Alloy Steel" },
    { id: "HK30", label: "HK30 Heat-Resistant Stainless Steel" },
    { id: "Custom", label: "Custom / Other (describe in notes)" }
  ];

  var CONTEXT_FIELDS = ["partName", "material", "weightG", "annualVolume", "maxWallMm"];
  var NOTE_MAX = 200;
  var PART_NAME_MAX = 80;

  var LIMITS = {
    weightG: { min: 0.01, max: 5000, label: "Estimated weight" },
    annualVolume: { min: 1, max: 100000000, label: "Estimated annual volume", integer: true },
    maxWallMm: { min: 0.05, max: 100, label: "Maximum wall thickness" }
  };

  var WALL_PRELIM_MIN = 1.0;
  var WALL_PRELIM_MAX = 4.0;
  var WALL_THIN_ALERT = 0.8;
  var WEIGHT_ADVISORY_G = 100;

  // ---------------------------------------------------------------------------
  // 2. Presets
  // ---------------------------------------------------------------------------
  function fillStates(map, fallback) {
    var out = {};
    ITEMS.forEach(function (it) {
      out[it.id] = map[it.id] || fallback || "unchecked";
    });
    return out;
  }

  var PRESETS = {
    "blank": {
      id: "blank",
      label: "Reset / Blank",
      context: { partName: "", material: "", weightG: "", annualVolume: "", maxWallMm: "" },
      states: fillStates({}, "unchecked"),
      notes: {}
    },
    "smart-lock-ready": {
      id: "smart-lock-ready",
      label: "Sample: Smart Lock Latch (Ready)",
      context: { partName: "Smart Lock Latch (sample)", material: "17-4PH", weightG: "14", annualVolume: "150000", maxWallMm: "3.0" },
      states: fillStates({
        "draft-ejection": "na"
      }, "pass"),
      notes: {
        "witness-gate": "Sample note: gate placed on the hidden rear face."
      }
    },
    "complex-gear-dfm": {
      id: "complex-gear-dfm",
      label: "Sample: Complex Gear (Needs DFM)",
      context: { partName: "Complex Gear (sample)", material: "4605", weightG: "46", annualVolume: "60000", maxWallMm: "6.5" },
      states: fillStates({
        "wall-range": "risk",
        "wall-cored": "risk",
        "wall-transitions": "review",
        "wall-ribs": "na",
        "fillet-internal": "review",
        "fillet-external": "pass",
        "fillet-sharp-noted": "pass",
        "draft-direction": "pass",
        "draft-angles": "review",
        "draft-ejection": "unchecked",
        "holes-orientation": "pass",
        "holes-cross": "risk",
        "holes-internal-undercut": "review",
        "holes-threads": "na",
        "witness-parting": "review",
        "witness-gate": "risk",
        "witness-ejector": "unchecked",
        "sinter-flat": "pass",
        "sinter-overhangs": "review",
        "sinter-shrinkage": "pass",
        "tol-ctq": "review",
        "tol-as-sintered": "risk",
        "tol-secondary": "review",
        "tol-datums": "pass",
        "mat-alloy": "pass",
        "mat-density": "pass",
        "mat-drawings": "review",
        "mat-inspection": "unchecked"
      }),
      notes: {
        "wall-range": "Sample note: 6.5 mm hub section — evaluate coring.",
        "holes-cross": "Sample note: radial cross-hole needs a slide or post-sinter drilling.",
        "tol-as-sintered": "Sample note: bore tolerance tighter than as-sintered preliminary reference."
      }
    }
  };

  // ---------------------------------------------------------------------------
  // 3. Helpers
  // ---------------------------------------------------------------------------
  function isBlank(v) {
    return v === undefined || v === null || String(v).trim() === "";
  }

  function normalizeState(s) {
    if (s === undefined || s === null || s === "") return "unchecked";
    var v = String(s).trim().toLowerCase();
    if (v === "needs review" || v === "needs-review" || v === "needs_review") return "review";
    if (v === "high risk" || v === "high-risk" || v === "high_risk") return "risk";
    if (v === "n/a") return "na";
    return STATES.indexOf(v) >= 0 ? v : null;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function formatNumber(n) {
    var num = Number(n);
    if (!isFinite(num)) return String(n);
    return num.toLocaleString("en-US", { maximumFractionDigits: 3 });
  }

  function materialLabel(id) {
    for (var i = 0; i < MATERIALS.length; i++) {
      if (MATERIALS[i].id === id) return MATERIALS[i].label;
    }
    return id || "Not specified";
  }

  function emptyContext() {
    return { partName: "", material: "", weightG: "", annualVolume: "", maxWallMm: "" };
  }

  function createBlankAssessment() {
    return {
      context: emptyContext(),
      states: fillStates({}, "unchecked"),
      notes: {}
    };
  }

  function cloneAssessment(a) {
    var ctx = emptyContext();
    CONTEXT_FIELDS.forEach(function (k) {
      ctx[k] = a && a.context && a.context[k] !== undefined && a.context[k] !== null ? String(a.context[k]) : "";
    });
    var states = {};
    var notes = {};
    ITEMS.forEach(function (it) {
      var s = a && a.states ? normalizeState(a.states[it.id]) : "unchecked";
      states[it.id] = s || "unchecked";
      notes[it.id] = a && a.notes && a.notes[it.id] ? String(a.notes[it.id]) : "";
    });
    return { context: ctx, states: states, notes: notes };
  }

  function loadPreset(id) {
    var p = PRESETS[id];
    if (!p) return null;
    return cloneAssessment({ context: p.context, states: p.states, notes: p.notes });
  }

  // ---------------------------------------------------------------------------
  // 4. Validation
  // ---------------------------------------------------------------------------
  function validateContext(context) {
    var ctx = context || {};
    var errors = {};
    var values = {};

    var name = isBlank(ctx.partName) ? "" : String(ctx.partName).trim();
    if (name.length > PART_NAME_MAX) {
      errors.partName = "Part name / drawing ref must be " + PART_NAME_MAX + " characters or fewer.";
    }
    values.partName = name;

    var mat = isBlank(ctx.material) ? "" : String(ctx.material).trim();
    var known = MATERIALS.some(function (m) { return m.id === mat; });
    if (!known) errors.material = "Select a material from the list.";
    values.material = known ? mat : "";

    ["weightG", "annualVolume", "maxWallMm"].forEach(function (key) {
      var rule = LIMITS[key];
      if (isBlank(ctx[key])) {
        values[key] = null;
        return;
      }
      var raw = String(ctx[key]).trim().replace(/,/g, "");
      var num = Number(raw);
      if (!isFinite(num)) {
        errors[key] = rule.label + " must be a number.";
        values[key] = null;
        return;
      }
      if (rule.integer && Math.floor(num) !== num) {
        errors[key] = rule.label + " must be a whole number of pieces.";
        values[key] = null;
        return;
      }
      if (num < rule.min || num > rule.max) {
        errors[key] = rule.label + " must be between " + rule.min + " and " + formatNumber(rule.max) + ".";
        values[key] = null;
        return;
      }
      values[key] = num;
    });

        return { ok: Object.keys(errors).length === 0, errors: errors, values: values };
  }

  function validateNotes(notes) {
    var errors = {};
    Object.keys(notes || {}).forEach(function (id) {
      if (String(notes[id] || "").length > NOTE_MAX) {
        errors[id] = "Note must be " + NOTE_MAX + " characters or fewer.";
      }
    });
    return { ok: Object.keys(errors).length === 0, errors: errors };
  }

  function validateStates(states) {
    var errors = {};
    Object.keys(states || {}).forEach(function (id) {
      if (normalizeState(states[id]) === null) errors[id] = "Unknown state.";
    });
    return { ok: Object.keys(errors).length === 0, errors: errors };
  }

  // ---------------------------------------------------------------------------
  // 5. Wall thickness instant check
  // ---------------------------------------------------------------------------
  function checkWallThickness(value) {
    if (isBlank(value)) {
      return { status: "empty", level: "none", message: "Enter the maximum wall thickness to check it against the 1–4 mm preliminary range." };
    }
    var num = Number(String(value).trim().replace(/,/g, ""));
    if (!isFinite(num) || num < LIMITS.maxWallMm.min || num > LIMITS.maxWallMm.max) {
      return { status: "invalid", level: "error", message: "Enter a wall thickness between " + LIMITS.maxWallMm.min + " and " + LIMITS.maxWallMm.max + " mm." };
    }
    if (num > WALL_PRELIM_MAX) {
      return { status: "above", level: "warn", message: num + " mm is above the 1–4 mm preliminary range. Consider coring out thick sections; confirm in DFM review." };
    }
    if (num < WALL_THIN_ALERT) {
      return { status: "very-thin", level: "warn", message: num + " mm is below 0.8 mm and outside the 1–4 mm preliminary range. Thin walls need careful fill and handling review." };
    }
    if (num < WALL_PRELIM_MIN) {
      return { status: "below", level: "caution", message: num + " mm is below the 1–4 mm preliminary range. Flag for supplier DFM review." };
    }
    return { status: "within", level: "ok", message: num + " mm is within the 1–4 mm preliminary design range (pending DFM review)." };
  }

  // ---------------------------------------------------------------------------
  // 6. Scoring
  // ---------------------------------------------------------------------------
  function scoreAssessment(assessment) {
    var a = cloneAssessment(assessment || {});
    var counts = { pass: 0, review: 0, risk: 0, na: 0, unchecked: 0 };
    var highRiskItems = [];
    var reviewItems = [];
    var uncheckedItems = [];

    ITEMS.forEach(function (it) {
      var s = a.states[it.id];
      counts[s]++;
      if (s === "risk") highRiskItems.push(it);
      if (s === "review") reviewItems.push(it);
      if (s === "unchecked") uncheckedItems.push(it);
    });

    var total = ITEMS.length;
    var checked = total - counts.unchecked;
    var completionPct = round1((checked / total) * 100);
    var applicable = total - counts.na;
    var scored = counts.pass + counts.review + counts.risk;
    var weighted = counts.pass * STATE_WEIGHTS.pass + counts.review * STATE_WEIGHTS.review + counts.risk * STATE_WEIGHTS.risk;
    var evaluatedScore = scored > 0 ? round1((weighted / scored) * 100) : null;
    var complete = counts.unchecked === 0;
    var hasHighRisk = counts.risk > 0;

    var categories = CATEGORIES.map(function (cat) {
      var c = { id: cat.id, num: cat.num, title: cat.title, total: 0, pass: 0, review: 0, risk: 0, na: 0, unchecked: 0, score: null };
      ITEMS.forEach(function (it) {
        if (it.category !== cat.id) return;
        c.total++;
        c[a.states[it.id]]++;
      });
      var cs = c.pass + c.review + c.risk;
      c.score = cs > 0 ? round1(((c.pass + c.review * 0.5) / cs) * 100) : null;
      c.checked = c.total - c.unchecked;
      c.completionPct = round1((c.checked / c.total) * 100);
      return c;
    });

    // Band / Status priority order:
    // 1) High Risk always takes top priority (even if assessment is incomplete).
    // 2) If zero items checked -> not-started.
    // 3) If any unchecked items remain -> incomplete (NEVER "ready").
    // 4) If all items are checked as N/A (scored === 0) -> not-applicable (NEVER 100 or "ready").
    // 5) Only when complete && scored > 0 && no high risk -> evaluate final readiness band.
    var band;
    var bandLabel;
    if (hasHighRisk) {
      band = "high-risk";
      bandLabel = complete
        ? "High DFM Risk — Redesign Required"
        : "High Risk Flagged (Assessment Incomplete)";
    } else if (checked === 0) {
      band = "not-started";
      bandLabel = "Not Started — " + total + " Items Remaining";
    } else if (!complete) {
      band = "incomplete";
      bandLabel = "Assessment Incomplete — " + counts.unchecked + " Item" + (counts.unchecked === 1 ? "" : "s") + " Remaining";
    } else if (scored === 0) {
      band = "not-applicable";
      bandLabel = "Not Applicable — No Items Evaluated";
    } else if (evaluatedScore >= 85 && counts.review === 0) {
      band = "ready";
      bandLabel = "DFM Ready for Quoting";
    } else if (evaluatedScore >= 60) {
      band = "needs-review";
      bandLabel = "Needs Engineering Review";
    } else {
      band = "high-risk";
      bandLabel = "High DFM Risk — Redesign Required";
    }

    return {
      total: total,
      checked: checked,
      completionPct: completionPct,
      progressPct: completionPct,
      applicable: applicable,
      scored: scored,
      applicableChecked: scored,
      counts: counts,
      evaluatedScore: evaluatedScore,
      score: evaluatedScore,
      band: band,
      bandLabel: bandLabel,
      complete: complete,
      hasHighRisk: hasHighRisk,
      readinessConclusionAllowed: complete && scored > 0,
      categories: categories,
      highRiskItems: highRiskItems,
      reviewItems: reviewItems,
      uncheckedItems: uncheckedItems,
      states: a.states
    };
  }

  // ---------------------------------------------------------------------------
  // 7. Advisories
  // ---------------------------------------------------------------------------
  function buildAdvisories(assessment, scoreResult) {
    var a = cloneAssessment(assessment || {});
    var v = validateContext(a.context);
    var s = scoreResult || scoreAssessment(a);
    var list = [];

    // 1. High-risk items ALWAYS come first, even when assessment is incomplete
    if (s.counts.risk > 0) {
      var names = s.highRiskItems.slice(0, 3).map(function (it) { return it.title; });
      var more = s.highRiskItems.length > 3 ? " (+" + (s.highRiskItems.length - 3) + " more)" : "";
      list.push({
        id: "high-risk",
        level: "danger",
        message: "PRIORITY RISK: " + s.counts.risk + " high-risk item" + (s.counts.risk === 1 ? "" : "s") + " flagged: " + names.join("; ") + more + ". Resolve or review before tooling."
      });
    }

    // 2. Incomplete checklist advisory — explicitly states final readiness conclusion is withheld
    if (s.counts.unchecked > 0) {
      list.push({
        id: "unchecked",
        level: "warn",
        message: s.counts.unchecked + " of " + s.total + " items are still unchecked (" + s.completionPct + "% complete). No final readiness conclusion can be issued until all " + s.total + " items are checked."
      });
    }

    // 3. All items marked N/A advisory
    if (s.complete && s.scored === 0) {
      list.push({
        id: "all-na",
        level: "warn",
        message: "All " + s.total + " items are marked N/A. No applicable items were evaluated, so no DFM readiness score or approval conclusion applies."
      });
    }

    // 4. Context engineering advisories (wall thickness / weight)
    if (v.values.maxWallMm !== null) {
      var wc = checkWallThickness(v.values.maxWallMm);
      if (wc.status !== "within" && wc.status !== "empty") {
        list.push({ id: "wall", level: wc.level === "caution" ? "warn" : wc.level, message: wc.message });
      }
    }

    if (v.values.weightG !== null && v.values.weightG > WEIGHT_ADVISORY_G) {
      list.push({
        id: "weight",
        level: "warn",
        message: "Estimated weight (" + formatNumber(v.values.weightG) + " g) is above " + WEIGHT_ADVISORY_G + " g. Parts above 50–100 g should also be compared against PM, investment casting, or CNC."
      });
    }

    // 5. Needs review items
    if (s.counts.review > 0) {
      list.push({
        id: "review",
        level: "info",
        message: s.counts.review + " item" + (s.counts.review === 1 ? "" : "s") + " marked Needs Review. Add a short note so the DFM reviewer knows what to check."
      });
    }

    if (!v.ok) {
      list.push({ id: "context-invalid", level: "warn", message: "Some part context fields contain invalid values and are left out of this summary." });
    }

    if (list.length === 0) {
      list.push({ id: "clear", level: "ok", message: "All " + s.total + " items checked with no open advisories. Share the 3D model and 2D drawing for a drawing-based DFM review before tooling." });
    }
    return list;
  }

  // ---------------------------------------------------------------------------
  // 8. Filtering
  // ---------------------------------------------------------------------------
  var FILTERS = ["all", "risk", "review", "unchecked"];

  function filterItems(states, filter) {
    var f = FILTERS.indexOf(filter) >= 0 ? filter : "all";
    return ITEMS.filter(function (it) {
      var s = normalizeState(states ? states[it.id] : "unchecked") || "unchecked";
      return f === "all" ? true : s === f;
    }).map(function (it) { return it.id; });
  }

  // ---------------------------------------------------------------------------
  // 9. SVG readiness gauge
  // ---------------------------------------------------------------------------
  function renderGaugeSvg(score, band, opts) {
    var complete = opts && typeof opts.complete === "boolean" ? opts.complete : (band !== "incomplete" && band !== "not-started");
    var isNoScore = score === null || score === undefined || band === "not-applicable" || band === "not-started";
    var pct = isNoScore ? 0 : Math.max(0, Math.min(100, Number(score)));
    var cx = 110, cy = 108, r = 86;
    var startAngle = Math.PI; // left
    function pointAt(fraction) {
      var ang = startAngle - Math.PI * fraction;
      return { x: cx + r * Math.cos(ang), y: cy - r * Math.sin(ang) };
    }
    var p0 = pointAt(0);
    var p1 = pointAt(1);
    var track = "M " + p0.x.toFixed(2) + " " + p0.y.toFixed(2) + " A " + r + " " + r + " 0 0 1 " + p1.x.toFixed(2) + " " + p1.y.toFixed(2);
    var colors = {
      "ready": "#0f766e",
      "needs-review": "#d97706",
      "high-risk": "#b91c1c",
      "incomplete": "#475569",
      "not-applicable": "#64748b",
      "not-started": "#94a3b8"
    };
    var color = colors[band] || "#475569";
    var valuePath = "";
    if (!isNoScore && pct > 0) {
      var pv = pointAt(pct / 100);
      valuePath = "M " + p0.x.toFixed(2) + " " + p0.y.toFixed(2) + " A " + r + " " + r + " 0 0 1 " + pv.x.toFixed(2) + " " + pv.y.toFixed(2);
    }
    var label;
    if (band === "not-applicable") label = "N/A";
    else if (isNoScore) label = "—";
    else label = (Math.round(pct * 10) / 10) + "%";

    var subLabels = {
      "ready": "DFM Ready",
      "needs-review": "Needs Review",
      "high-risk": complete ? "High DFM Risk" : "High Risk (Incomplete)",
      "incomplete": "Evaluated (Incomplete)",
      "not-applicable": "All Items N/A",
      "not-started": "Not Started"
    };
    var subLabel = subLabels[band] || "Evaluated Score";

    var ticks = "";
    [0, 0.6, 0.85, 1].forEach(function (f) {
      var ang = startAngle - Math.PI * f;
      var x1 = cx + (r - 12) * Math.cos(ang), y1 = cy - (r - 12) * Math.sin(ang);
      var x2 = cx + (r + 12) * Math.cos(ang), y2 = cy - (r + 12) * Math.sin(ang);
      ticks += '<line x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '" stroke="#cbd5e1" stroke-width="1.5" />';
    });
    return '<svg class="gauge-svg" viewBox="0 0 220 128" role="img" aria-label="' + escapeHtml(subLabel + " " + label) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="' + track + '" fill="none" stroke="#e2e8f0" stroke-width="16" stroke-linecap="round" />' +
      (valuePath ? '<path d="' + valuePath + '" fill="none" stroke="' + color + '" stroke-width="16" stroke-linecap="round" />' : "") +
      ticks +
      '<text x="' + cx + '" y="' + (cy - 18) + '" text-anchor="middle" font-size="30" font-weight="800" fill="#0f172a" font-family="inherit">' + escapeHtml(label) + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 2) + '" text-anchor="middle" font-size="11" fill="#64748b" font-family="inherit">' + escapeHtml(subLabel) + '</text>' +
      '<text x="' + (p0.x) + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="inherit">0</text>' +
      '<text x="' + (p1.x) + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="inherit">100</text>' +
      "</svg>";
  }

  // ---------------------------------------------------------------------------
  // 10. Reports
  // ---------------------------------------------------------------------------
  function contextLines(assessment, markdown) {
    var v = validateContext(assessment.context);
    var c = assessment.context;
    var b = markdown ? "**" : "";
    function val(key, suffix) {
      if (isBlank(c[key])) return "Not specified";
      if (v.errors[key]) return "Invalid entry (excluded)";
      return suffix ? formatNumber(v.values[key]) + suffix : String(v.values[key]);
    }
    return [
      "- " + b + "Part Name / Drawing Ref:" + b + " " + (isBlank(c.partName) ? "Not specified" : (v.errors.partName ? "Invalid entry (excluded)" : v.values.partName)),
      "- " + b + "Target Material:" + b + " " + (isBlank(c.material) ? "Not specified" : (v.errors.material ? "Invalid entry (excluded)" : materialLabel(v.values.material))),
      "- " + b + "Estimated Weight:" + b + " " + val("weightG", " g"),
      "- " + b + "Estimated Annual Volume:" + b + " " + val("annualVolume", " pcs"),
      "- " + b + "Max Wall Thickness:" + b + " " + val("maxWallMm", " mm") + (v.values.maxWallMm !== null ? " (" + checkWallThickness(v.values.maxWallMm).message + ")" : "")
    ];
  }

  function cleanNote(n) {
    return String(n || "").replace(/\s+/g, " ").trim().slice(0, NOTE_MAX);
  }

  function formatEvaluatedScoreText(s) {
    if (s.band === "not-applicable") return "N/A (all " + s.total + " items marked Not Applicable — no score)";
    if (s.evaluatedScore === null) return "— (no applicable items assessed yet)";
    return s.evaluatedScore + "% (across " + s.scored + " applicable checked item" + (s.scored === 1 ? "" : "s") + ")";
  }

  function buildMarkdownReport(assessment, dateStr) {
    var a = cloneAssessment(assessment || {});
    var s = scoreAssessment(a);
    var advisories = buildAdvisories(a, s);
    var lines = [];
    lines.push("# MIM Design Checklist — DFM Self-Check Report");
    lines.push("");
    lines.push("Generated with the EPOCH SYMBOL MIM Design Checklist: https://www.epochsymbol.com/tools/mim-design-checklist/");
    if (dateStr) lines.push("Date: " + dateStr);
    lines.push("");
    lines.push("## Part Context");
    lines = lines.concat(contextLines(a, true));
    lines.push("");
    lines.push("## Assessment Summary");
    lines.push("- **Overall Status:** " + s.bandLabel);
    lines.push("- **Check Completion Rate:** " + s.checked + " / " + s.total + " items checked (" + s.completionPct + "%)");
    lines.push("- **Evaluated Item Score (Applicable Checked Items Only):** " + formatEvaluatedScoreText(s));
    if (s.hasHighRisk) {
      lines.push("- **High-Risk Alert:** " + s.counts.risk + " high-risk item" + (s.counts.risk === 1 ? "" : "s") + " flagged — resolve before tooling.");
    }
    if (!s.complete) {
      lines.push("- **Readiness Conclusion:** Withheld (" + s.counts.unchecked + " item" + (s.counts.unchecked === 1 ? "" : "s") + " remaining unchecked).");
    }
    lines.push("- **Item Counts:** Pass: " + s.counts.pass + " | Needs Review: " + s.counts.review + " | High Risk: " + s.counts.risk + " | N/A: " + s.counts.na + " | Unchecked: " + s.counts.unchecked);
    lines.push("- Scoring rule: Pass = 1, Needs Review = 0.5, High Risk = 0; N/A and unchecked items are excluded from Evaluated Item Score. Final readiness conclusion requires 100% completion and at least 1 applicable item.");
    lines.push("");
    lines.push("## Advisories");
    advisories.forEach(function (ad) { lines.push("- " + ad.message); });
    lines.push("");
    CATEGORIES.forEach(function (cat) {
      var cs = s.categories.filter(function (c) { return c.id === cat.id; })[0];
      lines.push("## " + cat.num + ". " + cat.title + " (" + cs.checked + "/" + cs.total + " checked)");
      lines.push("");
      lines.push("| # | Item | Status | Engineer Note |");
      lines.push("|---|---|---|---|");
      var n = 0;
      ITEMS.forEach(function (it) {
        if (it.category !== cat.id) return;
        n++;
        var note = cleanNote(a.notes[it.id]).replace(/\|/g, "/");
        lines.push("| " + cat.num + "." + n + " | " + it.title + " | " + STATE_LABELS[a.states[it.id]] + " | " + note + " |");
      });
      lines.push("");
    });
    lines.push("## Preliminary Engineering Reference Data");
    lines.push("- Preliminary wall thickness range: 1–4 mm (pending DFM review)");
    lines.push("- MIM typical sintered density: ≥7.6 g/cm³; typical as-sintered surface roughness: about Ra1.2–Ra1.6");
    lines.push("- As-sintered dimensional tolerance: about ±0.3% of the dimension (confirmed per drawing)");
    lines.push("- First-article inspection reports available on request");
    lines.push("");
    lines.push("_This self-check is a preliminary engineering aid, not a design approval or quotation. Final feasibility depends on the 3D model, 2D drawing, material, and tolerances._");
    lines.push("");
    lines.push("Request a drawing-based DFM review: https://www.epochsymbol.com/contact/");
    return lines.join("\n");
  }

  function buildPlainTextSummary(assessment, dateStr) {
    var a = cloneAssessment(assessment || {});
    var s = scoreAssessment(a);
    var advisories = buildAdvisories(a, s);
    var lines = [];
    lines.push("MIM DESIGN CHECKLIST — DFM SELF-CHECK SUMMARY");
    lines.push("EPOCH SYMBOL — https://www.epochsymbol.com/tools/mim-design-checklist/");
    if (dateStr) lines.push("Date: " + dateStr);
    lines.push("");
    lines.push("PART CONTEXT");
    lines = lines.concat(contextLines(a, false));
    lines.push("");
    lines.push("ASSESSMENT SUMMARY");
    lines.push("- Overall Status: " + s.bandLabel);
    lines.push("- Check Completion Rate: " + s.checked + " / " + s.total + " checked (" + s.completionPct + "%)");
    lines.push("- Evaluated Item Score (Applicable Checked Items): " + formatEvaluatedScoreText(s));
    if (!s.complete) {
      lines.push("- Readiness Conclusion: Withheld (" + s.counts.unchecked + " unchecked item" + (s.counts.unchecked === 1 ? "" : "s") + " remaining)");
    }
    lines.push("- Pass " + s.counts.pass + " | Needs Review " + s.counts.review + " | High Risk " + s.counts.risk + " | N/A " + s.counts.na + " | Unchecked " + s.counts.unchecked);
    lines.push("");
    lines.push("ADVISORIES");
    advisories.forEach(function (ad) { lines.push("- " + ad.message); });
    lines.push("");
    if (s.highRiskItems.length) {
      lines.push("HIGH-RISK ITEMS");
      s.highRiskItems.forEach(function (it) {
        var note = cleanNote(a.notes[it.id]);
        lines.push("- " + it.title + (note ? " — Note: " + note : ""));
      });
      lines.push("");
    }
    if (s.reviewItems.length) {
      lines.push("NEEDS REVIEW");
      s.reviewItems.forEach(function (it) {
        var note = cleanNote(a.notes[it.id]);
        lines.push("- " + it.title + (note ? " — Note: " + note : ""));
      });
      lines.push("");
    }
    lines.push("CATEGORY PROGRESS");
    s.categories.forEach(function (c) {
      lines.push("- " + c.num + ". " + c.title + ": " + c.checked + "/" + c.total + " checked" + (c.score === null ? "" : ", evaluated score " + c.score + "%"));
    });
    lines.push("");
    lines.push("Preliminary self-check only; not a design approval or quotation. First-article inspection reports available on request.");
    lines.push("Request a drawing-based DFM review: https://www.epochsymbol.com/contact/");
    return lines.join("\n");
  }

  // ---------------------------------------------------------------------------
  // 11. Browser UI
  // ---------------------------------------------------------------------------
  function initBrowserUI() {
    var doc = document;
    var root = doc.getElementById("checklist-root");
    if (!root) return;

    var assessment = createBlankAssessment();
    var activeFilter = "all";
    var activePreset = "blank";

    function $(id) { return doc.getElementById(id); }

    function today() {
      try { return new Date().toISOString().slice(0, 10); } catch (e) { return ""; }
    }

    function renderChecklist() {
      // Prefer the static checklist markup in index.html (readable without JavaScript).
      if (root.querySelector(".check-item")) return;
      var html = "";
      CATEGORIES.forEach(function (cat) {
        html += '<section class="card category-card" data-category="' + cat.id + '" aria-labelledby="cat-title-' + cat.id + '">';
        html += '<div class="card-header"><h2 class="card-title" id="cat-title-' + cat.id + '"><span class="cat-num">' + cat.num + '</span>' + escapeHtml(cat.title) + '</h2>';
        html += '<span class="cat-progress" id="cat-progress-' + cat.id + '"></span></div>';
        html += '<div class="item-list">';
        var n = 0;
        ITEMS.forEach(function (it) {
          if (it.category !== cat.id) return;
          n++;
          html += '<article class="check-item" id="item-' + it.id + '" data-item="' + it.id + '" data-state="unchecked">';
          html += '<div class="item-main">';
          html += '<h3 class="item-title"><span class="item-index">' + cat.num + "." + n + '</span> ' + escapeHtml(it.title) + '</h3>';
          html += '<p class="item-detail">' + escapeHtml(it.detail) + '</p>';
          html += '</div>';
          html += '<div class="state-group" role="radiogroup" aria-label="Status for ' + escapeHtml(it.title) + '">';
          ["pass", "review", "risk", "na"].forEach(function (st) {
            html += '<label class="state-btn state-' + st + '"><input type="radio" name="state-' + it.id + '" value="' + st + '" data-item="' + it.id + '" /><span>' + STATE_LABELS[st] + '</span></label>';
          });
          html += '<button type="button" class="state-clear" data-clear="' + it.id + '" title="Clear status" aria-label="Clear status for ' + escapeHtml(it.title) + '">Clear</button>';
          html += '</div>';
          html += '<div class="note-row"><label class="sr-only" for="note-' + it.id + '">Engineer note for ' + escapeHtml(it.title) + '</label>';
          html += '<input type="text" class="note-input" id="note-' + it.id + '" data-note="' + it.id + '" maxlength="' + NOTE_MAX + '" placeholder="Optional engineer note (max ' + NOTE_MAX + ' characters)" /></div>';
          html += '</article>';
        });
        html += '</div><p class="filter-empty-cat" hidden>No items in this category match the current filter.</p></section>';
      });
      root.innerHTML = html;
    }

    function syncControlsFromAssessment() {
      CONTEXT_FIELDS.forEach(function (k) {
        var el = $(k);
        if (el) el.value = assessment.context[k] || "";
      });
      ITEMS.forEach(function (it) {
        var st = assessment.states[it.id];
        var radios = doc.querySelectorAll('input[name="state-' + it.id + '"]');
        Array.prototype.forEach.call(radios, function (r) { r.checked = r.value === st; });
        var note = $("note-" + it.id);
        if (note) note.value = assessment.notes[it.id] || "";
      });
    }

    function readContextFromForm() {
      CONTEXT_FIELDS.forEach(function (k) {
        var el = $(k);
        if (el) assessment.context[k] = el.value;
      });
    }

    function updateContextValidation() {
      var v = validateContext(assessment.context);
      ["partName", "material", "weightG", "annualVolume", "maxWallMm"].forEach(function (k) {
        var err = $("err-" + k);
        var input = $(k);
        if (err) {
          err.textContent = v.errors[k] || "";
          err.hidden = !v.errors[k];
        }
        if (input) {
          if (v.errors[k]) input.classList.add("is-invalid");
          else input.classList.remove("is-invalid");
          input.setAttribute("aria-invalid", v.errors[k] ? "true" : "false");
        }
      });
      var wc = checkWallThickness(assessment.context.maxWallMm);
      var wallEl = $("wall-check");
      if (wallEl) {
        wallEl.textContent = wc.message;
        wallEl.className = "wall-check wall-" + wc.level;
      }
      var wHint = $("weight-advisory");
      if (wHint) {
        var heavy = v.values.weightG !== null && v.values.weightG > WEIGHT_ADVISORY_G;
        wHint.hidden = !heavy;
      }
      return v;
    }

    function applyFilter() {
      var visible = filterItems(assessment.states, activeFilter);
      var set = {};
      visible.forEach(function (id) { set[id] = true; });
      ITEMS.forEach(function (it) {
        var el = $("item-" + it.id);
        if (el) el.hidden = !set[it.id];
      });
      CATEGORIES.forEach(function (cat) {
        var card = doc.querySelector('.category-card[data-category="' + cat.id + '"]');
        if (!card) return;
        var any = ITEMS.some(function (it) { return it.category === cat.id && set[it.id]; });
        card.hidden = !any && activeFilter !== "all";
        var emptyMsg = card.querySelector(".filter-empty-cat");
        if (emptyMsg) emptyMsg.hidden = true;
      });
      var none = $("filter-empty");
      if (none) none.hidden = visible.length > 0;
      Array.prototype.forEach.call(doc.querySelectorAll("[data-filter]"), function (btn) {
        var on = btn.getAttribute("data-filter") === activeFilter;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function updateDashboard() {
      var s = scoreAssessment(assessment);
      var setText = function (id, txt) { var el = $(id); if (el) el.textContent = txt; };
      setText("dash-progress", s.checked + " / " + s.total);
      setText("dash-progress-pct", s.completionPct + "%");
      var bar = $("progress-bar-fill");
      if (bar) bar.style.width = s.completionPct + "%";
      var pbar = $("progress-bar");
      if (pbar) pbar.setAttribute("aria-valuenow", String(s.completionPct));
      var scoreDisplay = s.band === "not-applicable" ? "N/A" : (s.evaluatedScore === null ? "—" : s.evaluatedScore + "%");
      setText("dash-score", scoreDisplay);
      var scoreEl = $("dash-score");
      if (scoreEl) scoreEl.className = "score-value score-" + s.band;
      var scoreSub = "";
      if (s.band === "not-applicable") {
        scoreSub = "All " + s.total + " items marked N/A — no applicable score";
      } else if (s.scored === 0) {
        scoreSub = "No applicable items evaluated yet";
      } else if (!s.complete) {
        scoreSub = "Based on " + s.scored + " evaluated item" + (s.scored === 1 ? "" : "s") + " (" + s.counts.unchecked + " unchecked — conclusion withheld)";
      } else {
        scoreSub = "All " + s.total + " items checked (" + s.scored + " applicable, " + s.counts.na + " N/A)";
      }
      setText("dash-score-sub", scoreSub);
      setText("dash-band", s.bandLabel);
      var bandEl = $("dash-band");
      if (bandEl) bandEl.className = "band-pill band-" + s.band;
      setText("count-pass", String(s.counts.pass));
      setText("count-review", String(s.counts.review));
      setText("count-risk", String(s.counts.risk));
      setText("count-na", String(s.counts.na));
      setText("count-unchecked", String(s.counts.unchecked));
      setText("filter-count-risk", String(s.counts.risk));
      setText("filter-count-review", String(s.counts.review));
      setText("filter-count-unchecked", String(s.counts.unchecked));

      var gauge = $("gauge-container");
      if (gauge) gauge.innerHTML = renderGaugeSvg(s.evaluatedScore, s.band, { complete: s.complete });

      var adv = $("advisories");
      if (adv) {
        adv.innerHTML = buildAdvisories(assessment, s).map(function (a) {
          return '<div class="advisory advisory-' + a.level + '">' + escapeHtml(a.message) + "</div>";
        }).join("");
      }

      s.categories.forEach(function (c) {
        setText("cat-progress-" + c.id, c.checked + "/" + c.total + " checked" + (c.risk ? " · " + c.risk + " high risk" : ""));
      });

      ITEMS.forEach(function (it) {
        var el = $("item-" + it.id);
        if (el) el.setAttribute("data-state", assessment.states[it.id]);
      });

      var catBody = $("category-breakdown-body");
      if (catBody) {
        catBody.innerHTML = s.categories.map(function (c) {
          return "<tr><td>" + c.num + ". " + escapeHtml(c.title) + '</td><td class="num">' + c.checked + "/" + c.total + '</td><td class="num">' + c.pass + '</td><td class="num">' + c.review + '</td><td class="num">' + c.risk + '</td><td class="num">' + (c.score === null ? "—" : c.score + "%") + "</td></tr>";
        }).join("");
      }
      return s;
    }

    function refresh() {
      updateContextValidation();
      updateDashboard();
      applyFilter();
    }

    function setPresetActive(id) {
      activePreset = id;
      Array.prototype.forEach.call(doc.querySelectorAll("[data-preset]"), function (btn) {
        btn.classList.toggle("is-active", btn.getAttribute("data-preset") === id);
      });
    }

    function markCustom() {
      if (activePreset !== null) setPresetActive(null);
    }

    function showFeedback(msg) {
      var fb = $("copy-feedback");
      if (!fb) return;
      fb.textContent = msg;
      fb.hidden = false;
      clearTimeout(showFeedback._t);
      showFeedback._t = setTimeout(function () { fb.hidden = true; }, 4000);
    }

    function copyText(text, okMsg) {
      function fallback() {
        var ta = doc.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        doc.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
        doc.body.removeChild(ta);
        if (ok) showFeedback(okMsg);
        else showExportFallback(text);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { showFeedback(okMsg); }, fallback);
      } else {
        fallback();
      }
    }

    function showExportFallback(text) {
      var box = $("export-fallback");
      var ta = $("export-fallback-text");
      if (box && ta) {
        ta.value = text;
        box.hidden = false;
        ta.focus();
        ta.select();
      }
    }

    renderChecklist();
    syncControlsFromAssessment();

    root.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t && t.matches && t.matches('input[type="radio"][data-item]')) {
        assessment.states[t.getAttribute("data-item")] = normalizeState(t.value) || "unchecked";
        markCustom();
        refresh();
      }
    });

    root.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t && t.matches && t.matches("input[data-note]")) {
        assessment.notes[t.getAttribute("data-note")] = t.value;
        markCustom();
      }
    });

    root.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest("[data-clear]") : null;
      if (!btn) return;
      var id = btn.getAttribute("data-clear");
      assessment.states[id] = "unchecked";
      Array.prototype.forEach.call(doc.querySelectorAll('input[name="state-' + id + '"]'), function (r) { r.checked = false; });
      markCustom();
      refresh();
    });

    var ctxForm = $("context-form");
    if (ctxForm) {
      ctxForm.addEventListener("submit", function (ev) { ev.preventDefault(); });
      ctxForm.addEventListener("input", function () {
        readContextFromForm();
        markCustom();
        refresh();
      });
      ctxForm.addEventListener("change", function () {
        readContextFromForm();
        markCustom();
        refresh();
      });
    }

    Array.prototype.forEach.call(doc.querySelectorAll("[data-preset]"), function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-preset");
        var loaded = loadPreset(id);
        if (!loaded) return;
        assessment = loaded;
        activeFilter = "all";
        syncControlsFromAssessment();
        setPresetActive(id);
        refresh();
      });
    });

    Array.prototype.forEach.call(doc.querySelectorAll("[data-filter]"), function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-filter");
        applyFilter();
      });
    });

    var mdBtn = $("btn-copy-markdown");
    if (mdBtn) mdBtn.addEventListener("click", function () {
      readContextFromForm();
      copyText(buildMarkdownReport(assessment, today()), "Markdown DFM report copied to clipboard.");
    });
    var txtBtn = $("btn-copy-text");
    if (txtBtn) txtBtn.addEventListener("click", function () {
      readContextFromForm();
      copyText(buildPlainTextSummary(assessment, today()), "Plain-text summary copied to clipboard.");
    });
    var printBtn = $("btn-print");
    if (printBtn) printBtn.addEventListener("click", function () {
      readContextFromForm();
      updateDashboard();
      // Show all items when printing regardless of active filter
      var prev = activeFilter;
      activeFilter = "all";
      applyFilter();
      activeFilter = prev;
      window.print();
      applyFilter();
    });

    setPresetActive("blank");
    refresh();
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initBrowserUI);
    } else {
      initBrowserUI();
    }
  }

  return {
    STATES: STATES,
    STATE_LABELS: STATE_LABELS,
    CATEGORIES: CATEGORIES,
    ITEMS: ITEMS,
    MATERIALS: MATERIALS,
    PRESETS: PRESETS,
    FILTERS: FILTERS,
    NOTE_MAX: NOTE_MAX,
    normalizeState: normalizeState,
    createBlankAssessment: createBlankAssessment,
    loadPreset: loadPreset,
    validateContext: validateContext,
    validateNotes: validateNotes,
    validateStates: validateStates,
    checkWallThickness: checkWallThickness,
    scoreAssessment: scoreAssessment,
    buildAdvisories: buildAdvisories,
    filterItems: filterItems,
    renderGaugeSvg: renderGaugeSvg,
    buildMarkdownReport: buildMarkdownReport,
    buildPlainTextSummary: buildPlainTextSummary,
    escapeHtml: escapeHtml
  };
});
