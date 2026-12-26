# Illustrative Example: MIM vs. CNC 6-Metric Cost & Cash Flow Walkthrough

**Last updated:** 2026-12-26  
**Classification:** *Illustrative Teaching Example — Editable Demonstration Parameters Only (Not a Formal Quote or Factory Cost)*  
**Companion Calculator:** [`calculators/mim-vs-cnc/`](../calculators/mim-vs-cnc/) | [Live Web Calculator](https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/)

---

## 1. Scenario & Editable Demonstration Inputs

This walkthrough matches the default **Complex Lock / Gear Part (12 g 316L Stainless Steel)** demonstration preset in `calculators/mim-vs-cnc/calculator.js` so engineers can verify every formula by hand.

| Parameter | Demonstration Value | Notes |
| :--- | :---: | :--- |
| **Annual Volume** | `25,000 pcs/yr` | Editable modeling input |
| **Program Duration** | `3 years` | Total program volume = `75,000 pcs` |
| **MIM Upfront Tooling NRE (t = 0)** | `$22,000` | One-time capital expenditure at `t = 0` |
| **CNC Fixture / CAM NRE (t = 0)** | `$1,200` | One-time capital expenditure at `t = 0` |
| **CNC Recurring Batch Setup** | `$350 × 4 batches/yr = $1,400/yr` | Accrues **each production year** (never credited upfront at `t = 0`) |

---

## 2. Explicit Batch-Setup Timing Assumption

To prevent future operating expenses from artificially shortening tooling payback:
- **At `t = 0` (Upfront Capex):** Only true one-time capital outlays occur:  
  `Net Upfront Capex = MIM Tooling − CNC Fixture NRE = $22,000 − $1,200 = $20,800`
- **During Years 1..3:** CNC batch setup fees (`$1,400/yr`) accrue evenly as production batches run each year. Changing `programYears` from 1 to 3, 5, or 10 **never alters the actual-timing payback period**.

---

## 3. All 6 Independently Calculated Financial Metrics

| # | Financial Metric | Exact Output (Demo Preset) | Interpretation |
| :---: | :--- | :---: | :--- |
| **1** | **Total Program Cost (3 yrs)** | MIM: **`$145,671.05`**<br>CNC: **`$672,135.00`** | Total program savings = **`$526,463.95`** (`78.3%`) |
| **2** | **Effective Unit Cost** | MIM: **`$1.94/pc`**<br>CNC: **`$8.96/pc`** | Includes amortized tooling/NRE and annual CNC setup |
| **3** | **Program Break-Even Volume** | **`2,293 pcs`** | `ceil(($22,000 − $1,200 − 3×4×$350) / ($8.8898 − $1.6489))` under fixed 3-yr / 4-batch/yr assumptions (invariant to annual demand) |
| **4** | **Tooling Payback Period (Actual Timing)** | **`0.1140 years`** (~1.37 months) | Strictly independent of program duration (`1/3/5/10 yrs` all yield `0.1140 yrs`) |
| **5** | **Annual Operating Cost Savings** | **`$182,421.32/yr`** | Recurring unit-cost savings + avoided annual CNC batch setups |
| **6** | **Cumulative Net Cash Flow (Year 3)** | **`+$526,463.95`** | Reconciles exactly with `TC_CNC − TC_MIM` |

---

## 4. Cumulative Net Cash Flow Schedule (MIM vs. CNC)

| Period | MIM Cash Out | CNC Cash Out | Period Net Savings | Cumulative Net Cash Flow |
| :--- | ---: | ---: | ---: | ---: |
| **Year 0 (t=0 Upfront)** | $22,000.00 | $1,200.00 | -$20,800.00 | -$20,800.00 |
| **Year 1** | $41,223.68 | $223,645.00 | +$182,421.32 | +$161,621.32 |
| **Year 2** | $41,223.68 | $223,645.00 | +$182,421.32 | +$344,042.63 |
| **Year 3** | $41,223.68 | $223,645.00 | +$182,421.32 | +$526,463.95 |

---

*Visual summary: See [Diagram 06: Illustrative MIM vs. CNC Cost Curve](../diagrams/06-mim-vs-cnc-cost-curve.svg). Replace these demonstration numbers with your own drawing and quotation inputs in [`calculators/mim-vs-cnc/`](../calculators/mim-vs-cnc/).*
