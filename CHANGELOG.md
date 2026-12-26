# Changelog

All notable changes to `epochsymbol/mim-engineering-resources` are documented in this file.

## [0.2.1] - 2026-12-26

### Fixed
- **MIM vs. CNC Project Break-Even Volume (`calculators/mim-vs-cnc/calculator.js`):** Fixed lifecycle break-even formula under fixed program life and annual batch count so fixed annual CNC batch setups are no longer amortized into per-unit variable cost. Now computes `V_BE = ceil((MIM_Tooling - CNC_Fixture_NRE - Program_Years * Batches/yr * Setup/batch) / (C_CNC_var - C_MIM_var))`, yielding `2,293 pcs` for default 3-year / 4-batch/yr parameters (invariant to annual demand, verified by total-cost reverse substitution at 764 vs. 765 pcs/yr). Preserved time-based Tooling Payback Period (`0.114022 yrs` invariant across 1/3/5/10 yrs) and Year 0..N cumulative cash flow.
- **Synchronized Break-Even Artifacts:** Updated cost curve SVG (`diagrams/06-mim-vs-cnc-cost-curve.svg`), interactive chart curves, RFQ export summary, calculator README, and illustrative gear walkthrough (`examples/illustrative-gear-mim-vs-cnc-cost.md`); expanded `test-calculator.js` to 24 boundary and cross-validation tests.
- **Capability Wording Audit:** Removed all "verified capability baseline" claims across documentation and tools (as no original partner-factory technical datasheet is published in this repository) and replaced them with **Preliminary Engineering Reference Data (Subject to Drawing & Manufacturing Facility Confirmation)**.

## [0.2.0] - 2026-12-26 (Round 2 Quality Remediation)

### Fixed (P0 — Engineering Tools Logic)
- **MIM Design Checklist (`calculators/mim-design-checklist/`):**
  - Separated **Check Completion Rate** (`completionPct`) from **Evaluated Item Score** (`evaluatedScore`).
  - Prevented incomplete assessments (e.g., 1 `Pass` + 27 `Unchecked`) from returning a `ready` conclusion; added explicit `incomplete` and `not-applicable` states.
  - Enforced risk-first priority (`High Risk` > `Not Started` > `Incomplete` > `Not Applicable` > Final Readiness) across dashboard UI, SVG gauge, Markdown export, and plain-text copy output.
  - Expanded automated boundary test suite to **20/20 passing tests**.
- **MIM vs. CNC Cost Comparison Calculator (`calculators/mim-vs-cnc/`):**
  - Refactored cost model into **6 independent financial metrics**: Total Program Cost, Effective Unit Cost, Program Break-Even Volume, Tooling Payback Period (Actual Timing), Annual Operating Cost Savings, and Cumulative Net Cash Flow (Year 0..N).
  - Removed distortion where future years' CNC batch setup fees were credited upfront at `t = 0`; tooling payback is now strictly invariant across 1-, 3-, 5-, and 10-year program durations.
  - Added interactive **Cash Flow** SVG chart view, Year 0..N cumulative cash flow schedule table, and explicit batch-setup timing assumptions.
  - Expanded automated boundary test suite to **18/18 passing tests**.

### Added (P1 — Technical Credibility, Diagrams, Examples & GEO)
- **Authoritative References (`references/`):** Added `references/README.md` and `references/standards-and-sources.md` with live-verified URLs (MPIF, MIMA / MPIF Standard 35 [2025], ASTM B883-24, ISO 22068:2012 under ICS 77.160, EPMA, PIM International, Metal Powder Technology, and EPOCH SYMBOL technical guides) and an 8-dimension parameter traceability matrix.
- **Editable SVG Engineering Diagrams (`diagrams/`):** Added 6 standards-compliant SVG schematics covering wall thickness, fillets vs. sharp corners, draft & ejection direction, sintering support methods, cross-holes/undercuts, and an illustrative MIM vs. CNC cost curve.
- **Illustrative Teaching Examples (`examples/`):** Added clearly labeled non-production teaching walkthroughs for a 316L smart-lock latch DFM redesign and a 6-metric MIM vs. CNC cost & cash-flow calculation.
- **GEO & Citation Metadata:** Added `CHANGELOG.md`, `CITATION.cff`, `Last updated: 2026-12-26` timestamps across guides/checklists/templates, direct links to both live online tools, and a factual Maintainer & Technical Review Policy.

### Changed
- Unified remaining wording in `README.md` and `templates/mim-rfq-checklist.md` to `partner manufacturing facility` / `partner manufacturing facilities`.
- Clarified Preliminary Engineering Reference Data (subject to drawing and manufacturing facility confirmation) vs. general industry reference ranges across all guides and checklists.

---

## [0.1.0] - 2026-12-26 (Initial Public Release)

### Added
- Initial release of `README.md`, `guides/mim-design-guide.md`, `checklists/mim-dfm-checklist.md`, `guides/mim-vs-cnc.md`, `templates/mim-rfq-checklist.md`.
- Browser-based **MIM vs. CNC Cost Comparison Calculator** (`calculators/mim-vs-cnc/`) and **MIM Design Checklist** (`calculators/mim-design-checklist/`).
- Dual-license structure: **CC BY 4.0** for engineering documentation/diagrams/examples and **MIT** for calculator source code.
