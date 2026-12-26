# MIM Design Checklist (Interactive DFM Self-Check)

Zero-dependency HTML/CSS/JS interactive Design for Manufacturing (DFM) self-check tool covering 8 engineering categories and 28 MIM design rules.

- **Live tool on EPOCH SYMBOL website:** [https://www.epochsymbol.com/tools/mim-design-checklist/](https://www.epochsymbol.com/tools/mim-design-checklist/)
- **License:** Source code in this directory is licensed under the [MIT License](../../LICENSE-CODE).

## Scoring & Readiness Logic (Updated in Round 2 Remediation)

The tool strictly separates **Check Completion Rate** from **Evaluated Item Score**:

- **Check Completion Rate:** `Checked / 28 × 100%`
- **Evaluated Item Score (Applicable Checked Items Only):** `(Pass × 1 + Needs Review × 0.5 + High Risk × 0) / (Pass + Needs Review + High Risk) × 100%`
- **Status Priority Order:**
  1. **High Risk (Top Priority):** Any `High Risk` item immediately flags `High DFM Risk` (even when items remain unchecked).
  2. **Not Started:** Zero items checked (`evaluatedScore = null`).
  3. **Assessment Incomplete:** Any unchecked item remaining withholds any final `DFM Ready` conclusion.
  4. **Not Applicable:** If all 28 items are marked `N/A`, `evaluatedScore = null` (displays `N/A`, never `100%`).
  5. **Final Readiness Band (only when 100% complete and ≥ 1 applicable item):**
     - `DFM Ready for Quoting`: `evaluatedScore >= 85%`, zero `High Risk`, zero `Needs Review`.
     - `Needs Engineering Review`: `evaluatedScore >= 60%` (or any `Needs Review` item) with zero `High Risk`.
     - `High DFM Risk — Redesign Required`: `evaluatedScore < 60%` or any `High Risk` item.

## Running Tests

```bash
node calculators/mim-design-checklist/test-checklist.js
```
