# MIM Design Checklist

A free, browser-based design-for-manufacturing (DFM) self-check for **Metal Injection Molding (MIM)**. It walks through **28 checklist items** in 8 categories and produces a readiness score for design review. No account or email address is required.

Maintained by **[EPOCH SYMBOL](https://www.epochsymbol.com/)**.

- Open the tool locally: [`index.html`](./index.html)
- Live tool: <https://www.epochsymbol.com/tools/mim-design-checklist/>
- Tools hub: <https://www.epochsymbol.com/tools/>
- Related guide: [MIM Design Guide](https://www.epochsymbol.com/insights/mim-design-guide/)

The page sets `rel="canonical"` to the official EPOCH SYMBOL tool URL.

## Files

| File | Purpose |
| :--- | :--- |
| [`index.html`](./index.html) | Checklist page, scoring dashboard, filters, and report export |
| [`styles.css`](./styles.css) | Responsive layout for desktop and mobile, plus print styles |
| [`checklist.js`](./checklist.js) | Checklist data, scoring, validation, and report text |
| [`test-checklist.js`](./test-checklist.js) | Node.js tests for scoring, filters, validation, and page structure |

There are no third-party libraries, CDNs, or build steps.

## How to use it

1. Open `index.html` in a browser, or serve this folder locally:

   ```bash
   cd calculators/mim-design-checklist
   python3 -m http.server 8080
   ```

   Then open <http://localhost:8080>.

2. Review each item and mark it **Pass**, **Needs Review**, **High Risk**, or **N/A**.
3. Use the readiness score and filters to see open DFM questions before an RFQ.
4. Export or print the review notes if you want a record for the drawing review.

The score is a screening aid. It does not replace a drawing review. Tolerances, material, and process fit are confirmed per drawing.

## The 28 DFM items

| Category | Items |
| :--- | :--- |
| 1. Wall Thickness & Uniformity | Nominal wall thickness within the preliminary range; thick sections are cored out; thick-to-thin transitions are gradual; reinforcing ribs are thinner than the adjoining wall |
| 2. Fillets, Radii & Sharp Corners | Internal corners are filleted; non-functional external edges allow a small edge break; functional sharp edges are identified on the drawing |
| 3. Draft Angles & Mold Ejection | Mold-opening direction is defined; draft is reviewed on deep or textured features; ejection surfaces are identified |
| 4. Holes, Threads & Undercuts | Holes are aligned with the mold-opening direction; cross-holes and side-actions are justified; internal undercuts are eliminated or flagged; thread strategy is decided |
| 5. Gate, Parting Line & Ejector Pin Marks | Parting line avoids functional surfaces; gate exclusion zones are marked; ejector pin mark locations are defined |
| 6. Sintering Support & Shrinkage | A flat sintering support surface is available; overhangs and cantilevers are reviewed; sintering shrinkage is understood as a tooling matter |
| 7. Tolerances & Secondary Machining | Critical-to-function dimensions are separated; general tolerances match as-sintered capability; secondary machining and finish stock are identified; datums and GD&T are realistic |
| 8. Material, Surface Finish & RFQ Readiness | Target material is defined; density and surface finish expectations are aligned; 3D STEP model and 2D drawing with GD&T are ready; inspection documentation scope is stated |

## Tests

```bash
cd calculators/mim-design-checklist
node test-checklist.js
```

## License

- HTML, CSS, and JavaScript in this folder are licensed under the [MIT License](../../LICENSE-CODE-MIT.txt). Copyright (c) 2026 EPOCH SYMBOL.
- This README is licensed under [CC BY 4.0](../../LICENSE-DOCS-CC-BY-4.0.txt).

See the repository [LICENSE](../../LICENSE).
