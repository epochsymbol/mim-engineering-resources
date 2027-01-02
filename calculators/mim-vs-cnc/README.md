# MIM vs CNC Cost Comparison Calculator

Zero-dependency HTML/CSS/JS engineering cost-comparison tool evaluating Metal Injection Molding (MIM) vs. CNC Machining across six independent financial metrics.

- **Live tool on EPOCH SYMBOL website:** [https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/](https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/)
- **License:** Source code in this directory is licensed under the [MIT License](../../LICENSE-CODE).

## Six Independent Financial Metrics (Updated in Round 2 Remediation)

1. **Total Program Cost:**
   - `TC_MIM = MIM_Tooling + C_MIM_var × V_total`
   - `TC_CNC = CNC_Fixture_NRE + (CNC_Setup_per_batch × Batches_per_yr × Program_Years) + C_CNC_var × V_total`
2. **All-In Unit Cost:** `TC_MIM / V_total` vs. `TC_CNC / V_total`
3. **Full-Lifecycle Project Break-Even Total Volume (fixed program life & annual batch count):** `V_BE = ceil((MIM_Tooling − CNC_Fixture_NRE − Program_Years × Batches/yr × Setup/batch) / (C_CNC_var − C_MIM_var))` — uses pure per-unit variable costs and is invariant to annual demand (`2,293 pcs` for default 3-yr / 4-batch/yr parameters).
4. **Time-Based Tooling Payback Period (Actual Timing):** `Payback_Years = (MIM_Tooling − CNC_Fixture_NRE) / Annual_Savings` (invariant to `Program_Years`)
5. **Steady-State Annual Operating Savings:** `Annual_Volume × (C_CNC_var − C_MIM_var) + (CNC_Setup_per_batch × Batches_per_yr)`
6. **Cumulative Net Cash Flow (Year 0 .. Year N):** Year 0 reflects upfront `t=0` capital delta (`CNC_Fixture_NRE − MIM_Tooling`), followed by recurring annual operating savings through Year N.

### Batch-Setup Timing Assumption
Upfront `t=0` capital includes **only** MIM mold tooling vs. CNC fixture/CAM NRE. Recurring CNC batch setup costs are accrued during each production year as batches run—never prepaid or credited at `t=0`.

> **Disclaimer:** Default parameters are editable engineering reference values for indicative modeling only, not formal quotations.

## Running Tests

```bash
node calculators/mim-vs-cnc/test-calculator.js
```


## 2027-01-02 model update

- Program life still accepts 0.5-year steps.
- Cash flow now includes the final partial year, pro-rated by the remaining fraction. MIM production cost, CNC production cost, and the annual CNC batch-setup cost are each multiplied by that fraction. Mold tooling and CNC fixture/CAM NRE remain one-time costs at t=0.
- Invalid inputs clear the cached result and block copying the RFQ summary.
- The copied summary lists all calculator inputs and results. Default parameters remain example data for preliminary evaluation, not a quotation.


## 2027-01-02 round 2

- Manual-copy output is cleared whenever calculator inputs change.
- Async copy no longer reports success if inputs change before the clipboard operation finishes.
- Contact handoff uses a one-time id. The public calculator page does not include the website contact form.
