# MIM vs CNC Cost Comparison Calculator

A free, browser-based calculator that compares **Metal Injection Molding (MIM)** and **CNC machining** for small precision metal parts. It estimates effective unit cost, total program cost, and the production volume at which one process becomes less expensive than the other.

Maintained by **[EPOCH SYMBOL](https://www.epochsymbol.com/)**. No account, email address, or other lead capture is required.

- Open the tool: [`index.html`](./index.html)
- Preferred canonical page (official site): <https://www.epochsymbol.com/tools/mim-vs-cnc-cost-calculator/>
- Related guide: [MIM vs. CNC Machining](https://www.epochsymbol.com/insights/mim-vs-cnc-machining/)

The page sets `rel="canonical"` to the official EPOCH SYMBOL tool URL so that copies published elsewhere, including GitHub Pages, point search engines back to the official site.

## Files

| File | Purpose |
| :--- | :--- |
| [`index.html`](./index.html) | Calculator page: inputs, results, cost curves, formulas, and inquiry link |
| [`styles.css`](./styles.css) | Responsive layout for desktop and mobile |
| [`calculator.js`](./calculator.js) | Input validation, cost model, SVG charts, and RFQ summary text. Runs in the browser and can be loaded from Node.js |
| [`test-calculator.js`](./test-calculator.js) | Node.js unit tests for the cost model, validation, charts, and RFQ summary |

There are no third-party libraries, CDNs, or build steps.

## How to use it

1. Open `index.html` in a browser, or serve this folder locally:

   ```bash
   cd calculators/mim-vs-cnc
   python3 -m http.server 8080
   ```

   Then open <http://localhost:8080>.

2. Start from one of the three demonstration presets, or enter your own values:
   - **Complex Lock / Gear (MIM)** — a small, geometrically complex 316L part
   - **Simple Bracket (CNC)** — a simpler part where CNC machining can be the lower-cost route
   - **High-Volume Sensor Housing** — a higher-volume comparison
3. Edit annual volume, program life, finished part weight, complexity, alloy, and the MIM and CNC cost inputs. Results update as the inputs change.
4. Switch the chart between **Unit Cost** and **Total Cost**. The chart marks the current program volume and the break-even volume when one exists.
5. Use **Copy RFQ Parameter Summary** to copy the current inputs and results. The copied text states that the figures come from an indicative demo model and are not a formal quote.
6. For a drawing-based review, use the inquiry link to [EPOCH SYMBOL contact](https://www.epochsymbol.com/contact/).

## Editable demonstration parameters

> **Editable Demo Parameters (Indicative Reference Only — Not a Formal Quote).**

All pre-filled tooling costs, feedstock and bar-stock prices, cycle times, yields, setup charges, and machine rates are illustrative defaults. Replace them with supplier quotations or internal shop rates before using the result for a sourcing decision.

The presets are demonstration scenarios, not customer case studies and not price lists.

## Formulas

Total program volume:

```
V_total = Annual_Volume × Program_Years
Weight_kg = Part_Weight_g / 1000
```

### MIM

```
C_MIM_mat  = (Weight_kg × Feedstock_$/kg) / (Yield_% / 100)
C_MIM_conv = Conversion_$ / (Yield_% / 100)
C_MIM_var  = C_MIM_mat + C_MIM_conv + MIM_Secondary_$
C_MIM_unit = C_MIM_var + (MIM_Tooling_$ / V_total)
TC_MIM     = MIM_Tooling_$ + (C_MIM_var × V_total)
```

### CNC machining

```
C_CNC_mat  = Weight_kg × BuyToFly × Stock_$/kg
C_CNC_mach = (Cycle_min / 60) × Machine_Rate_$/hr
C_CNC_var  = C_CNC_mat + C_CNC_mach + CNC_Secondary_$
F_CNC      = Fixture_NRE_$ + (Setup_$/batch × Batches_per_yr × Program_Years)
C_CNC_unit = C_CNC_var + (F_CNC / V_total)
TC_CNC     = F_CNC + (C_CNC_var × V_total)
```

### Break-even volume

When MIM has the higher upfront fixed cost and the lower variable cost per part:

```
V_BE         = ceil((MIM_Tooling_$ − F_CNC) / (C_CNC_var − C_MIM_var))
V_BE_annual  = V_BE / Program_Years
Payback_Years = V_BE / Annual_Volume
```

Boundary cases handled by the model:

- If CNC variable cost is less than or equal to MIM variable cost, and MIM tooling is greater than or equal to CNC fixed cost, CNC is lower cost at every volume. No break-even volume is reported.
- If MIM variable cost is less than or equal to CNC variable cost, and MIM tooling is less than or equal to CNC fixed cost, MIM is lower cost from the first part.

The interface also shows an advisory when finished part weight is above 100 g, or when the two total costs are within about ±10%.

## Limitations

- Default figures are editable demonstration values. Actual tooling and piece prices depend on the 3D geometry, cavity count, wall thickness, gating, and alloy.
- Mold tooling is amortized linearly over annual volume × program life. Tool maintenance or added cavities at very high volume are not modeled automatically.
- Heat treatment, precision grinding, lapping, plating, and coating are included only if entered in the secondary-operation fields.
- Freight, duties, inventory holding cost, and the time value of money are excluded.
- The comparison does not decide whether a geometry can be molded. Use the [MIM design guide](../../guides/mim-design-guide.md) and [DFM checklist](../../checklists/mim-dfm-checklist.md) for that review.

## Tests

Requires Node.js. From this directory:

```bash
node test-calculator.js
```

The suite contains 10 checks covering the default-preset arithmetic, the three presets, break-even crossover, boundary cases, the heavy-part advisory, input validation, SVG chart output, and the RFQ summary disclaimer.

## License

- Calculator source code in this directory (`index.html`, `styles.css`, `calculator.js`, and `test-calculator.js`) is licensed under the [MIT License](../../LICENSE-CODE-MIT.txt). Copyright (c) 2026 EPOCH SYMBOL.
- This README is documentation and is licensed under [CC BY 4.0](../../LICENSE-DOCS-CC-BY-4.0.txt).

See the repository [LICENSE](../../LICENSE) for the dual-license summary, trademark notice, and engineering disclaimer.
